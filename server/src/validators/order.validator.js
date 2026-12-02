import { z } from 'zod';

export const shippingAddressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(6, 'Valid phone number is required'),
  street: z.string().min(3, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State or province is required'),
  postalCode: z.string().min(2, 'Postal code is required'),
  country: z.string().min(2, 'Country is required').default('United States'),
  label: z.enum(['Home', 'Work', 'Other']).optional(),
});

export const paymentDetailsSchema = z
  .object({
    cardholderName: z.string().max(100).optional(),
    last4: z.string().max(4).optional(),
    brand: z.string().max(30).optional(),
    upiId: z.string().max(100).optional(),
    bankName: z.string().max(100).optional(),
    walletProvider: z.string().max(50).optional(),
  })
  .optional();

export const checkoutSchema = z.object({
  body: z.object({
    shippingAddress: shippingAddressSchema,
    paymentMethod: z.enum(['card', 'upi', 'netbanking', 'wallet', 'cod', 'stripe']).default('card'),
    paymentDetails: paymentDetailsSchema,
  }),
});

export const updateSubOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['placed', 'confirmed', 'shipped', 'delivered', 'cancelled', 'refunded']),
    trackingNumber: z.string().optional(),
    note: z.string().max(300).optional(),
  }),
});

export const confirmPaymentSchema = z.object({
  body: z.object({
    transactionId: z.string().min(1, 'Transaction ID is required'),
  }),
});

export const cancelOrderSchema = z.object({
  body: z.object({
    reason: z.string().max(500).optional(),
  }),
});
