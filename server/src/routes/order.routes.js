import { Router } from 'express';
import {
  checkout,
  getMyOrders,
  getOrderById,
  getVendorSubOrders,
  updateSubOrderStatus,
  confirmPayment,
  cancelOrder,
  getAllOrders,
} from '../controllers/order.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  checkoutSchema,
  updateSubOrderStatusSchema,
  confirmPaymentSchema,
  cancelOrderSchema,
} from '../validators/order.validator.js';

const router = Router();

// All order endpoints require authentication
router.use(authenticate);

// Customer checkout and order history
router.post('/checkout', validate(checkoutSchema), checkout);
router.get('/my-orders', getMyOrders);

// Vendor fulfillment queue
router.get('/vendor/sub-orders', authorize('vendor', 'admin'), getVendorSubOrders);
router.put(
  '/:orderId/sub-orders/:subOrderId/status',
  authorize('vendor', 'admin'),
  validate(updateSubOrderStatusSchema),
  updateSubOrderStatus
);

// Admin order oversight
router.get('/admin/all', authorize('admin'), getAllOrders);

// Order detail, payment confirmation, and cancellation
router.get('/:id', getOrderById);
router.post('/:id/confirm-payment', validate(confirmPaymentSchema), confirmPayment);
router.post('/:id/cancel', validate(cancelOrderSchema), cancelOrder);

export default router;
