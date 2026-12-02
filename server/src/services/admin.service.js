import mongoose from 'mongoose';
import User from '../models/User.js';
import VendorProfile from '../models/VendorProfile.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

export class AdminService {
  /**
   * List users with search, role/status filtering, and pagination
   */
  async listUsers({ search, role, status, page = 1, limit = 20, sort = '-createdAt' }) {
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (role) {
      filter.role = role;
    }

    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('-refreshTokens')
        .lean(),
      User.countDocuments(filter),
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Suspend, activate, or update user account status
   */
  async updateUserStatus(userId, status, currentAdminId) {
    if (userId.toString() === currentAdminId?.toString() && status === 'suspended') {
      throw ApiError.badRequest('You cannot suspend your own admin account');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User account not found');
    }

    user.status = status;
    await user.save();

    logger.info(`User ${user.email} status updated to ${status} by admin ${currentAdminId}`);
    return user;
  }

  /**
   * List all vendors with associated user details and lifetime metrics
   */
  async listVendors({ search, status, page = 1, limit = 20 }) {
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { storeName: { $regex: search, $options: 'i' } },
        { storeDescription: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [vendors, total] = await Promise.all([
      VendorProfile.find(filter)
        .populate('user', 'name email status role createdAt')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      VendorProfile.countDocuments(filter),
    ]);

    // Attach product counts and revenue per vendor
    const enrichedVendors = await Promise.all(
      vendors.map(async (v) => {
        if (!v.user?._id) return { ...v, productCount: 0, totalSales: 0 };
        const [pCount, revAgg] = await Promise.all([
          Product.countDocuments({ vendor: v.user._id, status: 'active' }),
          Order.aggregate([
            { $unwind: '$subOrders' },
            {
              $match: {
                'subOrders.vendor': v.user._id,
                'subOrders.status': { $nin: ['cancelled', 'refunded'] },
              },
            },
            { $group: { _id: null, total: { $sum: '$subOrders.subTotal' } } },
          ]),
        ]);

        return {
          ...v,
          productCount: pCount,
          totalSales: revAgg[0]?.total ? Math.round(revAgg[0].total * 100) / 100 : 0,
        };
      })
    );

    return {
      vendors: enrichedVendors,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * List all catalog products with vendor and category details
   */
  async listAllProducts({ search, category, status, page = 1, limit = 20, sort = '-createdAt' }) {
    const filter = {};
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .populate('vendor', 'name email')
        .populate('vendorProfile', 'storeName slug')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return {
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  /**
   * Admin moderate or update product status
   */
  async updateProductStatus(productId, status) {
    const product = await Product.findById(productId);
    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    product.status = status;
    await product.save();

    logger.info(`Product "${product.title}" status updated to ${status} by admin`);
    return product;
  }

  /**
   * List all orders across all vendors
   */
  async listAllOrders({ search, status, startDate, endDate, page = 1, limit = 20, sort = '-createdAt' }) {
    const filter = {};

    if (status) {
      filter.overallStatus = status;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('customer', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }
}

export const adminService = new AdminService();
export default adminService;
