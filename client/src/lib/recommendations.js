import api from './api';

const ANON_ID_KEY = 'gencart_anon_session_id';

/**
 * Returns or generates a persistent anonymous identifier for guest tracking
 */
export function getAnonymousId() {
  try {
    let id = localStorage.getItem(ANON_ID_KEY);
    if (!id) {
      id = 'anon_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
      localStorage.setItem(ANON_ID_KEY, id);
    }
    return id;
  } catch (_e) {
    return 'anon_guest_fallback';
  }
}

/**
 * Non-blocking event tracker for recommendation signals
 * Event types: 'view' | 'click' | 'add_to_cart' | 'purchase' | 'wishlist' | 'search'
 */
export async function trackInteraction(eventType, productId = null, metadata = {}) {
  try {
    const anonymousId = getAnonymousId();
    await api.post('/recommendations/track', {
      eventType,
      productId: productId || undefined,
      anonymousId,
      metadata,
    });
  } catch (err) {
    // Non-blocking, do not surface errors to user
    console.debug('[RecommendationTracker] Interaction logging omitted:', err.message);
  }
}

/**
 * Fetches personalized "Recommended For You" products
 */
export async function getRecommendationsForYou(limit = 8) {
  try {
    const anonymousId = getAnonymousId();
    const res = await api.get('/recommendations/for-you', {
      params: { limit, anonymousId },
    });
    return res.data?.data || [];
  } catch (err) {
    console.error('Failed to fetch personalized recommendations:', err);
    return [];
  }
}

/**
 * Fetches similar products based on Content-Based + Item-Item Collaborative Filtering
 */
export async function getSimilarProducts(productId, limit = 6) {
  try {
    const res = await api.get(`/recommendations/similar/${productId}`, {
      params: { limit },
    });
    return res.data?.data || [];
  } catch (err) {
    console.error('Failed to fetch similar products:', err);
    return [];
  }
}

/**
 * Fetches "Customers Also Bought" / co-purchased items
 */
export async function getAlsoBought(productId, limit = 4) {
  try {
    const res = await api.get(`/recommendations/also-bought/${productId}`, {
      params: { limit },
    });
    return res.data?.data || [];
  } catch (err) {
    console.error('Failed to fetch also-bought products:', err);
    return [];
  }
}

/**
 * Fetches trending products across the marketplace
 */
export async function getTrendingProducts(limit = 8) {
  try {
    const res = await api.get('/recommendations/trending', {
      params: { limit },
    });
    return res.data?.data || [];
  } catch (err) {
    console.error('Failed to fetch trending products:', err);
    return [];
  }
}
