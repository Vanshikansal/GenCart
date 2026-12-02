import Product from '../../models/Product.js';
import Category from '../../models/Category.js';
import VendorProfile from '../../models/VendorProfile.js';
import Interaction from '../../models/Interaction.js';
import contentBasedFilter from './ContentBasedFilter.js';
import collaborativeFilter from './CollaborativeFilter.js';
import similarityCache from './SimilarityCache.js';
import logger from '../../utils/logger.js';

export class HybridRanker {
  constructor(alpha = 0.5) {
    // alpha weights Collaborative Filtering (0 = pure content, 1 = pure CF, 0.5 = balanced hybrid)
    this.alpha = alpha;
  }

  /**
   * Fetches trending products based on interaction velocity in the last 14 days
   */
  async getTrending(limit = 12) {
    const cacheKey = `trending_${limit}`;
    const cached = similarityCache.get(cacheKey);
    if (cached) return cached;

    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    // Aggregate weighted interaction velocity
    const velocityStats = await Interaction.aggregate([
      { $match: { createdAt: { $gte: fourteenDaysAgo } } },
      {
        $group: {
          _id: '$product',
          totalScore: { $sum: '$weight' },
          eventCount: { $sum: 1 },
          purchases: {
            $sum: { $cond: [{ $eq: ['$eventType', 'purchase'] }, 1, 0] },
          },
        },
      },
      { $sort: { totalScore: -1 } },
      { $limit: limit * 2 },
    ]);

    const productIds = velocityStats
      .filter((s) => s._id)
      .map((s) => s._id);

    let products = await Product.find({
      _id: { $in: productIds },
      status: 'active',
      stock: { $gt: 0 },
    })
      .populate('category', 'name slug')
      .populate('vendorProfile', 'storeName slug')
      .lean();

    // Preserve descending velocity ranking
    const prodMap = new Map(products.map((p) => [p._id.toString(), p]));
    let ranked = [];

    for (const stat of velocityStats) {
      if (!stat._id) continue;
      const prod = prodMap.get(stat._id.toString());
      if (prod) {
        const reason = stat.purchases > 0
          ? 'Trending Bestseller • High purchase velocity'
          : 'Popular Trending • High customer engagement';
        ranked.push({
          ...prod,
          recommendationReason: reason,
          why: reason,
          matchScore: 0.95,
          trendingScore: stat.velocityScore,
        });
      }
    }

    // Fallback if not enough interactions yet: return highest rated active products
    if (ranked.length < limit) {
      const topRated = await Product.find({
        status: 'active',
        stock: { $gt: 0 },
        _id: { $nin: ranked.map((r) => r._id) },
      })
        .sort({ 'ratings.average': -1, 'ratings.count': -1, createdAt: -1 })
        .limit(limit - ranked.length)
        .populate('category', 'name slug')
        .populate('vendorProfile', 'storeName slug')
        .lean();

      for (const prod of topRated) {
        const reason = `Top Rated in ${prod.category?.name || 'Catalog'}`;
        ranked.push({
          ...prod,
          recommendationReason: reason,
          why: reason,
          matchScore: 0.85,
        });
      }
    }

    ranked = ranked.slice(0, limit);
    similarityCache.set(cacheKey, ranked, 300 * 1000); // 5-minute cache
    return ranked;
  }

