import OrderService from '../services/order.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function checkout(req, res, next) {
  try {
    const result = await OrderService.checkout({
      userId: req.user._id,
      userEmail: req.user.email,
      userName: req.user.name,
      shippingAddress: req.body.shippingAddress,
      paymentMethod: req.body.paymentMethod || 'card',
      paymentDetails: req.body.paymentDetails || {},
    });

    return ApiResponse.success(res, result, 'Order placed successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const { status } = req.query;

    const result = await OrderService.getMyOrders(req.user._id, { page, limit, status });
    return ApiResponse.success(res, result.orders, 'Orders retrieved successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await OrderService.getOrderById(req.params.id, req.user);
    return ApiResponse.success(res, order, 'Order details retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getVendorSubOrders(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const { status } = req.query;

    const result = await OrderService.getVendorSubOrders(req.user._id, { page, limit, status });
    return ApiResponse.success(
      res,
      result.subOrders,
      'Vendor sub-orders retrieved successfully',
      200,
      result.pagination
    );
  } catch (error) {
    next(error);
  }
}

export async function updateSubOrderStatus(req, res, next) {
  try {
    const { orderId, subOrderId } = req.params;
    const { status, trackingNumber, note } = req.body;

    const updatedOrder = await OrderService.updateSubOrderStatus(orderId, subOrderId, req.user, {
      status,
      trackingNumber,
      note,
    });

    return ApiResponse.success(res, updatedOrder, 'Sub-order status updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function confirmPayment(req, res, next) {
  try {
    const { id } = req.params;
    const { transactionId } = req.body;

    const order = await OrderService.confirmPayment(id, transactionId);
    return ApiResponse.success(res, order, 'Payment confirmed successfully');
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await OrderService.cancelOrder(id, req.user, reason);
    return ApiResponse.success(res, order, 'Order cancelled successfully');
  } catch (error) {
    next(error);
  }
}

export async function getAllOrders(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 15;
    const { status, paymentStatus, search } = req.query;

    const result = await OrderService.getAllOrders({ page, limit, status, paymentStatus, search });
    return ApiResponse.success(res, result.orders, 'All orders retrieved', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}
