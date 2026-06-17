import express from 'express';
import {
  getAnalytics,
  generateExcelReport,
  getNotifications,
  markNotificationAsRead,
} from '../controllers/reportController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protect all report routes
router.use(authenticateToken);

/**
 * GET /reports/analytics
 * Get analytics and statistics
 * Only owner/manager
 */
router.get('/analytics', authorize(['owner', 'manager']), getAnalytics);

/**
 * GET /reports/excel
 * Generate and download Excel report
 * Query params: reportType (daily/weekly/monthly), startDate, endDate
 * Only owner
 */
router.get('/excel', authorize(['owner']), generateExcelReport);

/**
 * GET /notifications
 * Get user notifications
 */
router.get('/notifications', getNotifications);

/**
 * PUT /notifications/:id
 * Mark notification as read
 */
router.put('/notifications/:id', markNotificationAsRead);

export default router;
