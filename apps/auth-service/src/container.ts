import { prisma } from './infrastructure/database/prisma.client.js';
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository.js';
import { PrismaRefreshTokenRepository } from './infrastructure/repositories/prisma-refresh-token.repository.js';
import { BcryptPasswordHasher } from './infrastructure/security/password-hasher.js';
import { JwtService, Logger } from '@cyber/common';
import { RegisterUseCase } from './application/use-cases/register.use-case.js';
import { LoginUseCase } from './application/use-cases/login.use-case.js';
import { AuthController } from './presentation/controllers/auth.controller.js';
import { env } from './config/env.js';

export function createContainer() {
  const logger = new Logger('auth-service');
  const userRepository = new PrismaUserRepository(prisma);
  const refreshTokenRepository = new PrismaRefreshTokenRepository(prisma);
  const passwordHasher = new BcryptPasswordHasher();
  const jwtService = new JwtService();

  const registerUseCase = new RegisterUseCase(
    userRepository,
    passwordHasher,
    jwtService,
    refreshTokenRepository,
    env.JWT_SECRET,
    env.REFRESH_TOKEN_EXPIRES_DAYS
  );

  const loginUseCase = new LoginUseCase(
    userRepository,
    passwordHasher,
    jwtService,
    refreshTokenRepository,
    env.JWT_SECRET,
    env.REFRESH_TOKEN_EXPIRES_DAYS
  );

  const authController = new AuthController(registerUseCase, loginUseCase);

  return {
    logger,
    jwtService,
    authController,
  };
}
