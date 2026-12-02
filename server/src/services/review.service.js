import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';

export class ReviewService {
  /**
   * Check if a customer is eligible to write a review for a specific product
   */
  static async checkEligibility(userId, productId) {
    if (!userId) {
      return {
        canReview: false,
        reason: 'Sign in to check review eligibility',
      };
    }

    const existingReview = await Review.findOne({ product: productId, customer: userId });
    if (existingReview) {
      return {
        canReview: false,
        alreadyReviewed: true,
        reason: 'You have already submitted a review for this product',
      };
    }

    const verifiedOrder = await Order.findOne({
      customer: userId,
      'items.product': productId,
      paymentStatus: 'paid',
    }).sort({ createdAt: -1 });

    if (!verifiedOrder) {
      return {
        canReview: false,
        notPurchased: true,
        reason: 'Only verified purchasers who have completed an order can review this product',
      };
    }

    return {
      canReview: true,
      orderId: verifiedOrder._id,
    };
  }

  /**
   * Create a verified review and recalculate product ratings automatically
   */
  static async createReview(userId, { productId, rating, title, comment }) {
    const product = await Product.findById(productId);
    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    // Strict verified purchase verification
    const verifiedOrder = await Order.findOne({
      customer: userId,
      'items.product': productId,
      paymentStatus: 'paid',
    }).sort({ createdAt: -1 });

    if (!verifiedOrder) {
      throw ApiError.badRequest(
        'Verified Purchase Required: You must purchase and pay for this product before submitting a review.'
      );
    }

    const existingReview = await Review.findOne({ product: productId, customer: userId });
    if (existingReview) {
      throw ApiError.badRequest('You have already submitted a review for this product.');
    }

    const review = await Review.create({
      product: productId,
      customer: userId,
      order: verifiedOrder._id,
      rating,
      title,
      comment,
      isVerifiedPurchase: true,
    });

    const populatedReview = await Review.findById(review._id).populate('customer', 'name');
    return populatedReview;
  }

  /**
   * Get paginated reviews for a product
   */
  static async getProductReviews(productId, { page = 1, limit = 10, sort = '-createdAt' }) {
    const filter = { product: productId };
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('customer', 'name'),
      Review.countDocuments(filter),
    ]);

    return {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Delete a review (by customer author or admin)
   */
  static async deleteReview(reviewId, user) {
    const review = await Review.findById(reviewId);
    if (!review) {
      throw ApiError.notFound('Review not found');
    }

    if (user.role !== 'admin' && review.customer.toString() !== user._id.toString()) {
      throw ApiError.forbidden('You can only delete your own reviews');
    }

    await Review.findByIdAndDelete(reviewId);
    return { success: true, message: 'Review deleted successfully' };
  }
}

export default ReviewService;
