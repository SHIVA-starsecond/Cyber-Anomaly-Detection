import { Request, Response, NextFunction } from 'express';
import { IngestTelemetryUseCase } from '../../application/use-cases/ingest-telemetry.use-case.js';

export class LogController {
  constructor(private ingestTelemetryUseCase: IngestTelemetryUseCase) {}

  ingestLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.ingestTelemetryUseCase.ingestLoginLog(req.body);
      res.status(202).json({
        success: true,
        message: 'Login telemetry queued for behavioral analysis',
      });
    } catch (err) {
      next(err);
    }
  };

  ingestCommand = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.ingestTelemetryUseCase.ingestCommandLog(req.body);
      res.status(202).json({
        success: true,
        message: 'Command telemetry queued for behavioral analysis',
      });
    } catch (err) {
      next(err);
    }
  };
}
