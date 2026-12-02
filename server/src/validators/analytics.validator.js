import { z } from 'zod';

export const analyticsQuerySchema = z.object({
  query: z.object({
    range: z.enum(['7d', '30d', '90d', '1y', 'all']).optional().default('30d'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    interval: z.enum(['day', 'week', 'month']).optional().default('day'),
  }),
});

export const listUsersQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    role: z.enum(['customer', 'vendor', 'admin']).optional(),
    status: z.enum(['active', 'suspended', 'pending']).optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    sort: z.string().optional().default('-createdAt'),
  }),
});

export const updateUserStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
  body: z.object({
    status: z.enum(['active', 'suspended', 'pending'], {
      required_error: 'Status is required',
    }),
  }),
});

export const listAdminOrdersQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z
      .enum(['placed', 'confirmed', 'shipped', 'delivered', 'cancelled', 'refunded'])
      .optional(),
    vendorId: z.string().optional(),
    customerId: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    sort: z.string().optional().default('-createdAt'),
  }),
});

export const updateProductStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Product ID is required'),
  }),
  body: z.object({
    status: z.enum(['active', 'draft', 'rejected', 'archived', 'pending'], {
      required_error: 'Status is required',
    }),
  }),
});
