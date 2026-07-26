import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { validateRequest } from '@cyber/common';
import { registerSchema, loginSchema } from '../validators/auth.validator.js';

export function createAuthRouter(authController: AuthController): Router {
  const router = Router();

  router.post('/register', validateRequest(registerSchema), authController.register);
  router.post('/login', validateRequest(loginSchema), authController.login);

  return router;
}
