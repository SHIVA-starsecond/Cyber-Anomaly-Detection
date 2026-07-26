import { Router } from 'express';
import { LogController } from '../controllers/log.controller.js';
import { validateRequest } from '@cyber/common';
import { loginLogSchema, commandLogSchema } from '../validators/log.validator.js';

export function createLogRouter(logController: LogController): Router {
  const router = Router();

  router.post('/login', validateRequest(loginLogSchema), logController.ingestLogin);
  router.post('/command', validateRequest(commandLogSchema), logController.ingestCommand);

  return router;
}
