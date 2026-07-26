import { UserRole } from '@cyber/common';

export interface RegisterDTO {
  email: string;
  password: string;
  role?: UserRole | string;
  organizationName?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface AuthResponseDTO {
  user: {
    id: string;
    organizationId: string;
    email: string;
    role: UserRole | string;
    isActive: boolean;
  };
  accessToken: string;
  refreshToken: string;
}
