import { Router } from 'express';
import { param } from 'express-validator';
import * as ctrl from '../controllers/notification.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', auth, roleCheck('student', 'admin'), ctrl.listNotifications);

router.get('/unread-count', auth, roleCheck('student', 'admin'), ctrl.unreadNotificationsCount);

router.patch('/read-all', auth, roleCheck('student', 'admin'), ctrl.markAllRead);

router.patch(
  '/:id/read',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.markRead
);

router.delete(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.deleteNotification
);

export default router;
