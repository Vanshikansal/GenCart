import { useCallback, useEffect, useRef } from 'react';
import { trackInteraction } from '../lib/recommendations';

/**
 * Hook to track user interactions on products and general marketplace actions
 */
export function useTrackInteraction() {
  const track = useCallback((eventType, productId = null, metadata = {}) => {
    trackInteraction(eventType, productId, metadata);
  }, []);

  return { track };
}

/**
 * Hook that automatically records a 'view' interaction when a product is mounted
 */
export function useTrackProductView(productId, metadata = {}) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!productId || trackedRef.current) return;
    trackInteraction('view', productId, metadata);
    trackedRef.current = true;
  }, [productId]);
}

export default useTrackInteraction;
