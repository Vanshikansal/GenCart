/**
 * Abstract Recommendation Engine Interface
 * Defines standard contract allowing zero-friction swapping between in-process JS engine
 * and external Python ML / Microservice pipelines.
 */
export class RecommendationEngine {
  async getRecommendationsForUser(userId, anonymousId, options = {}) {
    throw new Error('Method getRecommendationsForUser must be implemented by subclass');
  }

  async getSimilarProducts(productId, options = {}) {
    throw new Error('Method getSimilarProducts must be implemented by subclass');
  }

  async getFrequentlyBoughtTogether(productId, options = {}) {
    throw new Error('Method getFrequentlyBoughtTogether must be implemented by subclass');
  }

  async getTrendingProducts(options = {}) {
    throw new Error('Method getTrendingProducts must be implemented by subclass');
  }

  async buildModels() {
    throw new Error('Method buildModels must be implemented by subclass');
  }
}

export default RecommendationEngine;
