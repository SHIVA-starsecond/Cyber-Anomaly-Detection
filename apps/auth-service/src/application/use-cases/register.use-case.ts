import { IUserRepository } from '../../domain/user.repository.interface.js';
import { IPasswordHasher } from '../../infrastructure/security/password-hasher.js';
import { RegisterDTO, AuthResponseDTO } from '../dtos/auth.dto.js';
import { ConflictError, IJwtService } from '@cyber/common';
import { IRefreshTokenRepository } from '../../domain/refresh-token.repository.interface.js';
import crypto from 'crypto';

export class RegisterUseCase {
  constructor(
    private userRepository: IUserRepository,
    private passwordHasher: IPasswordHasher,
    private jwtService: IJwtService,
    private refreshTokenRepo: IRefreshTokenRepository,
    private jwtSecret: string,
    private refreshExpiresDays: number
  ) {}

  async execute(dto: RegisterDTO): Promise<AuthResponseDTO> {
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictError('A user with this email address already exists');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const newUser = await this.userRepository.create({
      email: dto.email,
      passwordHash,
      role: dto.role,
    });

    const accessToken = this.jwtService.generateAccessToken(
      {
        userId: newUser.id,
        organizationId: newUser.organizationId,
        email: newUser.email,
        role: String(newUser.role),
        permissions: ['alert:read', 'alert:write', 'rule:read', 'rule:write', 'org:manage'],
      },
      this.jwtSecret
    );

    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + this.refreshExpiresDays * 24 * 60 * 60 * 1000);

    await this.refreshTokenRepo.createToken(newUser.id, tokenHash, expiresAt);

    return {
      user: {
        id: newUser.id,
        organizationId: newUser.organizationId,
        email: newUser.email,
        role: String(newUser.role),
        isActive: newUser.isActive,
      },
      accessToken,
      refreshToken: rawRefreshToken,
    };
  }
}
