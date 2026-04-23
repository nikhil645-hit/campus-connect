import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as ctrl from '../controllers/user.controller.js';
import { auth } from '../middleware/auth.js';
import { roleCheck } from '../middleware/roleCheck.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { uploadProfile } from '../utils/upload.js';

const router = Router();

router.get('/', auth, roleCheck('admin'), ctrl.listUsers);

router.get(
  '/search',
  auth,
  roleCheck('student', 'admin'),
  query('q').optional().isString(),
  validateRequest,
  ctrl.searchUsers
);

router.post(
  '/avatar',
  auth,
  roleCheck('student', 'admin'),
  uploadProfile.single('profilePic'),
  ctrl.uploadAvatar
);

router.post(
  '/change-password',
  auth,
  roleCheck('student', 'admin'),
  [
    body('currentPassword').notEmpty().withMessage('Current password required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password min 6 characters'),
  ],
  validateRequest,
  ctrl.changePassword
);

router.get('/:id', auth, roleCheck('student', 'admin'), param('id').isMongoId(), validateRequest, ctrl.getUser);

router.put(
  '/:id',
  auth,
  roleCheck('student', 'admin'),
  param('id').isMongoId(),
  body('name').optional().trim().notEmpty(),
  body('bio').optional().isString(),
  body('branch').optional().isString(),
  body('year').optional().isString(),
  validateRequest,
  ctrl.updateUser
);

router.delete('/:id', auth, roleCheck('admin'), param('id').isMongoId(), validateRequest, ctrl.deleteUser);

export default router;
