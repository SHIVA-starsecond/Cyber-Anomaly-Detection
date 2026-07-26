import { Router } from 'express';
import { AlertController } from '../controllers/alert.controller.js';
import { createAuthGuardMiddleware, requireRoles, UserRole, IJwtService } from '@cyber/common';

export function createAlertRouter(alertController: AlertController, jwtService: IJwtService, jwtSecret: string): Router {
  const router = Router();
  const authGuard = createAuthGuardMiddleware(jwtService, jwtSecret);

  router.use(authGuard);

  const allowedAlertRoles = [
    UserRole.SUPER_ADMIN,
    UserRole.ORGANIZATION_ADMIN,
    UserRole.SOC_ANALYST,
    UserRole.SECURITY_ENGINEER,
    UserRole.AUDITOR,
  ];

  router.get('/', requireRoles(allowedAlertRoles), alertController.getAlerts);
  router.get('/:id', requireRoles(allowedAlertRoles), alertController.getAlertById);
  router.patch('/:id/status', requireRoles(allowedAlertRoles), alertController.updateAlertStatus);

  return router;
}
