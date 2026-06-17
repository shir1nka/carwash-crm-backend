import { User } from '../models/index.js';
import { generateToken } from '../utils/jwt.js';
import { validationResult } from 'express-validator';
import { t } from '../i18n/messages.js';

/**
 * Authentication Controller
 * Handles login and user registration
 */

export const register = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map((e) => ({
          ...e,
          message: t(req.lang, e.msg),
        })),
        errorCode: 'VALIDATION_ERROR',
      });
    }

    const { email, password, firstName, lastName, role } = req.body;

    // Check if user exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: t(req.lang, 'auth.emailExists'), errorCode: 'AUTH_EMAIL_EXISTS' });
    }

    // Hash password
    const passwordHash = await User.hashPassword(password);

    // Create user
    const newUser = await User.create(email, passwordHash, firstName, lastName, role || 'worker');

    // Generate token
    const token = generateToken(newUser);

    res.status(201).json({
      message: t(req.lang, 'auth.registered'),
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.first_name,
        lastName: newUser.last_name,
        role: newUser.role,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: t(req.lang, 'auth.registrationFailed'), errorCode: 'AUTH_REGISTER_FAILED' });
  }
};

export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map((e) => ({
          ...e,
          message: t(req.lang, e.msg),
        })),
        errorCode: 'VALIDATION_ERROR',
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: t(req.lang, 'auth.invalidCredentials'), errorCode: 'AUTH_INVALID_CREDENTIALS' });
    }

    // Verify password
    const isPasswordValid = await User.comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: t(req.lang, 'auth.invalidCredentials'), errorCode: 'AUTH_INVALID_CREDENTIALS' });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      message: t(req.lang, 'auth.loginSuccess'),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: t(req.lang, 'auth.loginFailed'), errorCode: 'AUTH_LOGIN_FAILED' });
  }
};

export const loginWithRole = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map((e) => ({
          ...e,
          message: t(req.lang, e.msg),
        })),
        errorCode: 'VALIDATION_ERROR',
      });
    }

    const { role, password } = req.body;

    // Find user by role (owner or manager)
    const user = await User.findByRole(role);
    if (!user) {
      return res.status(401).json({ error: t(req.lang, 'auth.invalidCredentials'), errorCode: 'AUTH_INVALID_CREDENTIALS' });
    }

    // Verify password
    const isPasswordValid = await User.comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: t(req.lang, 'auth.invalidCredentials'), errorCode: 'AUTH_INVALID_CREDENTIALS' });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      message: t(req.lang, 'auth.loginSuccess'),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Login with role error:', error);
    res.status(500).json({ error: t(req.lang, 'auth.loginFailed'), errorCode: 'AUTH_LOGIN_FAILED' });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: t(req.lang, 'auth.userNotFound'), errorCode: 'USER_NOT_FOUND' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: t(req.lang, 'auth.fetchUserFailed'), errorCode: 'USER_FETCH_FAILED' });
  }
};
