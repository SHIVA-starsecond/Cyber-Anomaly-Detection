import jwt from 'jsonwebtoken';
import { UserTokenPayload, AuthAccessTokenClaims } from './types.js';
import { UnauthorizedError } from '../errors/app-error.js';

export interface IJwtService {
  generateAccessToken(payload: UserTokenPayload, secret: string, expiresIn?: string): string;
  verifyAccessToken(token: string, secret: string): AuthAccessTokenClaims;
}

export class JwtService implements IJwtService {
  generateAccessToken(
    payload: UserTokenPayload,
    secret: string,
    expiresIn: string = process.env.JWT_EXPIRES_IN || '15m'
  ): string {
    return jwt.sign(payload, secret, {
      expiresIn,
      issuer: 'cyber-anomaly-platform',
    } as jwt.SignOptions);
  }

  verifyAccessToken(token: string, secret: string): AuthAccessTokenClaims {
    try {
      const decoded = jwt.verify(token, secret, {
        issuer: 'cyber-anomaly-platform',
      }) as AuthAccessTokenClaims;
      return decoded;
    } catch (err) {
      throw new UnauthorizedError('Invalid or expired authentication token');
    }
  }
}
