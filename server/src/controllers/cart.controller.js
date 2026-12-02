import CartService from '../services/cart.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function getCart(req, res, next) {
  try {
    const cart = await CartService.getCart(req.user._id);
    return ApiResponse.success(res, cart, 'Shopping cart retrieved successfully');
  } catch (error) {
    next(error);
  }
}

export async function addToCart(req, res, next) {
  try {
    const cart = await CartService.addToCart(req.user._id, req.body);
    return ApiResponse.success(res, cart, 'Item added to cart', 200);
  } catch (error) {
    next(error);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const cart = await CartService.updateCartItem(req.user._id, productId, quantity);
    return ApiResponse.success(res, cart, 'Cart updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function removeFromCart(req, res, next) {
  try {
    const { productId } = req.params;
    const cart = await CartService.removeFromCart(req.user._id, productId);
    return ApiResponse.success(res, cart, 'Item removed from cart');
  } catch (error) {
    next(error);
  }
}

export async function clearCart(req, res, next) {
  try {
    const result = await CartService.clearCart(req.user._id);
    return ApiResponse.success(res, result, 'Cart cleared');
  } catch (error) {
    next(error);
  }
}
