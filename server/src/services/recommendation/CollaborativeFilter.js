import Interaction from '../../models/Interaction.js';
import similarityCache from './SimilarityCache.js';
import logger from '../../utils/logger.js';

export class CollaborativeFilter {
  constructor() {
    this.itemSimilarityMatrix = new Map(); // productId -> Array<{ productId, score }>
    this.coPurchaseMatrix = new Map(); // productId -> Array<{ productId, score }>
    this.userInteractionsMap = new Map(); // userId -> Map(productId -> score)
    this.isTrained = false;
  }

  /**
   * Builds the user-item interaction matrix and computes pairwise item cosine similarities
   */
  async fit(interactions = null) {
    // 1. Fetch recent interactions if not provided
    if (!interactions) {
      interactions = await Interaction.find({
        createdAt: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) }, // Last 60 days
      })
        .select('user anonymousId product eventType weight createdAt')
        .lean();
    }

    if (interactions.length === 0) {
      logger.info('CollaborativeFilter: No interaction records found to train.');
      this.isTrained = true;
      return;
    }

    // 2. Build User-Item Affinity Matrix with Recency Decay
    // Recency decay half-life: 14 days (lambda = ln(2) / 14)
    const HALF_LIFE_DAYS = 14;
    const LAMBDA = Math.LN2 / (HALF_LIFE_DAYS * 24 * 60 * 60 * 1000);
    const now = Date.now();

    const userItemScores = new Map(); // key: userIdOrAnon -> Map(productId -> totalScore)
    const itemUserVectors = new Map(); // key: productId -> Map(userIdOrAnon -> score)
    const coPurchaseCounts = new Map(); // key: productId -> Map(otherId -> count)

    // Helper to record co-purchases/co-adds
    const userCartPurchaseItems = new Map();

    for (const inter of interactions) {
      if (!inter.product) continue;
      const userKey = inter.user?.toString() || inter.anonymousId;
      if (!userKey) continue;

      const prodId = inter.product.toString();
      const ageMs = Math.max(0, now - new Date(inter.createdAt).getTime());
      const recencyMultiplier = Math.exp(-LAMBDA * ageMs);
      const score = (inter.weight || 1) * recencyMultiplier;

      // Update User -> Item
      if (!userItemScores.has(userKey)) {
        userItemScores.set(userKey, new Map());
      }
      const userProds = userItemScores.get(userKey);
      userProds.set(prodId, (userProds.get(prodId) || 0) + score);

      // Update Item -> User
      if (!itemUserVectors.has(prodId)) {
        itemUserVectors.set(prodId, new Map());
      }
      const itemUsers = itemUserVectors.get(prodId);
      itemUsers.set(userKey, (itemUsers.get(userKey) || 0) + score);

      // Track purchase/cart co-occurrence
      if (['purchase', 'add_to_cart'].includes(inter.eventType)) {
        if (!userCartPurchaseItems.has(userKey)) {
          userCartPurchaseItems.set(userKey, new Set());
        }
        userCartPurchaseItems.get(userKey).add(prodId);
      }
    }

    this.userInteractionsMap = userItemScores;

    // 3. Compute Item-Item Cosine Similarities across User Interaction Vectors
    const itemIds = Array.from(itemUserVectors.keys());
    const itemNorms = new Map();

    // Precompute L2 norm of each item vector
    for (const [id, userScores] of itemUserVectors.entries()) {
      let sumSq = 0;
      for (const score of userScores.values()) {
        sumSq += score * score;
      }
      itemNorms.set(id, Math.sqrt(sumSq) || 1);
    }

    this.itemSimilarityMatrix = new Map();

    for (let i = 0; i < itemIds.length; i++) {
      const idA = itemIds[i];
      const usersA = itemUserVectors.get(idA);
      const normA = itemNorms.get(idA);
      const similarities = [];

      for (let j = 0; j < itemIds.length; j++) {
        if (i === j) continue;
        const idB = itemIds[j];
        const usersB = itemUserVectors.get(idB);
        const normB = itemNorms.get(idB);

        // Dot product between user vectors
        let dot = 0;
        // Iterate over smaller map for speed
        const [smaller, larger] = usersA.size < usersB.size ? [usersA, usersB] : [usersB, usersA];

        for (const [userKey, scoreA] of smaller.entries()) {
          const scoreB = larger.get(userKey);
          if (scoreB) {
            dot += scoreA * scoreB;
          }
        }

        if (dot > 0) {
          const cosSim = dot / (normA * normB);
          if (cosSim > 0.01) {
            similarities.push({
              productId: idB,
              score: Math.round(cosSim * 1000) / 1000,
            });
          }
        }
      }

      similarities.sort((a, b) => b.score - a.score);
      this.itemSimilarityMatrix.set(idA, similarities.slice(0, 50));
    }

    // 4. Compute Frequently Bought Together Co-Purchase Matrix
    this.coPurchaseMatrix = new Map();

    for (const itemSet of userCartPurchaseItems.values()) {
      const itemsArr = Array.from(itemSet);
      if (itemsArr.length < 2) continue;

      for (let i = 0; i < itemsArr.length; i++) {
        const idA = itemsArr[i];
        if (!coPurchaseCounts.has(idA)) {
          coPurchaseCounts.set(idA, new Map());
        }
        const countsA = coPurchaseCounts.get(idA);

        for (let j = 0; j < itemsArr.length; j++) {
          if (i === j) continue;
          const idB = itemsArr[j];
          countsA.set(idB, (countsA.get(idB) || 0) + 1);
        }
      }
    }

    for (const [idA, targetCounts] of coPurchaseCounts.entries()) {
      const coList = [];
      for (const [idB, count] of targetCounts.entries()) {
        coList.push({ productId: idB, count });
      }
      coList.sort((a, b) => b.count - a.count);
      this.coPurchaseMatrix.set(idA, coList.slice(0, 20));
    }

    this.isTrained = true;
    similarityCache.set('cf_item_similarity', this.itemSimilarityMatrix);
    similarityCache.set('cf_co_purchase', this.coPurchaseMatrix);
    logger.info(
      `CollaborativeFilter trained: ${itemIds.length} items, ${userItemScores.size} users/sessions.`
    );
  }

  /**
   * Returns top collaborative similar items for a product
   */
  getSimilar(productId, limit = 10) {
    const id = productId.toString();
    const cached = similarityCache.get('cf_item_similarity');
    const matrix = cached || this.itemSimilarityMatrix;

    const list = matrix.get(id) || [];
    return list.slice(0, limit);
  }

  /**
   * Returns frequently bought together items
   */
  getAlsoBought(productId, limit = 6) {
    const id = productId.toString();
    const cached = similarityCache.get('cf_co_purchase');
    const matrix = cached || this.coPurchaseMatrix;

    const list = matrix.get(id) || [];
    return list.slice(0, limit);
  }

  /**
   * Scores all items for a user based on item-to-item CF predictions:
   * Score(u, i) = sum_{j in Rated(u)} (sim(i, j) * R(u, j)) / sum (sim(i, j))
   */
  scoreItemsForUser(userKey, excludeProductIds = new Set(), limit = 30) {
    const userRatings = this.userInteractionsMap.get(userKey);
    if (!userRatings || userRatings.size === 0) return [];

    const candidateScores = new Map(); // productId -> { numerator, denominator }
    const cached = similarityCache.get('cf_item_similarity');
    const matrix = cached || this.itemSimilarityMatrix;

    for (const [ratedId, rating] of userRatings.entries()) {
      const neighbors = matrix.get(ratedId) || [];

      for (const neighbor of neighbors) {
        const candidateId = neighbor.productId;
        if (excludeProductIds.has(candidateId) || userRatings.has(candidateId)) continue;

        const sim = neighbor.score;
        if (!candidateScores.has(candidateId)) {
          candidateScores.set(candidateId, { num: 0, den: 0 });
        }
        const stat = candidateScores.get(candidateId);
        stat.num += sim * rating;
        stat.den += sim;
      }
    }

    const predictions = [];
    for (const [candidateId, stat] of candidateScores.entries()) {
      if (stat.den > 0) {
        const predictedScore = stat.num / stat.den;
        predictions.push({
          productId: candidateId,
          score: Math.round(predictedScore * 1000) / 1000,
        });
      }
    }

    predictions.sort((a, b) => b.score - a.score);
    return predictions.slice(0, limit);
  }
}

export const collaborativeFilter = new CollaborativeFilter();
export default collaborativeFilter;
