import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import {
  listUsersQuerySchema,
  updateUserStatusSchema,
  listAdminOrdersQuerySchema,
  updateProductStatusSchema,
} from '../validators/analytics.validator.js';
import {
  listUsers,
  updateUserStatus,
  listVendors,
  listAllProducts,
  updateProductStatus,
  listAllOrders,
} from '../controllers/admin.controller.js';

const router = Router();

// Strict RBAC: All admin routes require authenticated Admin role
router.use(authenticate, authorize('admin'));

// Users management
router.get('/users', validate(listUsersQuerySchema), listUsers);
router.patch('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);

// Vendors management
router.get('/vendors', listVendors);

// Products management
router.get('/products', listAllProducts);
router.patch('/products/:id/status', validate(updateProductStatusSchema), updateProductStatus);

// Orders management
router.get('/orders', validate(listAdminOrdersQuerySchema), listAllOrders);

export default router;
