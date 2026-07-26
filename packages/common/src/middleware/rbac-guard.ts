import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../auth/types.js';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';

export const requireRoles = (allowedRoles: (UserRole | string)[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      return next(new UnauthorizedError('User authentication context missing'));
    }

    if (req.currentUser.role === UserRole.SUPER_ADMIN) {
      return next();
    }

    if (!allowedRoles.includes(req.currentUser.role)) {
      return next(new ForbiddenError('You do not have required role to perform this action'));
    }

    next();
  };
};

export const requirePermissions = (requiredPermissions: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      return next(new UnauthorizedError('User authentication context missing'));
    }

    if (req.currentUser.role === UserRole.SUPER_ADMIN) {
      return next();
    }

    const userPermissions = req.currentUser.permissions || [];
    const hasAllPermissions = requiredPermissions.every((p) => userPermissions.includes(p));

    if (!hasAllPermissions) {
      return next(new ForbiddenError('You do not have required permissions to perform this action'));
    }

    next();
  };
};
