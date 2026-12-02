import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import categoryRoutes from './category.routes.js';
import vendorRoutes from './vendor.routes.js';
import productRoutes from './product.routes.js';
import uploadRoutes from './upload.routes.js';
import cartRoutes from './cart.routes.js';
import orderRoutes from './order.routes.js';
import addressRoutes from './address.routes.js';
import reviewRoutes from './review.routes.js';
import recommendationRoutes from './recommendation.routes.js';
import analyticsRoutes from './analytics.routes.js';
import adminRoutes from './admin.routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize, requireApprovedVendor } from '../middlewares/rbac.middleware.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const apiRouter = Router();

// Mount domain routes
apiRouter.use('/health', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/categories', categoryRoutes);
apiRouter.use('/vendors', vendorRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/upload', uploadRoutes);
apiRouter.use('/cart', cartRoutes);
apiRouter.use('/orders', orderRoutes);
apiRouter.use('/addresses', addressRoutes);
apiRouter.use('/reviews', reviewRoutes);
apiRouter.use('/recommendations', recommendationRoutes);
apiRouter.use('/analytics', analyticsRoutes);
apiRouter.use('/admin', adminRoutes);

// RBAC validation endpoints for role guard testing
apiRouter.get('/rbac/admin-only', authenticate, authorize('admin'), (req, res) => {
  return ApiResponse.success(res, { role: req.user.role }, 'Admin access verified');
});

apiRouter.get(
  '/rbac/vendor-only',
  authenticate,
  authorize('vendor', 'admin'),
  requireApprovedVendor,
  (req, res) => {
    return ApiResponse.success(res, { role: req.user.role, status: req.user.status }, 'Vendor access verified');
  }
);

apiRouter.get(
  '/rbac/customer-only',
  authenticate,
  authorize('customer', 'admin'),
  (req, res) => {
    return ApiResponse.success(res, { role: req.user.role }, 'Customer access verified');
  }
);

export default apiRouter;
