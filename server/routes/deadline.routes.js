import { Router } from 'express';
import { body, param } from 'express-validator';
import * as ctrl from '../controllers/deadline.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', auth, roleCheck('student', 'admin'), ctrl.listDeadlines);

router.get(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.getDeadline
);

router.post(
  '/',
  auth,
  roleCheck('student', 'admin'),
  [
    body('subject').trim().notEmpty(),
    body('dueDate').isISO8601().toDate(),
    body('type').optional().isIn(['assignment', 'exam', 'project', 'other']),
    body('notes').optional().isString(),
  ],
  validateRequest,
  ctrl.createDeadline
);

router.put(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.updateDeadline
);

router.delete(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.deleteDeadline
);

router.patch(
  '/:id/complete',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.completeDeadline
);

export default router;
