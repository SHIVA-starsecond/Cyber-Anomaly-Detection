import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { createAuthGuardMiddleware, requireRoles, UserRole, IJwtService } from '@cyber/common';

export function createDashboardRouter(
  dashboardController: DashboardController,
  jwtService: IJwtService,
  jwtSecret: string
): Router {
  const router = Router();
  const authGuard = createAuthGuardMiddleware(jwtService, jwtSecret);

  router.use(authGuard);

  const allowedRoles = [
    UserRole.SUPER_ADMIN,
    UserRole.ORGANIZATION_ADMIN,
    UserRole.SOC_ANALYST,
    UserRole.SECURITY_ENGINEER,
    UserRole.AUDITOR,
  ];

  router.get('/overview', requireRoles(allowedRoles), dashboardController.getOverview);
  router.get('/heatmaps', requireRoles(allowedRoles), dashboardController.getHeatmaps);

  return router;
}
