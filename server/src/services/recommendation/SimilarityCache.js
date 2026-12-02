import logger from '../../utils/logger.js';

export class SimilarityCache {
  constructor(defaultTtlSeconds = 3600) {
    this.defaultTtl = defaultTtlSeconds * 1000;
    this.cache = new Map();
    this.lastBuilt = null;
  }

  set(key, value, ttl = this.defaultTtl) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl,
    });
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  has(key) {
    return this.get(key) !== null;
  }

  delete(key) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
    this.lastBuilt = null;
    logger.info('SimilarityCache cleared');
  }

  setLastBuilt(timestamp = new Date()) {
    this.lastBuilt = timestamp;
  }

  getLastBuilt() {
    return this.lastBuilt;
  }
}

export const similarityCache = new SimilarityCache();
export default similarityCache;
