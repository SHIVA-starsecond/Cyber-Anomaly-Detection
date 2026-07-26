import { Request, Response, NextFunction } from 'express';
import { IJwtService } from '../auth/jwt-service.js';
import { UnauthorizedError } from '../errors/app-error.js';

export const createAuthGuardMiddleware = (jwtService: IJwtService, jwtSecret: string) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new UnauthorizedError('Missing or malformed Authorization header'));
    }

    const token = authHeader.split(' ')[1];

    try {
      const claims = jwtService.verifyAccessToken(token, jwtSecret);
      req.currentUser = {
        userId: claims.userId,
        organizationId: claims.organizationId || 'default-org',
        email: claims.email,
        role: claims.role,
        permissions: claims.permissions || [],
      };
      req.organizationId = claims.organizationId || 'default-org';
      next();
    } catch (error) {
      next(error);
    }
  };
};
