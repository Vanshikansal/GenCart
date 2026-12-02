import ReviewService from '../services/review.service.js';
import ApiResponse from '../utils/ApiResponse.js';

export async function createReview(req, res, next) {
  try {
    const review = await ReviewService.createReview(req.user._id, req.body);
    return ApiResponse.success(res, review, 'Review submitted successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getProductReviews(req, res, next) {
  try {
    const { productId } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const sort = req.query.sort || '-createdAt';

    const result = await ReviewService.getProductReviews(productId, { page, limit, sort });
    return ApiResponse.success(res, result.reviews, 'Reviews fetched successfully', 200, result.pagination);
  } catch (error) {
    next(error);
  }
}

export async function checkEligibility(req, res, next) {
  try {
    const { productId } = req.params;
    const eligibility = await ReviewService.checkEligibility(req.user?._id, productId);
    return ApiResponse.success(res, eligibility, 'Review eligibility evaluated');
  } catch (error) {
    next(error);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const result = await ReviewService.deleteReview(id, req.user);
    return ApiResponse.success(res, result, 'Review deleted');
  } catch (error) {
    next(error);
  }
}
