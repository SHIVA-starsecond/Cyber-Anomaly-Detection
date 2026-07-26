import { TelemetryProducer } from '../../infrastructure/kafka/telemetry-producer.js';
import { IngestLoginLogDTO, IngestCommandLogDTO } from '../dtos/telemetry.dto.js';

export class IngestTelemetryUseCase {
  constructor(private producer: TelemetryProducer) {}

  async ingestLoginLog(dto: IngestLoginLogDTO, organizationId?: string): Promise<void> {
    const timestamp = new Date().toISOString();
    await this.producer.publish(
      {
        eventType: 'LOGIN',
        organizationId: organizationId || dto.organizationId,
        userId: dto.userId,
        deviceId: dto.deviceId,
        timestamp,
        payload: dto as unknown as Record<string, unknown>,
      },
      dto.userId
    );
  }

  async ingestCommandLog(dto: IngestCommandLogDTO, organizationId?: string): Promise<void> {
    const timestamp = new Date().toISOString();
    await this.producer.publish(
      {
        eventType: 'COMMAND',
        organizationId: organizationId || dto.organizationId,
        userId: dto.userId,
        deviceId: dto.deviceId,
        timestamp,
        payload: dto as unknown as Record<string, unknown>,
      },
      dto.userId
    );
  }
}
