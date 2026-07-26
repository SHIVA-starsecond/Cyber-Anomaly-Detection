import { UserRole } from '@cyber/common';

export interface UserProps {
  id: string;
  organizationId: string;
  email: string;
  passwordHash: string;
  firstName?: string;
  lastName?: string;
  role: UserRole | string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UserEntity {
  constructor(private props: UserProps) {}

  get id(): string { return this.props.id; }
  get organizationId(): string { return this.props.organizationId; }
  get email(): string { return this.props.email; }
  get passwordHash(): string { return this.props.passwordHash; }
  get firstName(): string { return this.props.firstName || 'SOC'; }
  get lastName(): string { return this.props.lastName || 'User'; }
  get role(): UserRole | string { return this.props.role; }
  get isActive(): boolean { return this.props.isActive; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  public toJSON() {
    return {
      id: this.id,
      organizationId: this.organizationId,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      role: this.role,
      isActive: this.isActive,
      createdAt: this.createdAt,
    };
  }
}
