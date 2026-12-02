import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';

export class CartService {
  static async getCart(userId) {
    let cart = await Cart.findOne({ user: userId }).populate({
      path: 'items.product',
      select: 'title slug price discount finalPrice images stock status brand vendor vendorProfile',
      populate: {
        path: 'vendorProfile',
        select: 'storeName slug logo',
      },
    });

    if (!cart) {
      cart = await Cart.create({ user: userId, items: [], totalAmount: 0 });
    }

    // Filter out deleted/archived products and sync latest prices & stock checks
    let hasChanges = false;
    const validItems = [];

    for (const item of cart.items) {
      if (!item.product || item.product.status !== 'active') {
        hasChanges = true;
        continue;
      }

      // Sync latest finalPrice
      const currentPrice = item.product.finalPrice || item.product.price;
      if (item.price !== currentPrice) {
        item.price = currentPrice;
        hasChanges = true;
      }

      validItems.push(item);
    }

    if (hasChanges) {
      cart.items = validItems;
      cart.recalculateTotal();
      await cart.save();
    }

    return cart;
  }

  static async addToCart(userId, { productId, quantity = 1 }) {
    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      throw ApiError.notFound('Product not found or currently unavailable');
    }

    if (quantity > product.stock) {
      throw ApiError.badRequest(
        `Cannot add ${quantity} units. Only ${product.stock} units available in inventory.`
      );
    }

    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
    }

    const currentPrice = product.finalPrice || product.price;
    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (existingIndex > -1) {
      const newQuantity = cart.items[existingIndex].quantity + quantity;
      if (newQuantity > product.stock) {
        throw ApiError.badRequest(
          `Cannot increase quantity to ${newQuantity}. Maximum available stock is ${product.stock}.`
        );
      }
      cart.items[existingIndex].quantity = newQuantity;
      cart.items[existingIndex].price = currentPrice;
    } else {
      cart.items.push({
        product: product._id,
        quantity,
        price: currentPrice,
        vendor: product.vendor,
      });
    }

    cart.recalculateTotal();
    await cart.save();
    return this.getCart(userId);
  }

  static async updateCartItem(userId, productId, quantity) {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw ApiError.notFound('Cart not found');
    }

    if (quantity <= 0) {
      return this.removeFromCart(userId, productId);
    }

    const product = await Product.findById(productId);
    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    if (quantity > product.stock) {
      throw ApiError.badRequest(
        `Cannot update quantity to ${quantity}. Only ${product.stock} units available.`
      );
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId.toString()
    );

    if (itemIndex === -1) {
      throw ApiError.notFound('Item is not in your cart');
    }

    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].price = product.finalPrice || product.price;

    cart.recalculateTotal();
    await cart.save();
    return this.getCart(userId);
  }

  static async removeFromCart(userId, productId) {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw ApiError.notFound('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId.toString()
    );

    cart.recalculateTotal();
    await cart.save();
    return this.getCart(userId);
  }

  static async clearCart(userId) {
    const cart = await Cart.findOne({ user: userId });
    if (cart) {
      cart.items = [];
      cart.totalAmount = 0;
      await cart.save();
    }
    return { success: true, message: 'Cart cleared' };
  }
}

export default CartService;
