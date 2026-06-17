import { Order, Notification } from '../models/index.js';
import { validationResult } from 'express-validator';
import { t } from '../i18n/messages.js';

/**
 * Order Management Controller
 * Handles car wash order operations
 */

export const createOrder = async (req, res) => {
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

    const { carType, serviceType, price, assignedWorkerId } = req.body;

    const order = await Order.create(carType, serviceType, price, assignedWorkerId, req.user.id);

    // Create notification for assigned worker
    if (assignedWorkerId) {
      await Notification.create(
        assignedWorkerId,
        req.lang === 'uz'
          ? `Yangi buyurtma biriktirildi: ${carType} - ${serviceType}`
          : `Назначен новый заказ: ${carType} - ${serviceType}`
      );
    }

    res.status(201).json({
      message: t(req.lang, 'orders.created') || 'Order created successfully',
      order: {
        id: order.id,
        carType: order.car_type,
        serviceType: order.service_type,
        price: order.price,
        assignedWorkerId: order.assigned_worker_id,
        status: order.status,
        createdAt: order.created_at,
      },
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.createFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDER_CREATE_FAILED' });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { status, workerId, startDate, endDate, limit = 50, offset = 0 } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (workerId) filters.workerId = parseInt(workerId);
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const orders = await Order.getAll(filters, parseInt(limit), parseInt(offset));

    res.json({
      orders: orders.map(order => ({
        id: order.id,
        carType: order.car_type,
        serviceType: order.service_type,
        price: order.price,
        status: order.status,
        assignedWorkerId: order.assigned_worker_id,
        workerName: order.worker_first_name && order.worker_last_name 
          ? `${order.worker_first_name} ${order.worker_last_name}` 
          : null,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        completedAt: order.completed_at,
      })),
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.fetchFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDERS_FETCH_FAILED' });
  }
};

export const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.getById(id);

    if (!order) {
      return res.status(404).json({ error: t(req.lang, 'orders.notFound'), errorCode: 'ORDER_NOT_FOUND' });
    }

    res.json({
      order: {
        id: order.id,
        carType: order.car_type,
        serviceType: order.service_type,
        price: order.price,
        status: order.status,
        assignedWorkerId: order.assigned_worker_id,
        workerName: order.worker_first_name && order.worker_last_name
          ? `${order.worker_first_name} ${order.worker_last_name}`
          : null,
        creatorName: order.creator_first_name && order.creator_last_name
          ? `${order.creator_first_name} ${order.creator_last_name}`
          : null,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        completedAt: order.completed_at,
      },
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.fetchFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDER_FETCH_FAILED' });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { carType, serviceType, price, assignedWorkerId } = req.body;

    const updatedOrder = await Order.update(id, {
      car_type: carType,
      service_type: serviceType,
      price,
      assigned_worker_id: assignedWorkerId,
    });

    if (!updatedOrder) {
      return res.status(404).json({ error: t(req.lang, 'orders.notFound'), errorCode: 'ORDER_NOT_FOUND' });
    }

    res.json({
      message: t(req.lang, 'orders.updated') || 'Order updated successfully',
      order: {
        id: updatedOrder.id,
        carType: updatedOrder.car_type,
        serviceType: updatedOrder.service_type,
        price: updatedOrder.price,
        assignedWorkerId: updatedOrder.assigned_worker_id,
        status: updatedOrder.status,
      },
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.updateFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDER_UPDATE_FAILED' });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: t(req.lang, 'orders.invalidStatus') || 'Invalid status', errorCode: 'ORDER_INVALID_STATUS' });
    }

    const updatedOrder = await Order.updateStatus(id, status);

    if (!updatedOrder) {
      return res.status(404).json({ error: t(req.lang, 'orders.notFound'), errorCode: 'ORDER_NOT_FOUND' });
    }

    res.json({
      message: t(req.lang, 'orders.statusUpdated') || 'Order status updated successfully',
      order: {
        id: updatedOrder.id,
        status: updatedOrder.status,
        updatedAt: updatedOrder.updated_at,
      },
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.updateStatusFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDER_STATUS_UPDATE_FAILED' });
  }
};

export const getWorkerOrders = async (req, res) => {
  try {
    const workerId = req.user.id;
    const orders = await Order.getWorkerOrders(workerId);

    res.json({
      orders: orders.map(order => ({
        id: order.id,
        carType: order.car_type,
        serviceType: order.service_type,
        price: order.price,
        status: order.status,
        createdAt: order.created_at,
        completedAt: order.completed_at,
      })),
    });
  } catch (error) {
    console.error('Get worker orders error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.fetchFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDERS_FETCH_FAILED' });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Order.delete(id);
    if (!result) {
      return res.status(404).json({ error: t(req.lang, 'orders.notFound'), errorCode: 'ORDER_NOT_FOUND' });
    }

    res.json({ message: t(req.lang, 'orders.deleted') || 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ error: t(req.lang, 'orders.deleteFailed') || t(req.lang, 'common.internalError'), errorCode: 'ORDER_DELETE_FAILED' });
  }
};
