import db from '../config/database.js';
import bcrypt from 'bcryptjs';

const schema = [
  // Users
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'worker' CHECK (role IN ('owner', 'manager', 'worker')),
    phone TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER NOT NULL DEFAULT 1
  )`,

  // Orders
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    car_type TEXT NOT NULL,
    service_type TEXT NOT NULL CHECK (service_type IN ('basic', 'premium', 'full')),
    price REAL NOT NULL,
    assigned_worker_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME
  )`,

  // Services
  `CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_uz TEXT,
    description TEXT,
    description_uz TEXT,
    price_sedan REAL NOT NULL DEFAULT 0,
    price_suv REAL NOT NULL DEFAULT 0,
    price_truck REAL NOT NULL DEFAULT 0,
    price_moto REAL NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,

  // Notifications
  `CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,

  // Indexes
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_worker_id ON orders(assigned_worker_id)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created_by ON orders(created_by)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read)`,
  `CREATE INDEX IF NOT EXISTS idx_services_active ON services(is_active)`,
];

function initializeDatabase() {
  try {
    for (const sql of schema) {
      db.query(sql);
    }
    console.log('✓ Database schema created successfully');

    insertDemoData();
    console.log('✓ Demo data inserted (or already existed)');
  } catch (err) {
    throw err;
  }
}

function insertDemoData() {
  const result = db.query('SELECT COUNT(*) as count FROM users');
  if ((result.rows?.[0]?.count ?? 0) > 0) {
    console.log('✓ Demo data already exists');
    return;
  }

  const users = [
    { email: 'owner@example.com', role: 'owner', firstName: 'Admin', lastName: 'Owner', password: 'owner123' },
    { email: 'manager@example.com', role: 'manager', firstName: 'John', lastName: 'Manager', password: 'manager123' },
    { email: 'worker@example.com', role: 'worker', firstName: 'Mike', lastName: 'Worker', password: 'worker123' },
    { email: 'worker2@example.com', role: 'worker', firstName: 'Sarah', lastName: 'Worker', password: 'worker123' },
  ];

  for (const user of users) {
    const hashedPassword = bcrypt.hashSync(user.password, 10);
    db.query(
      `INSERT OR IGNORE INTO users (email, password_hash, first_name, last_name, role)
       VALUES (?, ?, ?, ?, ?)`,
      [user.email, hashedPassword, user.firstName, user.lastName, user.role]
    );
  }

  // Insert default services
  const services = [
    { name: 'Базовая мойка', nameUz: 'Oddiy yuvish', sedan: 50000, suv: 60000, truck: 80000, moto: 30000 },
    { name: 'Премиум мойка', nameUz: 'Premium yuvish', sedan: 80000, suv: 100000, truck: 120000, moto: 50000 },
    { name: 'Полная мойка', nameUz: 'To\'liq yuvish', sedan: 120000, suv: 150000, truck: 180000, moto: 70000 },
  ];

  for (const svc of services) {
    db.query(
      `INSERT OR IGNORE INTO services (name, name_uz, price_sedan, price_suv, price_truck, price_moto)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [svc.name, svc.nameUz, svc.sedan, svc.suv, svc.truck, svc.moto]
    );
  }
}

try {
  initializeDatabase();
  console.log('╔═══════════════════════════════════════╗');
  console.log('║  Database initialized successfully! ✓ ║');
  console.log('╚═══════════════════════════════════════╝');
  process.exit(0);
} catch (err) {
  console.error('❌ Database initialization failed:', err);
  process.exit(1);
}

