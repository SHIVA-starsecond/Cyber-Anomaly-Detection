export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ORGANIZATION_ADMIN = 'ORGANIZATION_ADMIN',
  SOC_ANALYST = 'SOC_ANALYST',
  SECURITY_ENGINEER = 'SECURITY_ENGINEER',
  AUDITOR = 'AUDITOR',
  VIEWER = 'VIEWER',
  END_USER = 'END_USER',
}

export interface UserTokenPayload {
  userId: string;
  organizationId: string;
  email: string;
  role: string;
  permissions?: string[];
}

export interface AuthAccessTokenClaims extends UserTokenPayload {
  iat: number;
  exp: number;
  iss: string;
}

declare global {
  namespace Express {
    interface Request {
      currentUser?: UserTokenPayload;
      organizationId?: string;
    }
  }
}
