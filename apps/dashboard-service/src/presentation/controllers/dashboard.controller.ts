import { Request, Response, NextFunction } from 'express';
import { PrismaClient, AlertStatus } from '@prisma/client';

export class DashboardController {
  constructor(private prisma: PrismaClient) {}

  getOverview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const orgId = req.organizationId;
      const orgFilter = orgId ? { organizationId: orgId } : {};

      const totalActiveAlerts = await this.prisma.alert.count({
        where: {
          ...orgFilter,
          status: { in: [AlertStatus.OPEN, AlertStatus.ACKNOWLEDGED, AlertStatus.INVESTIGATING] },
        },
      });

      const criticalAlerts = await this.prisma.alert.count({
        where: {
          ...orgFilter,
          severity: 'CRITICAL',
          status: { in: [AlertStatus.OPEN, AlertStatus.ACKNOWLEDGED, AlertStatus.INVESTIGATING] },
        },
      });

      const avgRiskScoreResult = await this.prisma.alert.aggregate({
        where: orgFilter,
        _avg: { riskScore: true },
      });

      const threatLevel = criticalAlerts > 5 ? 'CRITICAL' : criticalAlerts > 0 ? 'ELEVATED' : 'LOW';

      res.status(200).json({
        success: true,
        data: {
          threatLevel,
          totalActiveAlerts,
          criticalAlerts,
          averageRiskScore: round(avgRiskScoreResult._avg.riskScore || 0, 2),
        },
      });
    } catch (err) {
      next(err);
    }
  };

  getHeatmaps = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const orgId = req.organizationId;
      const orgFilter = orgId ? { organizationId: orgId } : {};

      const categoryBreakdown = await this.prisma.alert.groupBy({
        by: ['attackCategory', 'severity'],
        where: orgFilter,
        _count: { id: true },
      });

      res.status(200).json({
        success: true,
        data: categoryBreakdown,
      });
    } catch (err) {
      next(err);
    }
  };
}

function round(val: number, decimals: number): number {
  return Number(Math.round(Number(val + 'e' + decimals)) + 'e-' + decimals);
}
