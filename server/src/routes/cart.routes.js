import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cart.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { addToCartSchema, updateCartItemSchema } from '../validators/cart.validator.js';

const router = Router();

// All cart endpoints require user authentication
router.use(authenticate);

router.get('/', getCart);
router.post('/add', validate(addToCartSchema), addToCart);
router.put('/items/:productId', validate(updateCartItemSchema), updateCartItem);
router.delete('/items/:productId', removeFromCart);
router.delete('/clear', clearCart);

export default router;
