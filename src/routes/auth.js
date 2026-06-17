import express from 'express';
import { body } from 'express-validator';
import { register, login, loginWithRole, getCurrentUser } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /auth/register
 * Register new user
 * Public endpoint
 */
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('validation.email'),
    body('password').isLength({ min: 6 }).withMessage('validation.passwordMin'),
    body('firstName').notEmpty().withMessage('validation.firstNameRequired'),
    body('lastName').notEmpty().withMessage('validation.lastNameRequired'),
  ],
  register
);

/**
 * POST /auth/login
 * User login
 * Public endpoint
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('validation.email'),
    body('password').notEmpty().withMessage('validation.passwordRequired'),
  ],
  login
);

/**
 * POST /auth/login-role
 * Role-based login (owner/manager)
 * Public endpoint
 */
router.post(
  '/login-role',
  [
    body('role').isIn(['owner', 'manager']).withMessage('validation.invalidRole'),
    body('password').notEmpty().withMessage('validation.passwordRequired'),
  ],
  loginWithRole
);

/**
 * GET /auth/me
 * Get current user info
 * Protected endpoint
 */
router.get('/me', authenticateToken, getCurrentUser);

export default router;
