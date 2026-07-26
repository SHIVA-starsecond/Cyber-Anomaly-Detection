import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import { ILogger } from '../logger/logger.js';

export const createErrorHandlerMiddleware = (logger: ILogger): ErrorRequestHandler => {
  return (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    if (err instanceof AppError) {
      logger.warn(`Operational Error: ${err.message}`, {
        statusCode: err.statusCode,
        errors: err.serializeErrors(),
      });
      res.status(err.statusCode).send({
        success: false,
        errors: err.serializeErrors(),
      });
      return;
    }

    logger.error(`Unhandled Exception: ${err.message}`, {
      stack: err.stack,
    });

    res.status(500).send({
      success: false,
      errors: [{ message: 'An unexpected internal server error occurred.' }],
    });
  };
};
