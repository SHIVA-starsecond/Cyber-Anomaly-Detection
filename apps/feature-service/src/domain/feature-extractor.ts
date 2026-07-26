export interface FeatureVector {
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

export class FeatureExtractor {
  private static RARE_COMMANDS = ['tcpdump', 'nmap', 'nc', 'netcat', 'mimikatz', 'wireshark', 'hydra'];
  private static PRIVILEGE_COMMANDS = ['sudo', 'su', 'chmod 777', 'chown', 'doas'];

  static isRareCommand(command: string): boolean {
    const lower = command.toLowerCase();
    return this.RARE_COMMANDS.some((cmd) => lower.includes(cmd));
  }

  static isPrivilegeEscalation(command: string): boolean {
    const lower = command.toLowerCase();
    return this.PRIVILEGE_COMMANDS.some((cmd) => lower.includes(cmd));
  }

  static isOffHours(timestampIso: string): boolean {
    const date = new Date(timestampIso);
    const hour = date.getUTCHours();
    return hour >= 22 || hour < 5;
  }
}
