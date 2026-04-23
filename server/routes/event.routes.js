import { Router } from 'express';
import { body, param } from 'express-validator';
import * as ctrl from '../controllers/event.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', auth, roleCheck('student', 'admin'), ctrl.listEvents);

router.get('/registered', auth, roleCheck('student', 'admin'), ctrl.listRegistered);

router.get('/announcements', auth, roleCheck('student', 'admin'), ctrl.listAnnouncements);

router.get(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.getEvent
);

router.post(
  '/',
  auth,
  roleCheck('admin'),
  [
    body('title').trim().notEmpty(),
    body('date').isISO8601().toDate(),
    body('capacity').isInt({ min: 1 }),
    body('description').optional().isString(),
    body('type').optional().isIn(['workshop', 'seminar', 'fest', 'other']),
    body('time').optional().isString(),
    body('venue').optional().isString(),
  ],
  validateRequest,
  ctrl.createEvent
);

router.put(
  '/:id',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.updateEvent
);

router.delete(
  '/:id',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.deleteEvent
);

router.post(
  '/:id/register',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.registerEvent
);

router.delete(
  '/:id/unregister',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.unregisterEvent
);

export default router;
