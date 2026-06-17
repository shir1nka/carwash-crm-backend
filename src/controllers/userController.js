import { User } from '../models/index.js';
import { validationResult } from 'express-validator';
import { t } from '../i18n/messages.js';

/**
 * User Management Controller
 * Handles user CRUD operations (for managers/owners)
 */

export const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const users = await User.getAll(role);

    res.json({
      users: users.map(user => ({
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        phone: user.phone,
        createdAt: user.created_at,
      })),
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: t(req.lang, 'auth.fetchUserFailed'), errorCode: 'USERS_FETCH_FAILED' });
  }
};

export const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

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
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: t(req.lang, 'auth.fetchUserFailed'), errorCode: 'USER_FETCH_FAILED' });
  }
};

export const createUser = async (req, res) => {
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

    const { email, password, firstName, lastName, role, phone } = req.body;

    // Check if user exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: t(req.lang, 'auth.emailExists'), errorCode: 'AUTH_EMAIL_EXISTS' });
    }

    // Hash password
    const passwordHash = await User.hashPassword(password);

    // Create user
    const newUser = await User.create(email, passwordHash, firstName, lastName, role);

    // Update phone if provided
    if (phone) {
      await User.update(newUser.id, { phone });
    }

    res.status(201).json({
      message: t(req.lang, 'users.created'),
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.first_name,
        lastName: newUser.last_name,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: t(req.lang, 'users.createFailed'), errorCode: 'USER_CREATE_FAILED' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, role, phone } = req.body;

    const updatedUser = await User.update(id, {
      first_name: firstName,
      last_name: lastName,
      role,
      phone,
    });

    if (!updatedUser) {
      return res.status(404).json({ error: t(req.lang, 'auth.userNotFound'), errorCode: 'USER_NOT_FOUND' });
    }

    res.json({
      message: t(req.lang, 'users.updated'),
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.first_name,
        lastName: updatedUser.last_name,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: t(req.lang, 'users.updateFailed'), errorCode: 'USER_UPDATE_FAILED' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting yourself
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: t(req.lang, 'users.cannotDeleteSelf'), errorCode: 'USER_DELETE_SELF' });
    }

    const result = await User.delete(id);
    if (!result) {
      return res.status(404).json({ error: t(req.lang, 'auth.userNotFound'), errorCode: 'USER_NOT_FOUND' });
    }

    res.json({ message: t(req.lang, 'users.deleted') });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: t(req.lang, 'users.deleteFailed'), errorCode: 'USER_DELETE_FAILED' });
  }
};
