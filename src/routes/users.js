import express from 'express';
import { body } from 'express-validator';
import { t } from '../i18n/messages.js';
import {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/userController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protect all user routes
router.use(authenticateToken);

/**
 * GET /users
 * Get all users with optional role filter
 * Only owner/manager can access
 */
router.get('/', authorize(['owner', 'manager']), getAllUsers);

/**
 * GET /users/:id
 * Get specific user
 * Owner/manager can see all, workers can only see themselves
 */
router.get('/:id', (req, res, next) => {
  if (req.user.role !== 'owner' && req.user.role !== 'manager' && req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: t(req.lang, 'auth.insufficientPermissions'), errorCode: 'AUTH_INSUFFICIENT_PERMISSIONS' });
  }
  next();
}, getUser);

/**
 * POST /users
 * Create new user
 * Only owner can create users
 */
router.post(
  '/',
  authorize(['owner']),
  [
    body('email').isEmail().withMessage('validation.email'),
    body('password').isLength({ min: 6 }).withMessage('validation.passwordMin'),
    body('firstName').notEmpty().withMessage('validation.firstNameRequired'),
    body('lastName').notEmpty().withMessage('validation.lastNameRequired'),
    body('role').isIn(['worker', 'manager', 'owner']).withMessage('validation.roleInvalid'),
  ],
  createUser
);

/**
 * PUT /users/:id
 * Update user
 * Only owner can update
 */
router.put(
  '/:id',
  authorize(['owner']),
  [
    body('role').optional().isIn(['worker', 'manager']).withMessage('validation.roleInvalid'),
  ],
  updateUser
);

/**
 * DELETE /users/:id
 * Delete user
 * Only owner can delete
 */
router.delete('/:id', authorize(['owner']), deleteUser);

export default router;
