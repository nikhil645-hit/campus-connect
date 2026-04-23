import { Router } from 'express';
import { body, param } from 'express-validator';
import * as ctrl from '../controllers/opportunity.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', auth, roleCheck('student', 'admin'), ctrl.listOpportunities);

router.get('/saved', auth, roleCheck('student', 'admin'), ctrl.listSaved);

router.get('/applied', auth, roleCheck('student', 'admin'), ctrl.listApplied);

router.get(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.getOpportunity
);

router.post(
  '/',
  auth,
  roleCheck('admin'),
  [
    body('title').trim().notEmpty(),
    body('company').trim().notEmpty(),
    body('applicationDeadline').isISO8601().toDate(),
    body('description').optional().isString(),
    body('domain').optional().isString(),
    body('stipend').optional().isString(),
    body('location').optional().isString(),
    body('applyLink').optional().isString(),
  ],
  validateRequest,
  ctrl.createOpportunity
);

router.put(
  '/:id',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.updateOpportunity
);

router.delete(
  '/:id',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.deleteOpportunity
);

router.post(
  '/:id/save',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.toggleSave
);

router.post(
  '/:id/apply',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.markApplied
);

export default router;
