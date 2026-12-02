import { Router } from 'express';
import {
  getProducts,
  getProduct,
  getBrands,
  getVendorProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  quickStockUpdate,
  bulkStatusUpdate,
  getInventoryAlerts,
} from '../controllers/product.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize, requireApprovedVendor } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createProductSchema,
  updateProductSchema,
  quickStockSchema,
  bulkStatusSchema,
} from '../validators/product.validator.js';

const router = Router();

// Public catalog routes
router.get('/', getProducts);
router.get('/brands', getBrands);
router.get('/detail/:identifier', getProduct);

// Vendor & Admin inventory management
router.get('/vendor/inventory', authenticate, authorize('vendor', 'admin'), getVendorProducts);
router.get('/vendor/alerts', authenticate, authorize('vendor', 'admin'), getInventoryAlerts);

router.post(
  '/',
  authenticate,
  authorize('vendor', 'admin'),
  requireApprovedVendor,
  validate(createProductSchema),
  createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('vendor', 'admin'),
  requireApprovedVendor,
  validate(updateProductSchema),
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('vendor', 'admin'),
  requireApprovedVendor,
  deleteProduct
);

router.patch(
  '/:id/stock',
  authenticate,
  authorize('vendor', 'admin'),
  requireApprovedVendor,
  validate(quickStockSchema),
  quickStockUpdate
);

router.patch(
  '/bulk-status',
  authenticate,
  authorize('vendor', 'admin'),
  requireApprovedVendor,
  validate(bulkStatusSchema),
  bulkStatusUpdate
);

export default router;
