import RecommendationEngine from './RecommendationEngine.js';
import contentBasedFilter from './ContentBasedFilter.js';
import collaborativeFilter from './CollaborativeFilter.js';
import hybridRanker from './HybridRanker.js';
import similarityCache from './SimilarityCache.js';
import Interaction, { EVENT_WEIGHTS } from '../../models/Interaction.js';
import Product from '../../models/Product.js';
import logger from '../../utils/logger.js';

export class RecommendationService extends RecommendationEngine {
  constructor() {
    super();
    this.isInitialized = false;
  }

  /**
   * Initializes or rebuilds both content and collaborative models
   */
  async buildModels() {
    try {
      logger.info('RecommendationService: Training recommendation models...');
      const startTime = Date.now();

      // 1. Train Content-Based Filter on all active catalog products
      const activeProducts = await Product.find({ status: 'active' })
        .populate('category', 'name slug')
        .lean();

      await contentBasedFilter.fit(activeProducts);

      // 2. Train Item-Based Collaborative Filter on interaction logs
      await collaborativeFilter.fit();

      similarityCache.setLastBuilt(new Date());
      this.isInitialized = true;

      const durationMs = Date.now() - startTime;
      logger.info(
        `RecommendationService: Models trained successfully in ${durationMs}ms.`
      );
      return { success: true, durationMs, productsCount: activeProducts.length };
    } catch (error) {
      logger.error('RecommendationService buildModels error:', error.message);
      throw error;
    }
  }

  /**
   * Logs a user interaction event with automatic weight scoring
   */
  async trackInteraction({ userId, anonymousId, productId, eventType, metadata = {} }) {
    if (!eventType) return null;

    const weight = EVENT_WEIGHTS[eventType] || 1;

    try {
      const interaction = await Interaction.create({
        user: userId || null,
        anonymousId: anonymousId || null,
        product: productId || null,
        eventType,
        weight,
        metadata,
      });

      // Clear user-specific trending/cache if needed
      if (anonymousId) {
        similarityCache.delete(`for_you_anon_${anonymousId}`);
      }
      if (userId) {
        similarityCache.delete(`for_you_user_${userId}`);
      }

      return interaction;
    } catch (err) {
      logger.warn(`Could not log interaction event: ${err.message}`);
      return null;
    }
  }

  /**
   * GET /recommendations/for-you
   */
  async getRecommendationsForUser(userId, anonymousId, options = {}) {
    if (!this.isInitialized && !contentBasedFilter.isTrained) {
      await this.buildModels();
    }
    return hybridRanker.rankForUser(userId, anonymousId, options);
  }

  /**
   * GET /recommendations/similar/:productId
   */
  async getSimilarProducts(productId, options = {}) {
    if (!this.isInitialized && !contentBasedFilter.isTrained) {
      await this.buildModels();
    }
    const limit = options.limit || 8;
    return hybridRanker.getSimilarProducts(productId, limit);
  }

  /**
   * GET /recommendations/also-bought/:productId
   */
  async getFrequentlyBoughtTogether(productId, options = {}) {
    if (!this.isInitialized && !collaborativeFilter.isTrained) {
      await this.buildModels();
    }
    const limit = options.limit || 4;
    return hybridRanker.getAlsoBought(productId, limit);
  }

  /**
   * GET /recommendations/trending
   */
  async getTrendingProducts(options = {}) {
    const limit = options.limit || 12;
    return hybridRanker.getTrending(limit);
  }
}

export const recommendationService = new RecommendationService();
export default recommendationService;
