import { IUserRepository } from '../../domain/user.repository.interface.js';
import { IPasswordHasher } from '../../infrastructure/security/password-hasher.js';
import { LoginDTO, AuthResponseDTO } from '../dtos/auth.dto.js';
import { UnauthorizedError, IJwtService } from '@cyber/common';
import { IRefreshTokenRepository } from '../../domain/refresh-token.repository.interface.js';
import crypto from 'crypto';

export class LoginUseCase {
  constructor(
    private userRepository: IUserRepository,
    private passwordHasher: IPasswordHasher,
    private jwtService: IJwtService,
    private refreshTokenRepo: IRefreshTokenRepository,
    private jwtSecret: string,
    private refreshExpiresDays: number
  ) {}

  async execute(dto: LoginDTO): Promise<AuthResponseDTO> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('User account has been disabled');
    }

    const isMatch = await this.passwordHasher.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const accessToken = this.jwtService.generateAccessToken(
      {
        userId: user.id,
        organizationId: user.organizationId,
        email: user.email,
        role: String(user.role),
        permissions: ['alert:read', 'alert:write', 'rule:read', 'rule:write', 'org:manage'],
      },
      this.jwtSecret
    );

    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + this.refreshExpiresDays * 24 * 60 * 60 * 1000);

    await this.refreshTokenRepo.createToken(user.id, tokenHash, expiresAt);

    return {
      user: {
        id: user.id,
        organizationId: user.organizationId,
        email: user.email,
        role: String(user.role),
        isActive: user.isActive,
      },
      accessToken,
      refreshToken: rawRefreshToken,
    };
  }
}
