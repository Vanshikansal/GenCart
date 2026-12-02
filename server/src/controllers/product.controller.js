import ProductService from '../services/product.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function getProducts(req, res, next) {
  try {
    const result = await ProductService.getProducts(req.query);
    return ApiResponse.success(res, result.products, 'Products retrieved successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await ProductService.getProductBySlugOrId(req.params.identifier);
    return ApiResponse.success(res, product, 'Product details retrieved successfully');
  } catch (error) {
    next(error);
  }
}

export async function getBrands(req, res, next) {
  try {
    const brands = await ProductService.getAvailableBrands();
    return ApiResponse.success(res, brands, 'Available brands fetched');
  } catch (error) {
    next(error);
  }
}

export async function getVendorProducts(req, res, next) {
  try {
    const result = await ProductService.getVendorProducts(req.user._id, req.query);
    return ApiResponse.success(
      res,
      {
        products: result.products,
        metrics: result.inventoryMetrics,
      },
      'Vendor inventory retrieved',
      200,
      result.pagination
    );
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await ProductService.createProduct(req.user._id, req.body);
    return ApiResponse.created(res, product, 'Product created successfully');
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await ProductService.updateProduct(req.params.id, req.body, req.user);
    return ApiResponse.success(res, product, 'Product updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    await ProductService.deleteProduct(req.params.id, req.user);
    return ApiResponse.success(res, null, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function quickStockUpdate(req, res, next) {
  try {
    const product = await ProductService.quickStockUpdate(
      req.params.id,
      req.body.stock,
      req.user
    );
    return ApiResponse.success(res, product, `Stock updated to ${product.stock}`);
  } catch (error) {
    next(error);
  }
}

export async function bulkStatusUpdate(req, res, next) {
  try {
    const { productIds, status } = req.body;
    const result = await ProductService.bulkUpdateStatus(productIds, status, req.user);
    return ApiResponse.success(
      res,
      { modifiedCount: result.modifiedCount },
      `Updated ${result.modifiedCount} products to status: ${status}`
    );
  } catch (error) {
    next(error);
  }
}

export async function getInventoryAlerts(req, res, next) {
  try {
    const alerts = await ProductService.getVendorInventoryAlerts(req.user._id);
    return ApiResponse.success(res, alerts, 'Low stock alerts fetched');
  } catch (error) {
    next(error);
  }
}

export default {
  getProducts,
  getProduct,
  getBrands,
  getVendorProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  quickStockUpdate,
  bulkStatusUpdate,
  getInventoryAlerts,
};
