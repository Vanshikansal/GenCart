import Product from '../../models/Product.js';
import similarityCache from './SimilarityCache.js';
import logger from '../../utils/logger.js';

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from',
  'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself',
  'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most',
  'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 's', 'same', 'she', 'should', 'so', 'some', 'such',
  't', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these',
  'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we',
  'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'you', 'your'
]);

export class ContentBasedFilter {
  constructor() {
    this.idfMap = new Map();
    this.productVectors = new Map(); // productId -> { [term]: tfIdfWeight }
    this.similarityMatrix = new Map(); // productId -> Array<{ productId, score }>
    this.isTrained = false;
  }

  /**
   * Tokenizes and cleans text, generating unigrams and informative bigrams
   */
  tokenize(text) {
    if (!text || typeof text !== 'string') return [];

    const cleaned = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const rawWords = cleaned.split(' ').filter((w) => w.length > 1 && !STOP_WORDS.has(w));
    const tokens = [...rawWords];

    // Add informative bigrams (e.g. "noise-cancelling", "raspberry-pi")
    for (let i = 0; i < rawWords.length - 1; i++) {
      tokens.push(`${rawWords[i]}_${rawWords[i + 1]}`);
    }

    return tokens;
  }

  /**
   * Builds weighted document string for a product
   */
  buildDocument(product) {
    const parts = [];

    // Title given highest weight (repeat 3x for term frequency emphasis)
    if (product.title) {
      parts.push(product.title, product.title, product.title);
    }

    // Brand and Category (repeat 2x)
    if (product.brand) {
      parts.push(product.brand, product.brand);
    }
    if (product.category?.name) {
      parts.push(product.category.name, product.category.name);
    }

    // Tags (repeat 3x)
    if (Array.isArray(product.tags)) {
      parts.push(...product.tags, ...product.tags, ...product.tags);
    }

    // Key technical attributes
    if (product.attributes && typeof product.attributes === 'object') {
      const attrValues = Object.entries(product.attributes)
        .map(([k, v]) => `${k} ${v}`)
        .join(' ');
      parts.push(attrValues);
    }

    // Description
    if (product.description) {
      parts.push(product.description);
    }

    return parts.join(' ');
  }

  /**
   * Fits TF-IDF and builds product vectors
   */
  async fit(products) {
    const N = products.length;
    if (N === 0) return;

    const docFreq = new Map();
    const tokenizedDocs = new Map();

    // 1. Calculate document frequencies (DF)
    for (const product of products) {
      const doc = this.buildDocument(product);
      const tokens = this.tokenize(doc);
      tokenizedDocs.set(product._id.toString(), tokens);

      const uniqueTokens = new Set(tokens);
      for (const token of uniqueTokens) {
        docFreq.set(token, (docFreq.get(token) || 0) + 1);
      }
    }

    // 2. Calculate Inverse Document Frequency (IDF)
    this.idfMap = new Map();
    for (const [token, df] of docFreq.entries()) {
      // Smooth IDF
      const idf = Math.log((N + 1) / (df + 1)) + 1;
      this.idfMap.set(token, idf);
    }

    // 3. Compute normalized TF-IDF vector for each product
    this.productVectors = new Map();
    for (const product of products) {
      const id = product._id.toString();
      const tokens = tokenizedDocs.get(id) || [];
      const termCounts = new Map();

      for (const token of tokens) {
        termCounts.set(token, (termCounts.get(token) || 0) + 1);
      }

      const vector = {};
      let sumSquares = 0;

      for (const [term, count] of termCounts.entries()) {
        const tf = count / tokens.length;
        const idf = this.idfMap.get(term) || 1;
        const tfIdf = tf * idf;
        vector[term] = tfIdf;
        sumSquares += tfIdf * tfIdf;
      }

      // L2 normalization for instant cosine similarity via dot product
      const norm = Math.sqrt(sumSquares) || 1;
      for (const term in vector) {
        vector[term] = vector[term] / norm;
      }

      this.productVectors.set(id, vector);
    }

    // 4. Precompute top-K pairwise cosine similarities
    this.similarityMatrix = new Map();
    const productIds = Array.from(this.productVectors.keys());

    for (let i = 0; i < productIds.length; i++) {
      const idA = productIds[i];
      const vecA = this.productVectors.get(idA);
      const similarities = [];

      for (let j = 0; j < productIds.length; j++) {
        if (i === j) continue;
        const idB = productIds[j];
        const vecB = this.productVectors.get(idB);

        // Dot product of L2 normalized vectors
        let dotProduct = 0;
        for (const term in vecA) {
          if (vecB[term]) {
            dotProduct += vecA[term] * vecB[term];
          }
        }

        if (dotProduct > 0.05) {
          similarities.push({
            productId: idB,
            score: Math.round(dotProduct * 1000) / 1000,
          });
        }
      }

      // Sort descending by similarity
      similarities.sort((a, b) => b.score - a.score);
      this.similarityMatrix.set(idA, similarities.slice(0, 50));
    }

    this.isTrained = true;
    similarityCache.set('cbf_similarity_matrix', this.similarityMatrix);
    logger.info(`ContentBasedFilter trained on ${N} products. Matrix size: ${this.similarityMatrix.size}`);
  }

  /**
   * Returns top-N products content-similar to a given product
   */
  getSimilar(productId, limit = 10) {
    const id = productId.toString();
    const cached = similarityCache.get('cbf_similarity_matrix');
    const matrix = cached || this.similarityMatrix;

    const list = matrix.get(id) || [];
    return list.slice(0, limit);
  }

  /**
   * Vectorizes arbitrary user query / profile text and scores all products
   */
  scoreProductsByText(text, limit = 20) {
    const tokens = this.tokenize(text);
    if (tokens.length === 0) return [];

    const termCounts = new Map();
    for (const token of tokens) {
      termCounts.set(token, (termCounts.get(token) || 0) + 1);
    }

    const queryVec = {};
    let sumSquares = 0;

    for (const [term, count] of termCounts.entries()) {
      const idf = this.idfMap.get(term) || 0;
      if (idf > 0) {
        const tfIdf = (count / tokens.length) * idf;
        queryVec[term] = tfIdf;
        sumSquares += tfIdf * tfIdf;
      }
    }

    const norm = Math.sqrt(sumSquares) || 1;
    for (const term in queryVec) {
      queryVec[term] = queryVec[term] / norm;
    }

    const scores = [];
    for (const [id, prodVec] of this.productVectors.entries()) {
      let dot = 0;
      for (const term in queryVec) {
        if (prodVec[term]) {
          dot += queryVec[term] * prodVec[term];
        }
      }
      if (dot > 0.05) {
        scores.push({ productId: id, score: Math.round(dot * 1000) / 1000 });
      }
    }

    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, limit);
  }
}

export const contentBasedFilter = new ContentBasedFilter();
export default contentBasedFilter;
