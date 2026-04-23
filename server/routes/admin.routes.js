import { Router } from 'express';
import { body, param } from 'express-validator';
import * as ctrl from '../controllers/admin.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { uploadNotice } from '../utils/upload.js';

const router = Router();

router.get('/dashboard', auth, roleCheck('admin'), ctrl.dashboard);

router.get('/pending', auth, roleCheck('admin'), ctrl.pendingContent);

router.patch(
  '/opportunities/:id/approve',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.approveOpportunity
);

router.patch(
  '/opportunities/:id/reject',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  body('reason').optional().isString(),
  validateRequest,
  ctrl.rejectOpportunity
);

router.patch(
  '/events/:id/approve',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.approveEvent
);

router.patch(
  '/events/:id/reject',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  body('reason').optional().isString(),
  validateRequest,
  ctrl.rejectEvent
);

router.patch(
  '/users/:id/block',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.blockUser
);

router.patch(
  '/users/:id/unblock',
  auth,
  roleCheck('admin'),
  param('id').isMongoId(),
  validateRequest,
  ctrl.unblockUser
);

router.post(
  '/notices',
  auth,
  roleCheck('admin'),
  uploadNotice.single('file'),
  body('title').trim().notEmpty(),
  body('body').optional().isString(),
  validateRequest,
  ctrl.createNotice
);

router.get('/notices', auth, roleCheck('admin'), ctrl.listNotices);

export default router;
