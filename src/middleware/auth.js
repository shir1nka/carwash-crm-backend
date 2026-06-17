import jwt from 'jsonwebtoken';
import { t } from '../i18n/messages.js';

/**
 * Middleware to verify JWT token and attach user data to request
 * Checks Authorization header for Bearer token
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: t(req.lang, 'auth.accessTokenRequired'), errorCode: 'AUTH_TOKEN_REQUIRED' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_in_production', (err, user) => {
    if (err) {
      return res.status(403).json({ error: t(req.lang, 'auth.invalidOrExpiredToken'), errorCode: 'AUTH_TOKEN_INVALID' });
    }
    req.user = user;
    next();
  });
};

/**
 * Middleware to check if user has required role
 * Usage: app.get('/admin-route', authorize(['owner', 'manager']), handler)
 */
export const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: t(req.lang, 'auth.notAuthenticated'), errorCode: 'AUTH_NOT_AUTHENTICATED' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: t(req.lang, 'auth.insufficientPermissions'), errorCode: 'AUTH_INSUFFICIENT_PERMISSIONS' });
    }

    next();
  };
};
