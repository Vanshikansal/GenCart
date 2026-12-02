import CategoryService from '../services/category.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function getCategories(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && req.user?.role === 'admin';
    const categories = await CategoryService.getAllCategories(includeInactive);
    return ApiResponse.success(res, categories, 'Categories fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getCategory(req, res, next) {
  try {
    const category = await CategoryService.getCategoryBySlug(req.params.slug);
    return ApiResponse.success(res, category, 'Category fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await CategoryService.createCategory(req.body);
    return ApiResponse.created(res, category, 'Category created successfully');
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await CategoryService.updateCategory(req.params.id, req.body);
    return ApiResponse.success(res, category, 'Category updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    await CategoryService.deleteCategory(req.params.id);
    return ApiResponse.success(res, null, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
}

export default {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
