import { Router } from 'express';
import { body, param } from 'express-validator';
import * as ctrl from '../controllers/message.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.get('/conversations', auth, roleCheck('student', 'admin'), ctrl.conversations);

router.get('/unread-count', auth, roleCheck('student', 'admin'), ctrl.unreadCount);

router.get(
  '/thread/:userId',
  auth,
  roleCheck('student', 'admin'),
  param('userId').isMongoId(),
  validateRequest,
  ctrl.thread
);

router.post(
  '/send',
  auth,
  roleCheck('student', 'admin'),
  [
    body('receiverId').isMongoId().withMessage('Valid receiver required'),
    body('content').trim().notEmpty().withMessage('Message required'),
  ],
  validateRequest,
  ctrl.sendMessage
);

router.patch(
  '/read/:userId',
  auth,
  roleCheck('student', 'admin'),
  param('userId').isMongoId(),
  validateRequest,
  ctrl.markRead
);

router.delete(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.deleteMessage
);

export default router;
