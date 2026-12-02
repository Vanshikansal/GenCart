import { Router } from 'express';
import {
  createReview,
  getProductReviews,
  checkEligibility,
  deleteReview,
} from '../controllers/review.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createReviewSchema } from '../validators/review.validator.js';

const router = Router();

// Public review retrieval
router.get('/product/:productId', getProductReviews);

// Protected review eligibility and submission
router.get('/product/:productId/eligibility', authenticate, checkEligibility);
router.post('/', authenticate, validate(createReviewSchema), createReview);
router.delete('/:id', authenticate, deleteReview);

export default router;
