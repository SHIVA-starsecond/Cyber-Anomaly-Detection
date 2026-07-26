import { BaseKafkaConsumer, BaseEvent, ILogger } from '@cyber/common';
import { Kafka } from 'kafkajs';
import { PythonMlClient } from '../ml/python-ml-client.js';
import { PrismaClient, RiskSeverity, AlertStatus } from '@prisma/client';
import { AlertProducer } from './alert-producer.js';

export interface FeatureVectorPayload {
  organizationId?: string;
  userId: string;
  deviceId?: string;
  loginFailCount5m: number;
  offHoursLogin: boolean;
  countryChangedRecently: boolean;
  commandFrequency1h: number;
  rareCommandExecuted: boolean;
  privilegeEscalationAttempt: boolean;
  timestamp: string;
}

export interface FeatureEvent extends BaseEvent {
  topic: string;
  data: FeatureVectorPayload;
}

export class FeatureVectorConsumer extends BaseKafkaConsumer<FeatureEvent> {
  topic: string;
  groupId: string;

  constructor(
    kafka: Kafka,
    logger: ILogger,
    topicName: string,
    groupId: string,
    private mlClient: PythonMlClient,
    private prisma: PrismaClient,
    private alertProducer: AlertProducer
  ) {
    super(kafka, logger);
    this.topic = topicName;
    this.groupId = groupId;
  }

  private mapScoreToSeverity(riskScore: number): RiskSeverity {
    if (riskScore >= 80.0) return RiskSeverity.CRITICAL;
    if (riskScore >= 60.0) return RiskSeverity.HIGH;
    if (riskScore >= 40.0) return RiskSeverity.MEDIUM;
    return RiskSeverity.LOW;
  }

  private async resolveOrganizationId(userId: string, explicitOrgId?: string): Promise<string> {
    if (explicitOrgId) return explicitOrgId;

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user && user.organizationId) return user.organizationId;

    const defaultOrg = await this.prisma.organization.findFirst();
    if (defaultOrg) return defaultOrg.id;

    const newOrg = await this.prisma.organization.create({
      data: {
        name: 'Enterprise SOC Corp',
        slug: 'enterprise-soc-' + Math.random().toString(36).substring(2, 6),
      },
    });

    return newOrg.id;
  }

  async onMessage(data: FeatureVectorPayload, _key: string | null): Promise<void> {
    const mlResponse = await this.mlClient.predict({
      user_id: data.userId,
      device_id: data.deviceId,
      login_fail_count_5m: data.loginFailCount5m,
      off_hours_login: data.offHoursLogin,
      country_changed_recently: data.countryChangedRecently,
      command_frequency_1h: data.commandFrequency1h,
      rare_command_executed: data.rareCommandExecuted,
      privilege_escalation_attempt: data.privilegeEscalationAttempt,
    });

    if (mlResponse.is_anomalous) {
      const severity = this.mapScoreToSeverity(mlResponse.risk_score);
      const organizationId = await this.resolveOrganizationId(data.userId, data.organizationId);

      const alertRecord = await this.prisma.alert.create({
        data: {
          organizationId,
          userId: data.userId,
          deviceId: data.deviceId || null,
          riskScore: mlResponse.risk_score,
          severity,
          attackCategory: mlResponse.attack_category,
          explanation: JSON.stringify({
            reasons: mlResponse.reasons,
            confidence: 0.95,
            suggestedAction: severity === 'CRITICAL' ? 'ISOLATE_ENDPOINT_AND_RESET_CREDENTIALS' : 'INVESTIGATE_USER_ACTIVITY',
          }),
          status: AlertStatus.OPEN,
        },
      });

      this.logger.warn(`Security Anomaly Alert Generated!`, {
        alertId: alertRecord.id,
        organizationId,
        userId: data.userId,
        riskScore: mlResponse.risk_score,
        attackCategory: mlResponse.attack_category,
      });

      await this.alertProducer.publish({
        alertId: alertRecord.id,
        organizationId,
        userId: alertRecord.userId,
        deviceId: alertRecord.deviceId || undefined,
        riskScore: alertRecord.riskScore,
        severity: alertRecord.severity,
        attackCategory: alertRecord.attackCategory,
        explanation: alertRecord.explanation,
        timestamp: alertRecord.createdAt.toISOString(),
      });
    }
  }
}
