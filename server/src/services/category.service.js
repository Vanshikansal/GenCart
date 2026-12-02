import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';

export class CategoryService {
  static async getAllCategories(includeInactive = false) {
    const filter = includeInactive ? {} : { status: 'active' };
    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });

    // Aggregate product counts per category
    const productCounts = await Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    productCounts.forEach((pc) => {
      countMap[pc._id.toString()] = pc.count;
    });

    return categories.map((cat) => ({
      ...cat.toObject(),
      productCount: countMap[cat._id.toString()] || 0,
    }));
  }

  static async getCategoryBySlug(slug) {
    const category = await Category.findOne({ slug });
    if (!category) {
      throw ApiError.notFound('Category not found');
    }
    return category;
  }

  static async createCategory(data) {
    const existing = await Category.findOne({ name: data.name });
    if (existing) {
      throw ApiError.conflict('Category with this name already exists');
    }
    return Category.create(data);
  }

  static async updateCategory(id, data) {
    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }
    if (data.name && data.name !== category.name) {
      const existing = await Category.findOne({ name: data.name, _id: { $ne: id } });
      if (existing) {
        throw ApiError.conflict('Another category with this name already exists');
      }
    }

    Object.assign(category, data);
    return category.save();
  }

  static async deleteCategory(id) {
    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    // Guard: Prevent deletion if products exist in category
    const productCount = await Product.countDocuments({ category: id });
    if (productCount > 0) {
      throw ApiError.badRequest(
        `Cannot delete category "${category.name}". It contains ${productCount} active products. Reassign them first.`
      );
    }

    await Category.findByIdAndDelete(id);
    return true;
  }
}

export default CategoryService;
