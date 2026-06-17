import db from '../config/database.js';
import bcrypt from 'bcryptjs';

// Helper to run queries with promisified API
async function runQuery(sql, params = []) {
  const result = await db.query(sql, params);
  return result.rows || [];
}

async function runGet(sql, params = []) {
  const result = await db.query(sql, params);
  return result.rows?.[0];
}

async function runRun(sql, params = []) {
  const result = await db.query(sql, params);
  return {
    id: result.rows?.[0]?.id,
    changes: result.rowCount ?? 0,
  };
}

/**
 * User model - handles all user-related database operations
 */
export const User = {
  // Create new user
  async create(email, passwordHash, firstName, lastName, role = 'worker') {
    const result = await runRun(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [email, passwordHash, firstName, lastName, role]
    );
    return runGet('SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = $1', [result.id]);
  },

  // Find user by email
  async findByEmail(email) {
    return runGet('SELECT * FROM users WHERE email = $1 AND is_active = TRUE', [email]);
  },

  // Find user by ID
  async findById(id) {
    return runGet(
      'SELECT id, email, first_name, last_name, role, phone, created_at FROM users WHERE id = $1 AND is_active = TRUE',
      [id]
    );
  },

  // Find user by role
  async findByRole(role) {
    return runGet('SELECT * FROM users WHERE role = $1 AND is_active = TRUE LIMIT 1', [role]);
  },

  // Get all users with optional role filter
  async getAll(role = null) {
    let query = 'SELECT id, email, first_name, last_name, role, phone, created_at FROM users WHERE is_active = TRUE';
    const params = [];
    
    if (role) {
      query += ` AND role = $${params.length + 1}`;
      params.push(role);
    }
    
    query += ' ORDER BY created_at DESC';
    return runQuery(query, params);
  },

  // Update user
  async update(id, updates) {
    const allowedFields = ['first_name', 'last_name', 'phone', 'role'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        values.push(value);
        fields.push(`${key} = $${values.length}`);
      }
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const idParam = `$${values.length}`;

    const query = `UPDATE users SET ${fields.join(', ')}, updated_at = NOW() WHERE id = ${idParam}`;
    await runRun(query, values);
    return this.findById(id);
  },

  // Delete user (soft delete)
  async delete(id) {
    await runRun('UPDATE users SET is_active = FALSE, updated_at = NOW() WHERE id = $1', [id]);
    return { id };
  },

  // Hash password
  async hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  },

  // Compare password
  async comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
  },
};

/**
 * Order model - handles all order-related database operations
 */
export const Order = {
  // Create new order
  async create(carType, serviceType, price, assignedWorkerId, createdBy) {
    const result = await runRun(
      `INSERT INTO orders (car_type, service_type, price, assigned_worker_id, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [carType, serviceType, price, assignedWorkerId, createdBy]
    );
    return this.getById(result.id);
  },

  // Get order by ID with worker details
  async getById(id) {
    return runGet(
      `SELECT 
        o.id, o.car_type, o.service_type, o.price, o.status, 
        o.created_at, o.updated_at, o.completed_at,
        o.assigned_worker_id,
        w.first_name as worker_first_name, w.last_name as worker_last_name,
        c.first_name as creator_first_name, c.last_name as creator_last_name
      FROM orders o
      LEFT JOIN users w ON o.assigned_worker_id = w.id
      LEFT JOIN users c ON o.created_by = c.id
      WHERE o.id = $1`,
      [id]
    );
  },

  // Get all orders with filters and pagination
  async getAll(filters = {}, limit = 50, offset = 0) {
    let query = `
      SELECT 
        o.id, o.car_type, o.service_type, o.price, o.status, 
        o.created_at, o.updated_at, o.completed_at,
        o.assigned_worker_id,
        w.first_name as worker_first_name, w.last_name as worker_last_name
      FROM orders o
      LEFT JOIN users w ON o.assigned_worker_id = w.id
      WHERE 1=1
    `;
    const params = [];

    // Apply filters
    if (filters.status) {
      query += ` AND o.status = $${params.length + 1}`;
      params.push(filters.status);
    }

    if (filters.workerId) {
      query += ` AND o.assigned_worker_id = $${params.length + 1}`;
      params.push(filters.workerId);
    }

    if (filters.startDate) {
      query += ` AND o.created_at >= $${params.length + 1}`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ` AND o.created_at <= $${params.length + 1}`;
      params.push(filters.endDate);
    }

    query += ` ORDER BY o.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    return runQuery(query, params);
  },

  // Get orders for specific worker
  async getWorkerOrders(workerId) {
    return runQuery(
      `SELECT 
        o.id, o.car_type, o.service_type, o.price, o.status, 
        o.created_at, o.updated_at, o.completed_at
      FROM orders o
      WHERE o.assigned_worker_id = $1
      ORDER BY o.created_at DESC`,
      [workerId]
    );
  },

  // Update order status
  async updateStatus(id, status) {
    const isCompleted = status === 'completed';
    const query = `
      UPDATE orders
      SET status = $1, updated_at = NOW()${isCompleted ? ', completed_at = NOW()' : ''}
      WHERE id = $2
      RETURNING id
    `;
    await runRun(query, [status, id]);
    return this.getById(id);
  },

  // Update order
  async update(id, updates) {
    const allowedFields = ['car_type', 'service_type', 'price', 'assigned_worker_id'];
    const fixedFields = [];
    const fixedValues = [];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fixedValues.push(value);
        fixedFields.push(`${key} = $${fixedValues.length}`);
      }
    }

    if (fixedFields.length === 0) {
      return this.getById(id);
    }

    fixedValues.push(id);
    const idParam = `$${fixedValues.length}`;
    const query = `UPDATE orders SET ${fixedFields.join(', ')}, updated_at = NOW() WHERE id = ${idParam} RETURNING id`;
    await runRun(query, fixedValues);
    return this.getById(id);
  },

  // Get statistics for reports
  async getStats(filters = {}) {
    let query = `
      SELECT 
        COUNT(*) as total_orders,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
        CAST(SUM(CASE WHEN status = 'completed' THEN price ELSE 0 END) AS DOUBLE PRECISION) as total_revenue,
        AVG(price) as avg_order_value
      FROM orders
      WHERE 1=1
    `;
    const params = [];

    if (filters.startDate) {
      query += ` AND created_at >= $${params.length + 1}`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ` AND created_at <= $${params.length + 1}`;
      params.push(filters.endDate);
    }

    return runGet(query, params);
  },

  // Get employee performance data
  async getEmployeePerformance(filters = {}) {
    let query = `
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        COUNT(o.id) as total_orders,
        COUNT(CASE WHEN o.status = 'completed' THEN 1 END) as completed_orders,
        CAST(SUM(CASE WHEN o.status = 'completed' THEN o.price ELSE 0 END) AS DOUBLE PRECISION) as total_revenue
      FROM users u
      LEFT JOIN orders o ON u.id = o.assigned_worker_id
      WHERE u.role = 'worker'
    `;
    const params = [];

    if (filters.startDate) {
      query += ` AND o.created_at >= $${params.length + 1}`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ` AND o.created_at <= $${params.length + 1}`;
      params.push(filters.endDate);
    }

    query += ` GROUP BY u.id, u.first_name, u.last_name ORDER BY completed_orders DESC`;

    return runQuery(query, params);
  },

  // Delete order
  async delete(id) {
    await runRun('DELETE FROM orders WHERE id = $1 RETURNING id', [id]);
    return { id };
  },
};

