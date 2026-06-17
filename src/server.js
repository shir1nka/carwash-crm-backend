import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { detectLang } from './middleware/lang.js';
import { t } from './i18n/messages.js';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import orderRoutes from './routes/orders.js';
import reportRoutes from './routes/reports.js';
import serviceRoutes from './routes/services.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(detectLang);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString(), lang: req.lang });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/services', serviceRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: t(req.lang, 'common.routeNotFound'), errorCode: 'ROUTE_NOT_FOUND' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: t(req.lang, 'common.internalError'), errorCode: 'INTERNAL_ERROR' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   Car Wash Management System Backend   ║
║        Running on port ${PORT}          ║
╚═══════════════════════════════════════╝
  `);
});
