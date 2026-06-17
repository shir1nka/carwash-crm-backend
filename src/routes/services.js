import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { Service } from '../models/index.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { t } from '../i18n/messages.js';

const router = Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: t(req.lang, 'validation.failed'), 
      errors: errors.array() 
    });
  }
  next();
};

// Get all services (public - for order creation)
router.get('/', async (req, res) => {
  try {
    const services = await Service.getAll();
    res.json({ services });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ error: t(req.lang, 'services.fetchFailed') });
  }
});

// Get all services including inactive (admin only)
router.get('/all', authenticateToken, authorize(['owner', 'manager']), async (req, res) => {
  try {
    const services = await Service.getAll(true);
    res.json({ services });
  } catch (error) {
    console.error('Get all services error:', error);
    res.status(500).json({ error: t(req.lang, 'services.fetchFailed') });
  }
});

// Get service by ID
router.get('/:id', 
  param('id').isInt(),
  handleValidationErrors,
  async (req, res) => {
    try {
      const service = await Service.getById(parseInt(req.params.id));
      if (!service) {
        return res.status(404).json({ error: t(req.lang, 'services.notFound') });
      }
      res.json({ service });
    } catch (error) {
      console.error('Get service error:', error);
      res.status(500).json({ error: t(req.lang, 'services.fetchFailed') });
    }
  }
);

// Create new service (owner/manager only)
router.post('/',
  authenticateToken,
  authorize(['owner', 'manager']),
  [
    body('name').notEmpty().trim(),
    body('priceSedan').isFloat({ min: 0 }),
    body('priceSuv').isFloat({ min: 0 }),
    body('priceTruck').isFloat({ min: 0 }),
    body('priceMoto').isFloat({ min: 0 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const service = await Service.create(req.body);
      res.status(201).json({ service, message: t(req.lang, 'services.created') });
    } catch (error) {
      console.error('Create service error:', error);
      res.status(500).json({ error: t(req.lang, 'services.createFailed') });
    }
  }
);

// Update service (owner/manager only)
router.put('/:id',
  authenticateToken,
  authorize(['owner', 'manager']),
  [
    param('id').isInt(),
    body('name').optional().notEmpty().trim(),
    body('priceSedan').optional().isFloat({ min: 0 }),
    body('priceSuv').optional().isFloat({ min: 0 }),
    body('priceTruck').optional().isFloat({ min: 0 }),
    body('priceMoto').optional().isFloat({ min: 0 }),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const service = await Service.update(parseInt(req.params.id), req.body);
      if (!service) {
        return res.status(404).json({ error: t(req.lang, 'services.notFound') });
      }
      res.json({ service, message: t(req.lang, 'services.updated') });
    } catch (error) {
      console.error('Update service error:', error);
      res.status(500).json({ error: t(req.lang, 'services.updateFailed') });
    }
  }
);

// Delete service (owner only - soft delete)
router.delete('/:id',
  authenticateToken,
  authorize(['owner']),
  [param('id').isInt()],
  handleValidationErrors,
  async (req, res) => {
    try {
      await Service.delete(parseInt(req.params.id));
      res.json({ message: t(req.lang, 'services.deleted') });
    } catch (error) {
      console.error('Delete service error:', error);
      res.status(500).json({ error: t(req.lang, 'services.deleteFailed') });
    }
  }
);

export default router;
