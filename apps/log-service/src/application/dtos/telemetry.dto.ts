export interface IngestLoginLogDTO {
  organizationId?: string;
  userId: string;
  deviceId: string;
  ipAddress: string;
  userAgent: string;
  isSuccess: boolean;
  failureReason?: string;
  geoCountry?: string;
}

export interface IngestCommandLogDTO {
  organizationId?: string;
  userId: string;
  deviceId: string;
  sessionId: string;
  command: string;
  executablePath?: string;
  arguments?: string[];
}
