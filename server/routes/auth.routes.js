import { Router } from 'express';
import { body } from 'express-validator';
import * as auth from '../controllers/auth.controller.js';
import { auth as requireAuth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().notEmpty().isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 characters'),
  ],
  validateRequest,
  auth.register
);

router.post(
  '/login',
  [
    body('email').trim().notEmpty().isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validateRequest,
  auth.login
);

router.post('/logout', auth.logout);

router.post(
  '/forgot-password',
  [body('email').trim().notEmpty().isEmail().withMessage('Valid email required'), validateRequest],
  auth.forgotPassword
);

router.post(
  '/reset-password',
  [
    body('token').notEmpty().withMessage('Token required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 characters'),
    validateRequest,
  ],
  auth.resetPassword
);

router.get('/me', requireAuth, roleCheck('student', 'admin'), auth.me);

export default router;
