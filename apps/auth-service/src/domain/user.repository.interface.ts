import { UserEntity } from './user.entity.js';
import { UserRole } from '@cyber/common';

export interface CreateUserData {
  organizationId?: string;
  organizationName?: string;
  email: string;
  passwordHash: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole | string;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  create(data: CreateUserData): Promise<UserEntity>;
}
