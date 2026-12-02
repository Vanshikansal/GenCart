import { Router } from 'express';
import {
  trackInteraction,
  getForYou,
  getSimilar,
  getAlsoBought,
  getTrending,
  rebuildModels,
} from '../controllers/recommendation.controller.js';
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { trackInteractionSchema } from '../validators/recommendation.validator.js';

const router = Router();

// Event Tracking (Works for both logged in users and guest sessions)
router.post('/track', optionalAuthenticate, validate(trackInteractionSchema), trackInteraction);

// Personalized Recommendations
router.get('/for-you', optionalAuthenticate, getForYou);

// Similar Products
router.get('/similar/:productId', getSimilar);

// Customers Also Bought / Frequently Bought Together
router.get('/also-bought/:productId', getAlsoBought);

// Trending Products
router.get('/trending', getTrending);

// Admin Manual Rebuild
router.post('/rebuild', authenticate, authorize('admin'), rebuildModels);

export default router;
