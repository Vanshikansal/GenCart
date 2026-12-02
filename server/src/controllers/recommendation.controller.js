import recommendationService from '../services/recommendation/recommendation.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

export async function trackInteraction(req, res, next) {
  try {
    const { productId, eventType, anonymousId, metadata } = req.body;
    const userId = req.user?._id || null;

    const interaction = await recommendationService.trackInteraction({
      userId,
      anonymousId,
      productId,
      eventType,
      metadata,
    });

    return ApiResponse.success(res, interaction, 'Interaction recorded', 201);
  } catch (error) {
    next(error);
  }
}

export async function getForYou(req, res, next) {
  try {
    const userId = req.user?._id || null;
    const anonymousId = req.query.anonymousId || null;
    const limit = parseInt(req.query.limit, 10) || 12;

    const recommendations = await recommendationService.getRecommendationsForUser(
      userId,
      anonymousId,
      { limit }
    );

    return ApiResponse.success(
      res,
      recommendations,
      'Personalized recommendations fetched'
    );
  } catch (error) {
    next(error);
  }
}

export async function getSimilar(req, res, next) {
  try {
    const { productId } = req.params;
    const limit = parseInt(req.query.limit, 10) || 8;

    const similar = await recommendationService.getSimilarProducts(productId, { limit });
    if (similar === null) {
      throw ApiError.notFound('Product not found');
    }
    return ApiResponse.success(res, similar, 'Similar products fetched');
  } catch (error) {
    next(error);
  }
}

export async function getAlsoBought(req, res, next) {
  try {
    const { productId } = req.params;
    const limit = parseInt(req.query.limit, 10) || 4;

    const alsoBought = await recommendationService.getFrequentlyBoughtTogether(productId, {
      limit,
    });
    if (alsoBought === null) {
      throw ApiError.notFound('Product not found');
    }
    return ApiResponse.success(res, alsoBought, 'Customers also bought fetched');
  } catch (error) {
    next(error);
  }
}

export async function getTrending(req, res, next) {
  try {
    const limit = parseInt(req.query.limit, 10) || 12;
    const trending = await recommendationService.getTrendingProducts({ limit });
    return ApiResponse.success(res, trending, 'Trending products fetched');
  } catch (error) {
    next(error);
  }
}

export async function rebuildModels(req, res, next) {
  try {
    const result = await recommendationService.buildModels();
    return ApiResponse.success(res, result, 'Recommendation models rebuilt successfully');
  } catch (error) {
    next(error);
  }
}