/**
 * Notification model
 */
export const Notification = {
  // Create notification
  async create(userId, message) {
    const result = await runRun(
      `INSERT INTO notifications (user_id, message)
       VALUES ($1, $2)
       RETURNING id`,
      [userId, message]
    );
    return runGet(
      'SELECT id, user_id, message, is_read, created_at FROM notifications WHERE id = $1',
      [result.id]
    );
  },

  // Get user notifications
  async getUserNotifications(userId, limit = 20) {
    return runQuery(
      `SELECT id, message, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );
  },

  // Mark as read
  async markAsRead(id) {
    await runRun('UPDATE notifications SET is_read = TRUE WHERE id = $1 RETURNING id', [id]);
  },

  // Mark all as read
  async markAllAsRead(userId) {
    await runRun('UPDATE notifications SET is_read = TRUE WHERE user_id = $1', [userId]);
  },
};

/**
 * Service model - handles all service-related database operations
 */
export const Service = {
  // Create new service
  async create(data) {
    const result = await runRun(
      `INSERT INTO services (name, name_uz, description, description_uz, price_sedan, price_suv, price_truck, price_moto)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [data.name, data.nameUz, data.description, data.descriptionUz, data.priceSedan, data.priceSuv, data.priceTruck, data.priceMoto]
    );
    return this.getById(result.id);
  },

  // Get service by ID
  async getById(id) {
    return runGet('SELECT * FROM services WHERE id = $1', [id]);
  },

  // Get all active services
  async getAll(includeInactive = false) {
    let query = 'SELECT * FROM services';
    if (!includeInactive) {
      query += ' WHERE is_active = TRUE';
    }
    query += ' ORDER BY created_at DESC';
    return runQuery(query);
  },

  // Update service
  async update(id, updates) {
    const allowedFields = ['name', 'name_uz', 'description', 'description_uz', 'price_sedan', 'price_suv', 'price_truck', 'price_moto', 'is_active'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      const dbField = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      if (allowedFields.includes(dbField) && value !== undefined) {
        values.push(value);
        fields.push(`${dbField} = $${values.length}`);
      }
    }

    if (fields.length === 0) {
      return this.getById(id);
    }

    values.push(id);
    const query = `UPDATE services SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${values.length} RETURNING id`;
    await runRun(query, values);
    return this.getById(id);
  },

  // Delete service (soft delete)
  async delete(id) {
    await runRun('UPDATE services SET is_active = FALSE, updated_at = NOW() WHERE id = $1', [id]);
    return { id };
  },

  // Get price for specific car type
  getPriceForCarType(service, carType) {
    const priceMap = {
      'sedan': service.price_sedan,
      'suv': service.price_suv,
      'truck': service.price_truck,
      'moto': service.price_moto,
    };
    return priceMap[carType] || service.price_sedan || 0;
  },
};
