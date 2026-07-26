import { Request, Response, NextFunction } from 'express';
import { PrismaClient, AlertStatus } from '@prisma/client';
import { NotFoundError } from '@cyber/common';

export class AlertController {
  constructor(private prisma: PrismaClient) {}

  getAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      const orgId = req.organizationId;
      const whereCondition = orgId ? { organizationId: orgId } : {};

      const alerts = await this.prisma.alert.findMany({
        where: whereCondition,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      });

      const total = await this.prisma.alert.count({ where: whereCondition });

      res.status(200).json({
        success: true,
        data: alerts,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    } catch (err) {
      next(err);
    }
  };

  getAlertById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const alert = await this.prisma.alert.findUnique({ where: { id } });
      if (!alert) {
        throw new NotFoundError(`Alert with ID ${id} not found`);
      }
      res.status(200).json({ success: true, data: alert });
    } catch (err) {
      next(err);
    }
  };

  updateAlertStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { status, note } = req.body;

      const currentAlert = await this.prisma.alert.findUnique({ where: { id } });
      if (!currentAlert) {
        throw new NotFoundError(`Alert with ID ${id} not found`);
      }

      const oldStatus = currentAlert.status;
      const newStatus = status as AlertStatus;
      const actorId = req.currentUser?.userId || 'system-analyst';

      // Transaction: Update Alert, Create AlertHistory, Create AuditLog
      const [updated] = await this.prisma.$transaction([
        this.prisma.alert.update({
          where: { id },
          data: { status: newStatus },
        }),
        this.prisma.alertHistory.create({
          data: {
            alertId: id,
            actorId,
            oldStatus,
            newStatus,
            note: note || `Status updated from ${oldStatus} to ${newStatus}`,
          },
        }),
        this.prisma.auditLog.create({
          data: {
            organizationId: currentAlert.organizationId,
            actorId,
            action: 'ALERT_STATUS_UPDATE',
            resource: `alert:${id}`,
            oldValue: { status: oldStatus },
            newValue: { status: newStatus, note },
            ipAddress: req.ip || '127.0.0.1',
            userAgent: req.headers['user-agent'] || 'Mozilla/5.0',
          },
        }),
      ]);

      res.status(200).json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  };
}
