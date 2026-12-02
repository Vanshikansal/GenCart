import { Router } from 'express';
import {
  getVendors,
  getVendorStorefront,
  getMyVendorProfile,
  updateMyVendorProfile,
  moderateVendor,
} from '../controllers/vendor.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  updateVendorProfileSchema,
  moderateVendorSchema,
} from '../validators/vendor.validator.js';

const router = Router();

// Public storefront
router.get('/store/:slug', getVendorStorefront);

// Vendor authenticated routes
router.get('/me', authenticate, authorize('vendor', 'admin'), getMyVendorProfile);
router.put(
  '/me',
  authenticate,
  authorize('vendor', 'admin'),
  validate(updateVendorProfileSchema),
  updateMyVendorProfile
);

// Admin-only vendor list & moderation
router.get('/', authenticate, authorize('admin'), getVendors);
router.patch(
  '/:id/moderate',
  authenticate,
  authorize('admin'),
  validate(moderateVendorSchema),
  moderateVendor
);

export default router;
