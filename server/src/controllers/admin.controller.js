import adminService from '../services/admin.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function listUsers(req, res, next) {
  try {
    const result = await adminService.listUsers(req.query);
    return ApiResponse.success(res, result.users, 'Users fetched successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user = await adminService.updateUserStatus(id, status, req.user._id);
    return ApiResponse.success(res, user, `User status updated to ${status}`);
  } catch (error) {
    next(error);
  }
}

export async function listVendors(req, res, next) {
  try {
    const result = await adminService.listVendors(req.query);
    return ApiResponse.success(res, result.vendors, 'Vendors fetched successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function listAllProducts(req, res, next) {
  try {
    const result = await adminService.listAllProducts(req.query);
    return ApiResponse.success(res, result.products, 'Products fetched successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function updateProductStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const product = await adminService.updateProductStatus(id, status);
    return ApiResponse.success(res, product, `Product status updated to ${status}`);
  } catch (error) {
    next(error);
  }
}

export async function listAllOrders(req, res, next) {
  try {
    const result = await adminService.listAllOrders(req.query);
    return ApiResponse.success(res, result.orders, 'Orders fetched successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}