  /**
   * Generates personalized hybrid recommendations for a user or session
   */
  async rankForUser(userId, anonymousId, options = {}) {
    const limit = options.limit || 12;
    const userKey = userId?.toString() || anonymousId;

    if (!userKey) {
      return this.getTrending(limit);
    }

    // 1. Fetch user's recent interactions
    const userInteractions = await Interaction.find({
      $or: [
        ...(userId ? [{ user: userId }] : []),
        ...(anonymousId ? [{ anonymousId }] : []),
      ],
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('product', 'title category tags brand')
      .lean();

    // COLD START FALLBACK: No interactions logged yet
    if (userInteractions.length === 0) {
      return this.getTrending(limit);
    }

    // Set of products to exclude (already purchased or recently added to cart)
    const excludeIds = new Set();
    const recentEngagedProducts = [];
    const categoryCounts = new Map();
    const brandCounts = new Map();

    for (const inter of userInteractions) {
      if (!inter.product) continue;
      const pid = (inter.product._id || inter.product).toString();

      if (inter.eventType === 'purchase') {
        excludeIds.add(pid);
      }

      if (inter.product.title) {
        recentEngagedProducts.push(inter.product);
      }

      if (inter.product.category) {
        const catId = inter.product.category.toString();
        categoryCounts.set(catId, (categoryCounts.get(catId) || 0) + inter.weight);
      }

      if (inter.product.brand) {
        const b = inter.product.brand;
        brandCounts.set(b, (brandCounts.get(b) || 0) + inter.weight);
      }
    }

    // Find favorite category and favorite brand
    let topCategory = null;
    let maxCatScore = 0;
    for (const [cat, score] of categoryCounts.entries()) {
      if (score > maxCatScore) {
        maxCatScore = score;
        topCategory = cat;
      }
    }

    let topBrand = null;
    let maxBrandScore = 0;
    for (const [brand, score] of brandCounts.entries()) {
      if (score > maxBrandScore) {
        maxBrandScore = score;
        topBrand = brand;
      }
    }

    // 2. Collaborative Filtering Candidate Scores
    const cfCandidates = collaborativeFilter.scoreItemsForUser(userKey, excludeIds, 40);
    const cfScoreMap = new Map();
    let maxCfScore = 0;

    for (const c of cfCandidates) {
      cfScoreMap.set(c.productId, c.score);
      if (c.score > maxCfScore) maxCfScore = c.score;
    }

    // 3. Content-Based Candidate Scores
    // Build user interest text summary from recent engaged products
    const interestTokens = [];
    for (const p of recentEngagedProducts.slice(0, 5)) {
      if (p.title) interestTokens.push(p.title);
      if (p.tags) interestTokens.push(...p.tags);
      if (p.brand) interestTokens.push(p.brand);
    }

    const cbfCandidates = contentBasedFilter.scoreProductsByText(
      interestTokens.join(' '),
      40
    );
    const cbfScoreMap = new Map();
    let maxCbfScore = 0;

    for (const c of cbfCandidates) {
      if (excludeIds.has(c.productId)) continue;
      cbfScoreMap.set(c.productId, c.score);
      if (c.score > maxCbfScore) maxCbfScore = c.score;
    }

    // Dynamic Alpha: If user has low CF interaction density, lean more on CBF
    let effectiveAlpha = this.alpha;
    if (cfCandidates.length < 3) {
      effectiveAlpha = 0.2; // 80% content-based for sparse users
    } else if (cfCandidates.length > 15) {
      effectiveAlpha = 0.6; // 60% collaborative for rich users
    }

    // 4. Hybrid Fusion of Candidate Scores
    const allCandidateIds = new Set([...cfScoreMap.keys(), ...cbfScoreMap.keys()]);
    const fusedScores = [];

    const mostRecentProduct = recentEngagedProducts[0] || null;

    for (const id of allCandidateIds) {
      const rawCf = cfScoreMap.get(id) || 0;
      const rawCbf = cbfScoreMap.get(id) || 0;

      // Normalize scores to [0, 1]
      const normCf = maxCfScore > 0 ? rawCf / maxCfScore : 0;
      const normCbf = maxCbfScore > 0 ? rawCbf / maxCbfScore : 0;

      const finalScore = effectiveAlpha * normCf + (1 - effectiveAlpha) * normCbf;

      // Generate intuitive user-facing reason
      let reason = 'Recommended based on your preferences';
      if (normCf > 0.6 && mostRecentProduct) {
        reason = `Customers with similar tastes also loved this`;
      } else if (normCbf > 0.6 && mostRecentProduct) {
        reason = `Similar specs to "${mostRecentProduct.title}"`;
      } else if (topBrand && topCategory) {
        reason = `Matches your preference for ${topBrand}`;
      } else if (mostRecentProduct) {
        reason = `Based on your interest in ${mostRecentProduct.title}`;
      }

      fusedScores.push({
        productId: id,
        score: Math.round(finalScore * 1000) / 1000,
        reason,
      });
    }

    fusedScores.sort((a, b) => b.score - a.score);
    const topScored = fusedScores.slice(0, limit * 2);

    // 5. Hydrate from Product collection
    const productDocs = await Product.find({
      _id: { $in: topScored.map((s) => s.productId) },
      status: 'active',
      stock: { $gt: 0 },
    })
      .populate('category', 'name slug')
      .populate('vendorProfile', 'storeName slug')
      .lean();

    const docMap = new Map(productDocs.map((p) => [p._id.toString(), p]));
    let rankedResults = [];

    for (const item of topScored) {
      const doc = docMap.get(item.productId);
      if (doc) {
        rankedResults.push({
          ...doc,
          recommendationReason: item.reason,
          why: item.reason,
          matchScore: item.score,
        });
      }
    }

    // 6. Backfill if recommendations are fewer than requested limit
    if (rankedResults.length < limit) {
      const existingIds = new Set(rankedResults.map((r) => r._id.toString()));
      const trending = await this.getTrending(limit);

      for (const t of trending) {
        const tid = t._id.toString();
        if (!existingIds.has(tid) && !excludeIds.has(tid)) {
          rankedResults.push(t);
          existingIds.add(tid);
        }
        if (rankedResults.length >= limit) break;
      }
    }

    return rankedResults.slice(0, limit);
  }

  /**
   * Blends Content-Based and Collaborative Similarities for a given product
   */
  async getSimilarProducts(productId, limit = 8) {
    const id = productId.toString();
    const targetProduct = await Product.findById(id).lean();
    if (!targetProduct) return null;

    const cbfList = contentBasedFilter.getSimilar(id, limit * 2);
    const cfList = collaborativeFilter.getSimilar(id, limit * 2);

    const cbfMap = new Map(cbfList.map((item) => [item.productId, item.score]));
    const cfMap = new Map(cfList.map((item) => [item.productId, item.score]));

    const candidateIds = new Set([...cbfMap.keys(), ...cfMap.keys()]);
    const candidates = [];

    for (const cid of candidateIds) {
      const cbfScore = cbfMap.get(cid) || 0;
      const cfScore = cfMap.get(cid) || 0;

      // If CF score exists, blend: 0.6 CBF + 0.4 CF (for similar items, item features matter most)
      const blendedScore = cfScore > 0 ? 0.6 * cbfScore + 0.4 * cfScore : cbfScore;

      let reason = `Similar specs & features`;
      if (cfScore > 0.4) {
        reason = `Frequently co-viewed with this item`;
      } else if (cbfScore > 0.5) {
        reason = `Direct match in ${targetProduct.category?.name || 'category'}`;
      }

      candidates.push({
        productId: cid,
        score: Math.round(blendedScore * 1000) / 1000,
        reason,
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    const topIds = candidates.slice(0, limit * 2).map((c) => c.productId);

    const products = await Product.find({
      _id: { $in: topIds },
      status: 'active',
      stock: { $gt: 0 },
    })
      .populate('category', 'name slug')
      .populate('vendorProfile', 'storeName slug')
      .lean();

    const prodMap = new Map(products.map((p) => [p._id.toString(), p]));
    const ranked = [];

    for (const cand of candidates) {
      const prod = prodMap.get(cand.productId);
      if (prod) {
        ranked.push({
          ...prod,
          recommendationReason: cand.reason,
          why: cand.reason,
          matchScore: cand.score,
          similarityScore: cand.score,
        });
      }
      if (ranked.length >= limit) break;
    }

    // Fallback if not enough similar: return same category products
    if (ranked.length < limit && targetProduct.category) {
      const existingIds = new Set([id, ...ranked.map((r) => r._id.toString())]);
      const catFallbacks = await Product.find({
        category: targetProduct.category,
        _id: { $nin: Array.from(existingIds) },
        status: 'active',
        stock: { $gt: 0 },
      })
        .limit(limit - ranked.length)
        .populate('category', 'name slug')
        .populate('vendorProfile', 'storeName slug')
        .lean();

      for (const p of catFallbacks) {
        const reason = `More from ${targetProduct.category.name || 'this category'}`;
        ranked.push({
          ...p,
          recommendationReason: reason,
          why: reason,
          matchScore: 0.7,
          similarityScore: 0.7,
        });
      }
    }

    return ranked.slice(0, limit);
  }

  /**
   * Customers Also Bought / Frequently Bought Together
   */
  async getAlsoBought(productId, limit = 4) {
    const id = productId.toString();
    const targetProduct = await Product.findById(id).lean();
    if (!targetProduct) return null;

    const coPurchased = collaborativeFilter.getAlsoBought(id, limit * 2);

    let candidates = [];
    if (coPurchased.length > 0) {
      const ids = coPurchased.map((c) => c.productId);
      const products = await Product.find({
        _id: { $in: ids },
        status: 'active',
        stock: { $gt: 0 },
      })
        .populate('category', 'name slug')
        .populate('vendorProfile', 'storeName slug')
        .lean();

      const prodMap = new Map(products.map((p) => [p._id.toString(), p]));
      for (const co of coPurchased) {
        const prod = prodMap.get(co.productId);
        if (prod) {
          const reason = `Frequently purchased together (${co.count} orders)`;
          candidates.push({
            ...prod,
            recommendationReason: reason,
            why: reason,
            coPurchaseCount: co.count,
          });
        }
      }
    }

    // If co-purchases are sparse, fall back to high-confidence similar items
    if (candidates.length < limit) {
      const similar = await this.getSimilarProducts(productId, limit);
      const existingIds = new Set(candidates.map((c) => c._id.toString()));

      if (similar) {
        for (const sim of similar) {
          const sid = sim._id.toString();
          if (!existingIds.has(sid) && sid !== id) {
            const reason = 'Popular complementary item';
            candidates.push({
              ...sim,
              recommendationReason: reason,
              why: reason,
            });
            existingIds.add(sid);
          }
          if (candidates.length >= limit) break;
        }
      }
    }

    return candidates.slice(0, limit);
  }
}

export const hybridRanker = new HybridRanker();
export default hybridRanker;
