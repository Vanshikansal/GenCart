import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { analyticsQuerySchema } from '../validators/analytics.validator.js';
import {
  getVendorAnalytics,
  getAdminAnalytics,
  exportVendorReportCSV,
  exportAdminReportCSV,
} from '../controllers/analytics.controller.js';

const router = Router();

// Vendor analytics
router.get(
  '/vendor',
  authenticate,
  authorize('vendor'),
  validate(analyticsQuerySchema),
  getVendorAnalytics
);

router.get(
  '/vendor/export',
  authenticate,
  authorize('vendor'),
  exportVendorReportCSV
);

// Admin analytics
router.get(
  '/admin',
  authenticate,
  authorize('admin'),
  validate(analyticsQuerySchema),
  getAdminAnalytics
);

router.get(
  '/admin/export',
  authenticate,
  authorize('admin'),
  exportAdminReportCSV
);

export default router;
