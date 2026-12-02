import { z } from 'zod';

export const trackInteractionSchema = z.object({
  body: z.object({
    productId: z.string().optional(),
    eventType: z.enum(['view', 'click', 'add_to_cart', 'purchase', 'wishlist', 'search']),
    anonymousId: z.string().optional(),
    metadata: z.record(z.any()).optional().default({}),
  }),
});
