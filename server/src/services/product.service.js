import Product from '../models/Product.js';
import Category from '../models/Category.js';
import VendorProfile from '../models/VendorProfile.js';
import ApiError from '../utils/ApiError.js';

export class ProductService {
  static async getProducts({
    search,
    category,
    minPrice,
    maxPrice,
    brand,
    minRating,
    vendor,
    inStock,
    status = 'active',
    sort = 'newest',
    page = 1,
    limit = 20,
  }) {
    const query = {};

    // Filter by status (public view defaults to 'active')
    if (status) {
      query.status = status;
    }

    // Full text search or title regex
    if (search) {
      query.$text = { $search: search };
    }

    // Category filter: support category ObjectId or category slug
    if (category) {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const cat = await Category.findOne({ slug: category });
        if (cat) {
          query.category = cat._id;
        }
      }
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.finalPrice = {};
      if (minPrice !== undefined) query.finalPrice.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.finalPrice.$lte = Number(maxPrice);
    }

    // Brand filter (supports comma-separated string or array)
    if (brand) {
      const brands = Array.isArray(brand) ? brand : brand.split(',').map((b) => b.trim());
      query.brand = { $in: brands };
    }

    // Minimum rating filter
    if (minRating !== undefined && Number(minRating) > 0) {
      query['ratings.average'] = { $gte: Number(minRating) };
    }

    // Vendor filter
    if (vendor) {
      query.vendor = vendor;
    }

    // In Stock filter
    if (inStock === 'true' || inStock === true) {
      query.stock = { $gt: 0 };
    }

    // Sort strategy
    let sortOptions = { isFeatured: -1, createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortOptions = { finalPrice: 1 };
        break;
      case 'price_desc':
        sortOptions = { finalPrice: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'popular':
        sortOptions = { 'ratings.count': -1, 'ratings.average': -1 };
        break;
      case 'rating':
        sortOptions = { 'ratings.average': -1, 'ratings.count': -1 };
        break;
      default:
        sortOptions = { isFeatured: -1, createdAt: -1 };
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug icon')
        .populate('vendorProfile', 'storeName slug logo rating')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query),
    ]);

    return {
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
        hasNext: pageNum * limitNum < total,
        hasPrev: pageNum > 1,
      },
    };
  }

  static async getProductBySlugOrId(identifier) {
    const isObjectId = identifier.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { _id: identifier } : { slug: identifier };

    const product = await Product.findOne(query)
      .populate('category', 'name slug icon')
      .populate('vendor', 'name email')
      .populate('vendorProfile', 'storeName slug logo description rating');

    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    return product;
  }

  static async getAvailableBrands() {
    return Product.distinct('brand', { status: 'active' });
  }

  static async getVendorProducts(vendorUserId, { page = 1, limit = 20, status, search, lowStockOnly }) {
    const query = { vendor: vendorUserId };

    if (status) {
      query.status = status;
    }
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (lowStockOnly === 'true' || lowStockOnly === true) {
      query.$expr = { $lte: ['$stock', '$lowStockThreshold'] };
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, lowStockCount, outOfStockCount] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query),
      Product.countDocuments({
        vendor: vendorUserId,
        $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      }),
      Product.countDocuments({
        vendor: vendorUserId,
        stock: 0,
      }),
    ]);

    return {
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
      },
      inventoryMetrics: {
        totalProducts: total,
        lowStockCount,
        outOfStockCount,
      },
    };
  }

  static async createProduct(vendorUserId, data) {
    let profile = await VendorProfile.findOne({ user: vendorUserId });
    if (!profile) {
      profile = await VendorProfile.create({
        user: vendorUserId,
        storeName: 'Vendor Store',
      });
    }

    const product = new Product({
      ...data,
      vendor: vendorUserId,
      vendorProfile: profile._id,
    });

    return product.save();
  }

  static async updateProduct(productId, data, user) {
    const product = await Product.findById(productId);
    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    // Ownership check
    if (user.role !== 'admin' && product.vendor.toString() !== user._id.toString()) {
      throw ApiError.forbidden('You do not have permission to modify this product');
    }

    Object.assign(product, data);
    return product.save();
  }

  static async deleteProduct(productId, user) {
    const product = await Product.findById(productId);
    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    // Ownership check
    if (user.role !== 'admin' && product.vendor.toString() !== user._id.toString()) {
      throw ApiError.forbidden('You do not have permission to delete this product');
    }

    await Product.findByIdAndDelete(productId);
    return true;
  }

  static async quickStockUpdate(productId, stock, user) {
    const product = await Product.findById(productId);
    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    if (user.role !== 'admin' && product.vendor.toString() !== user._id.toString()) {
      throw ApiError.forbidden('You do not have permission to update this product stock');
    }

    product.stock = stock;
    return product.save();
  }

  static async bulkUpdateStatus(productIds, status, user) {
    const filter = { _id: { $in: productIds } };
    if (user.role !== 'admin') {
      filter.vendor = user._id;
    }

    const result = await Product.updateMany(filter, { $set: { status } });
    return result;
  }

  static async getVendorInventoryAlerts(vendorUserId) {
    return Product.find({
      vendor: vendorUserId,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    })
      .populate('category', 'name slug')
      .sort({ stock: 1 });
  }
}

export default ProductService;
