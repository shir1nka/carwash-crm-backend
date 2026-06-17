import express from 'express';
import { body } from 'express-validator';
import { t } from '../i18n/messages.js';
import {
  createOrder,
  getOrders,
  getOrder,
  updateOrder,
  updateOrderStatus,
  getWorkerOrders,
  deleteOrder,
} from '../controllers/orderController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protect all order routes
router.use(authenticateToken);

/**
 * POST /orders
 * Create new car wash order
 * Only owner/manager can create
 */
router.post(
  '/',
  authorize(['owner', 'manager']),
  [
    body('carType').notEmpty().withMessage('validation.carTypeRequired'),
    body('serviceType').isIn(['basic', 'premium', 'full']).withMessage('validation.serviceTypeInvalid'),
    body('price').isFloat({ min: 0 }).withMessage('validation.priceInvalid'),
  ],
  createOrder
);

/**
 * GET /orders
 * Get all orders with filters
 * Owner/manager see all, workers see their own
 */
router.get('/', (req, res, next) => {
  // If worker, automatically filter to their orders
  if (req.user.role === 'worker') {
    req.query.workerId = req.user.id;
  }
  next();
}, getOrders);

/**
 * GET /orders/my-tasks
 * Get worker's assigned orders
 * Only workers
 */
router.get('/my-tasks', authorize(['worker']), getWorkerOrders);

/**
 * GET /orders/:id
 * Get specific order
 */
router.get('/:id', getOrder);

/**
 * PUT /orders/:id
 * Update order details
 * Only owner/manager
 */
router.put(
  '/:id',
  authorize(['owner', 'manager']),
  [
    body('serviceType').optional().isIn(['basic', 'premium', 'full']).withMessage('validation.serviceTypeInvalid'),
    body('price').optional().isFloat({ min: 0 }).withMessage('validation.priceInvalid'),
  ],
  updateOrder
);

/**
 * PATCH /orders/:id/status
 * Update order status
 * Owner/manager or assigned worker
 */
router.patch(
  '/:id/status',
  [
    body('status').isIn(['pending', 'in_progress', 'completed']).withMessage('validation.statusInvalid'),
  ],
  (req, res, next) => {
    // Check authorization
    if (req.user.role === 'worker' && req.user.id !== parseInt(req.body.assignedWorkerId)) {
      return res.status(403).json({ error: t(req.lang, 'orders.onlyOwn') || 'Can only update your own orders', errorCode: 'ORDER_ONLY_OWN' });
    }
    next();
  },
  updateOrderStatus
);

/**
 * DELETE /orders/:id
 * Delete order
 * Only owner/manager
 */
router.delete('/:id', authorize(['owner', 'manager']), deleteOrder);

export default router;
