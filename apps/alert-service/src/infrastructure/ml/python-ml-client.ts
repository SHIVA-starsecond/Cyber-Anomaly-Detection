import axios from 'axios';
import { ILogger } from '@cyber/common';

export interface MLFeatureRequest {
  user_id: string;
  device_id?: string;
  login_fail_count_5m: number;
  off_hours_login: boolean;
  country_changed_recently: boolean;
  command_frequency_1h: number;
  rare_command_executed: boolean;
  privilege_escalation_attempt: boolean;
}

export interface MLFeatureReason {
  feature_name: string;
  impact_score: number;
  description: string;
}

export interface MLPredictionResponse {
  user_id: string;
  risk_score: number;
  confidence: number;
  attack_category: string;
  is_anomalous: boolean;
  reasons: MLFeatureReason[];
}

export class PythonMlClient {
  constructor(private baseUrl: string, private logger: ILogger) {}

  async predict(featureRequest: MLFeatureRequest): Promise<MLPredictionResponse> {
    try {
      const response = await axios.post<MLPredictionResponse>(
        `${this.baseUrl}/predict`,
        featureRequest,
        { timeout: 3000 }
      );
      return response.data;
    } catch (err) {
      this.logger.error('Failed to communicate with Python ML Service', { error: err });
      throw err;
    }
  }
}
