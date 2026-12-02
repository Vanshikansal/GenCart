import VendorProfile from '../models/VendorProfile.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';

export class VendorService {
  static async getAllVendors({ status, search, page = 1, limit = 20 }) {
    const query = {};
    if (status) {
      query.status = status;
    }
    if (search) {
      query.storeName = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [vendors, total] = await Promise.all([
      VendorProfile.find(query)
        .populate('user', 'name email status createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      VendorProfile.countDocuments(query),
    ]);

    return {
      vendors,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit) || 1,
        limit: Number(limit),
      },
    };
  }

  static async getVendorStorefront(slug) {
    const vendor = await VendorProfile.findOne({ slug }).populate('user', 'name email');
    if (!vendor) {
      throw ApiError.notFound('Vendor store not found');
    }

    // Retrieve vendor's active products
    const products = await Product.find({
      vendor: vendor.user._id,
      status: 'active',
    })
      .populate('category', 'name slug icon')
      .sort({ isFeatured: -1, 'ratings.average': -1, createdAt: -1 });

    return {
      vendor,
      products,
      stats: {
        totalProducts: products.length,
      },
    };
  }

  static async getVendorProfileByUserId(userId) {
    let profile = await VendorProfile.findOne({ user: userId });
    if (!profile) {
      // Auto-create initial profile from user record if missing
      const user = await User.findById(userId);
      if (!user) throw ApiError.notFound('User not found');
      profile = await VendorProfile.create({
        user: userId,
        storeName: user.vendorProfile?.storeName || `${user.name}'s Store`,
        description: user.vendorProfile?.storeDescription || '',
        contactEmail: user.email,
        status: user.status === 'active' ? 'approved' : 'pending',
      });
    }
    return profile;
  }

  static async updateVendorProfile(userId, data) {
    const profile = await this.getVendorProfileByUserId(userId);
    Object.assign(profile, data);
    return profile.save();
  }

  static async moderateVendor(vendorId, { status, rejectionReason }, adminId) {
    const vendor = await VendorProfile.findById(vendorId);
    if (!vendor) {
      throw ApiError.notFound('Vendor profile not found');
    }

    vendor.status = status;
    if (rejectionReason) {
      vendor.rejectionReason = rejectionReason;
    }
    await vendor.save();

    // Synchronize User status: approved -> active, rejected/suspended -> suspended/pending
    const userStatus = status === 'approved' ? 'active' : status === 'rejected' ? 'suspended' : 'pending';
    await User.findByIdAndUpdate(vendor.user, {
      status: userStatus,
      'vendorProfile.approvedAt': status === 'approved' ? new Date() : undefined,
      'vendorProfile.approvedBy': status === 'approved' ? adminId : undefined,
    });

    return vendor;
  }
}

export default VendorService;
