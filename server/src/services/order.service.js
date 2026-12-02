import crypto from 'crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Product from '../models/Product.js';
import VendorProfile from '../models/VendorProfile.js';
import CartService from './cart.service.js';
import paymentService from './payment/payment.service.js';
import EmailService from './email.service.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

export class OrderService {
  /**
   * Generates a clean, unique order reference
   */
  static generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `GC-${timestamp}-${random}`;
  }

  /**
   * Sanitizes payment details to ensure no sensitive card numbers or CVVs are stored
   */
  static sanitizePaymentDetails(paymentMethod, paymentDetails = {}) {
    if (!paymentDetails || typeof paymentDetails !== 'object') return {};

    switch (paymentMethod) {
      case 'upi': {
        const upiId = (paymentDetails.upiId || '').trim();
        if (upiId && !/^[\w.\-]+@[\w.\-]+$/.test(upiId)) {
          throw ApiError.badRequest('Please enter a valid UPI ID (e.g., name@upi).');
        }
        return upiId ? { upiId } : {};
      }
      case 'netbanking': {
        const bankName = (paymentDetails.bankName || '').trim();
        return bankName ? { bankName } : {};
      }
      case 'wallet': {
        const walletProvider = (paymentDetails.walletProvider || '').trim();
        return walletProvider ? { walletProvider } : {};
      }
      case 'cod':
        return { note: 'Pay via Cash or UPI on delivery' };
      case 'card':
      case 'stripe':
      default: {
        const safe = {};
        if (paymentDetails.cardholderName) safe.cardholderName = String(paymentDetails.cardholderName).trim();
        if (paymentDetails.last4) safe.last4 = String(paymentDetails.last4).replace(/\D/g, '').slice(-4);
        if (paymentDetails.brand) safe.brand = String(paymentDetails.brand).trim();
        return safe;
      }
    }
  }

  /**
   * Checkout: Validates cart, partitions by vendor into sub-orders,
   * atomically decrements inventory, initiates payment, creates order & payment records,
   * clears customer cart, and dispatches confirmation email.
   */
  static async checkout({
    userId,
    userEmail,
    userName,
    shippingAddress,
    paymentMethod = 'card',
    paymentDetails = {},
  }) {
    const safePaymentDetails = this.sanitizePaymentDetails(paymentMethod, paymentDetails);

    // 1. Fetch and validate customer cart
    const cart = await CartService.getCart(userId);
    if (!cart || cart.items.length === 0) {
      throw ApiError.badRequest('Your shopping cart is empty. Please add products before checking out.');
    }

    // 2. Validate inventory and gather vendor information
    const decrementedItems = [];
    const vendorMap = new Map();

    try {
      // Group items by vendor while atomically reserving stock
      for (const cartItem of cart.items) {
        const productId = cartItem.product._id || cartItem.product;
        const requestedQty = cartItem.quantity;

        // Atomic stock decrement with conditional check to prevent race conditions & overselling
        const product = await Product.findOneAndUpdate(
          {
            _id: productId,
            status: 'active',
            stock: { $gte: requestedQty },
          },
          {
            $inc: { stock: -requestedQty },
          },
          { new: true }
        );

        if (!product) {
          throw ApiError.badRequest(
            `Insufficient stock for "${cartItem.product.title || 'one of your items'}". It may have just sold out.`
          );
        }

        // Keep track of decremented stock in case rollback is needed
        decrementedItems.push({
          productId: product._id,
          quantity: requestedQty,
        });

        const vendorId = product.vendor.toString();
        const price = product.finalPrice || product.price;

        if (!vendorMap.has(vendorId)) {
          vendorMap.set(vendorId, {
            vendorId,
            items: [],
          });
        }

        vendorMap.get(vendorId).items.push({
          product: product._id,
          title: product.title,
          image: product.images?.[0]?.url || '',
          price,
          quantity: requestedQty,
          vendor: product.vendor,
          vendorProfile: product.vendorProfile,
        });
      }

      // 3. Build sub-orders partitioned by vendor
      const orderNumber = this.generateOrderNumber();
      const subOrders = [];
      const orderItems = [];
      let itemsSubtotal = 0;
      let subOrderIndex = 1;

      for (const [vendorId, vendorData] of vendorMap.entries()) {
        const subOrderId = `SO-${orderNumber}-${subOrderIndex++}`;

        // Look up vendor profile for store name
        const vendorProfile = await VendorProfile.findOne({ user: vendorId });
        const storeName = vendorProfile ? vendorProfile.storeName : 'Vendor Store';

        let subTotal = 0;
        const subOrderItems = [];

        for (const item of vendorData.items) {
          const itemSubTotal = item.price * item.quantity;
          subTotal += itemSubTotal;

          subOrderItems.push({
            product: item.product,
            title: item.title,
            image: item.image,
            price: item.price,
            quantity: item.quantity,
          });

          orderItems.push({
            ...item,
            subOrderId,
          });
        }

        subTotal = Math.round(subTotal * 100) / 100;
        itemsSubtotal += subTotal;

        subOrders.push({
          subOrderId,
          vendor: vendorId,
          vendorProfile: vendorProfile?._id,
          storeName,
          items: subOrderItems,
          subTotal,
          status: 'placed',
          statusHistory: [
            {
              status: 'placed',
              timestamp: new Date(),
              note: 'Order placed by customer',
            },
          ],
        });
      }

      itemsSubtotal = Math.round(itemsSubtotal * 100) / 100;
      const shippingCost = itemsSubtotal >= 100 || itemsSubtotal === 0 ? 0 : 9.99;
      const taxAmount = Math.round(itemsSubtotal * 0.08 * 100) / 100;
      const totalAmount = Math.round((itemsSubtotal + shippingCost + taxAmount) * 100) / 100;

      // 4. Process Payment by Selected Mode
      let intent;
      let provider;
      let paymentStatusRecord;
      let orderPaymentStatus;

      if (paymentMethod === 'cod') {
        const codTxId = `cod_${crypto.randomBytes(10).toString('hex')}`;
        intent = {
          transactionId: codTxId,
          clientSecret: null,
          status: 'pending_delivery',
          mode: 'cash_on_delivery',
        };
        provider = 'cod';
        paymentStatusRecord = 'pending';
        orderPaymentStatus = 'pending';
      } else if (['upi', 'netbanking', 'wallet'].includes(paymentMethod)) {
        const instantTxId = `${paymentMethod}_${crypto.randomBytes(10).toString('hex')}`;
        intent = {
          transactionId: instantTxId,
          clientSecret: null,
          status: 'succeeded',
          mode: 'simulated_instant_pay',
          details: safePaymentDetails,
        };
        provider = paymentMethod;
        paymentStatusRecord = 'succeeded';
        orderPaymentStatus = 'paid';
      } else {
        intent = await paymentService.createPaymentIntent({
          amount: totalAmount,
          currency: 'usd',
          metadata: {
            orderNumber,
            customerId: userId.toString(),
          },
        });
        const isSimulated = intent.mode === 'simulated_test_mode';
        provider = process.env.STRIPE_SECRET_KEY ? 'stripe' : 'mock_stripe';
        paymentStatusRecord = isSimulated ? 'succeeded' : 'pending';
        orderPaymentStatus = isSimulated ? 'paid' : 'pending';
      }

      const orderId = new mongoose.Types.ObjectId();

      // 5. Create Payment Record
      const payment = await Payment.create({
        order: orderId,
        customer: userId,
        amount: totalAmount,
        currency: 'usd',
        provider,
        transactionId: intent.transactionId,
        status: paymentStatusRecord,
        paymentMethod,
        details: safePaymentDetails,
        rawResponse: intent,
      });

      // 6. Create Master Order
      const order = await Order.create({
        _id: orderId,
        orderNumber,
        customer: userId,
        shippingAddress,
        items: orderItems,
        subOrders,
        itemsSubtotal,
        shippingCost,
        taxAmount,
        totalAmount,
        overallStatus: 'placed',
        payment: payment._id,
        paymentMethod,
        paymentDetails: safePaymentDetails,
        paymentStatus: orderPaymentStatus,
      });

      // 7. Clear customer cart upon successful placement
      await CartService.clearCart(userId);

      // 8. Dispatch Order Confirmation Email asynchronously
      if (userEmail) {
        EmailService.sendOrderConfirmation(order, userEmail).catch((err) => {
          logger.warn(`Email delivery failed: ${err.message}`);
        });
      }

      return {
        order,
        clientSecret: intent.clientSecret,
        transactionId: intent.transactionId,
      };
    } catch (error) {
      // Rollback atomically decremented stock if an error occurred during order composition
      if (decrementedItems.length > 0) {
        logger.warn(`Order creation aborted. Reverting stock for ${decrementedItems.length} items...`);
        for (const item of decrementedItems) {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity },
          });
        }
      }
      throw error;
    }
  }

  /**
   * Get orders placed by customer with pagination
   */
  static async getMyOrders(userId, { page = 1, limit = 10, status }) {
    const filter = { customer: userId };
    if (status) {
      filter.overallStatus = status;
    }

    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('payment', 'status provider transactionId paymentMethod details')
        .populate('items.product', 'title slug images price'),
      Order.countDocuments(filter),
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Get order details by ID or orderNumber with strict role authorization
   */
  static async getOrderById(orderIdentifier, user) {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(orderIdentifier);
    const query = isObjectId ? { _id: orderIdentifier } : { orderNumber: orderIdentifier };

    const order = await Order.findOne(query)
      .populate('customer', 'name email')
      .populate('payment', 'status provider transactionId paymentMethod amount createdAt')
      .populate('subOrders.vendorProfile', 'storeName slug logo')
      .populate('items.product', 'title slug images price');

    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Role-based visibility check
    if (user.role === 'admin') {
      return order;
    }

    if (user.role === 'customer') {
      if (order.customer._id.toString() !== user._id.toString()) {
        throw ApiError.forbidden('You are not authorized to view this order');
      }
      return order;
    }

    if (user.role === 'vendor') {
      const vendorSubOrders = order.subOrders.filter(
        (so) => so.vendor.toString() === user._id.toString()
      );

      if (vendorSubOrders.length === 0) {
        throw ApiError.forbidden('You do not have any sub-orders in this order');
      }

      // Return order partitioned with only this vendor's data for data privacy
      const orderObj = order.toObject();
      orderObj.subOrders = vendorSubOrders;
      orderObj.items = orderObj.items.filter(
        (item) => item.vendor.toString() === user._id.toString()
      );
      return orderObj;
    }

    throw ApiError.forbidden('Unauthorized access');
  }

  /**
   * Vendor Fulfillment: Get only sub-orders assigned to authenticated vendor across all orders
   */
  static async getVendorSubOrders(vendorUserId, { page = 1, limit = 10, status }) {
    const filter = { 'subOrders.vendor': vendorUserId };

    // Query orders that contain sub-orders for this vendor
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate('customer', 'name email')
      .populate('payment', 'status');

    // Extract, flatten, and filter vendor's sub-orders
    let vendorSubOrders = [];

    for (const order of orders) {
      for (const subOrder of order.subOrders) {
        if (subOrder.vendor.toString() === vendorUserId.toString()) {
          if (!status || subOrder.status === status) {
            vendorSubOrders.push({
              orderId: order._id,
              orderNumber: order.orderNumber,
              subOrderId: subOrder.subOrderId,
              subOrderDocId: subOrder._id,
              items: subOrder.items,
              subTotal: subOrder.subTotal,
              status: subOrder.status,
              trackingNumber: subOrder.trackingNumber || '',
              statusHistory: subOrder.statusHistory,
              shippingAddress: order.shippingAddress,
              customer: {
                name: order.customer?.name || 'Customer',
                email: order.customer?.email || '',
              },
              paymentStatus: order.paymentStatus,
              createdAt: order.createdAt,
            });
          }
        }
      }
    }

    const total = vendorSubOrders.length;
    const startIndex = (page - 1) * limit;
    const paginatedSubOrders = vendorSubOrders.slice(startIndex, startIndex + limit);

    return {
      subOrders: paginatedSubOrders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Vendor or Admin updates a specific sub-order status
   */
  static async updateSubOrderStatus(orderId, subOrderId, user, { status, trackingNumber, note }) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    // Locate sub-order by subOrderId or subOrder MongoDB _id
    const subOrder = order.subOrders.find(
      (so) => so.subOrderId === subOrderId || so._id.toString() === subOrderId
    );

    if (!subOrder) {
      throw ApiError.notFound('Sub-order not found in this order');
    }

    // Authorization: Vendor can only update their own sub-order; Admin can update any
    if (user.role === 'vendor' && subOrder.vendor.toString() !== user._id.toString()) {
      throw ApiError.forbidden('You can only update sub-orders for your own store');
    }

    // Update status
    subOrder.status = status;
    if (trackingNumber !== undefined) {
      subOrder.trackingNumber = trackingNumber;
    }

    subOrder.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated to ${status} by ${user.name}`,
    });

    // Recalculate Master Order's overall status based on all sub-orders
    const allStatuses = order.subOrders.map((so) => so.status);

    if (allStatuses.every((s) => s === 'delivered')) {
      order.overallStatus = 'delivered';
      if (order.paymentMethod === 'cod' && order.paymentStatus === 'pending') {
        order.paymentStatus = 'paid';
        if (order.payment) {
          await Payment.findByIdAndUpdate(order.payment, { status: 'succeeded' });
        }
      }
    } else if (allStatuses.every((s) => s === 'cancelled')) {
      order.overallStatus = 'cancelled';
    } else if (allStatuses.every((s) => s === 'shipped' || s === 'delivered')) {
      order.overallStatus = 'shipped';
    } else if (allStatuses.some((s) => s === 'shipped' || s === 'delivered')) {
      order.overallStatus = 'partially_shipped';
    } else if (allStatuses.every((s) => s === 'confirmed' || s === 'shipped' || s === 'delivered')) {
      order.overallStatus = 'confirmed';
    } else {
      order.overallStatus = 'placed';
    }

    await order.save();
    return order;
  }

  /**
   * Confirm payment after gateway processing (e.g. Stripe webhook or client completion)
   */
  static async confirmPayment(orderId, transactionId) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    const verification = await paymentService.verifyPayment(transactionId);
    if (verification.status === 'succeeded') {
      order.paymentStatus = 'paid';
      if (order.overallStatus === 'placed') {
        order.overallStatus = 'confirmed';
      }

      await Payment.findOneAndUpdate(
        { transactionId },
        { status: 'succeeded', rawResponse: verification.rawResponse }
      );

      await order.save();
    }

    return order;
  }

  /**
   * Cancel an order and restore inventory atomically
   */
  static async cancelOrder(orderId, user, reason = 'Cancelled by customer') {
    const order = await Order.findById(orderId);
    if (!order) {
      throw ApiError.notFound('Order not found');
    }

    if (user.role === 'customer' && order.customer.toString() !== user._id.toString()) {
      throw ApiError.forbidden('You can only cancel your own orders');
    }

    if (['partially_shipped', 'shipped', 'delivered', 'cancelled', 'refunded'].includes(order.overallStatus)) {
      throw ApiError.badRequest(
        `Cannot cancel an order that is already ${order.overallStatus.replace('_', ' ')}`
      );
    }

    // Atomically restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    // Update all sub-orders to cancelled
    for (const subOrder of order.subOrders) {
      subOrder.status = 'cancelled';
      subOrder.statusHistory.push({
        status: 'cancelled',
        timestamp: new Date(),
        note: reason,
      });
    }

    order.overallStatus = 'cancelled';
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
      await Payment.findByIdAndUpdate(order.payment, { status: 'refunded' });
    }

    await order.save();
    return order;
  }

  /**
   * Admin order list with filtering and search
   */
  static async getAllOrders({ page = 1, limit = 15, status, paymentStatus, search }) {
    const filter = {};
    if (status) filter.overallStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('customer', 'name email')
        .populate('payment', 'status provider transactionId paymentMethod'),
      Order.countDocuments(filter),
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }
}

export default OrderService;
