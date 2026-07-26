import { PrismaClient } from '@prisma/client';
import { IUserRepository, CreateUserData } from '../../domain/user.repository.interface.js';
import { UserEntity } from '../../domain/user.entity.js';
import { UserRole } from '@cyber/common';

export class PrismaUserRepository implements IUserRepository {
  constructor(private prisma: PrismaClient) {}

  private mapToEntity(user: any): UserEntity {
    return new UserEntity({
      id: user.id,
      organizationId: user.organizationId,
      email: user.email,
      passwordHash: user.passwordHash,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role as UserRole,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    return user ? this.mapToEntity(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user ? this.mapToEntity(user) : null;
  }

  private async getOrCreateOrganization(data: CreateUserData): Promise<string> {
    if (data.organizationId) return data.organizationId;

    const existingOrg = await this.prisma.organization.findFirst();
    if (existingOrg) return existingOrg.id;

    const newOrg = await this.prisma.organization.create({
      data: {
        name: data.organizationName || 'Enterprise SOC Security Inc',
        slug: 'enterprise-soc-' + Math.random().toString(36).substring(2, 7),
        subscription: 'ENTERPRISE',
      },
    });

    return newOrg.id;
  }

  async create(data: CreateUserData): Promise<UserEntity> {
    const orgId = await this.getOrCreateOrganization(data);

    const user = await this.prisma.user.create({
      data: {
        organizationId: orgId,
        email: data.email,
        passwordHash: data.passwordHash,
        firstName: data.firstName || 'SOC',
        lastName: data.lastName || 'Analyst',
        role: data.role ? String(data.role) : UserRole.SOC_ANALYST,
      },
    });
    return this.mapToEntity(user);
  }
}
