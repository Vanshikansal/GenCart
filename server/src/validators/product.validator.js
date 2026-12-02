import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
    description: z.string().trim().min(10, 'Description must be at least 10 characters'),
    price: z.number({ required_error: 'Price is required' }).min(0, 'Price cannot be negative'),
    discount: z.number().min(0).max(100).optional().default(0),
    images: z
      .array(
        z.object({
          url: z.string().url('Invalid image URL'),
          publicId: z.string().optional(),
          isPrimary: z.boolean().optional(),
        })
      )
      .min(1, 'Please provide at least one product image'),
    category: z.string().min(1, 'Category is required'),
    tags: z.array(z.string()).optional().default([]),
    brand: z.string().trim().min(1, 'Brand is required'),
    attributes: z.record(z.string()).optional().default({}),
    stock: z.number().int().min(0, 'Stock cannot be negative'),
    lowStockThreshold: z.number().int().min(0).optional().default(5),
    status: z.enum(['active', 'draft', 'pending', 'rejected', 'archived']).optional().default('active'),
    isFeatured: z.boolean().optional().default(false),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Product ID is required'),
  }),
  body: z.object({
    title: z.string().trim().min(3).max(200).optional(),
    description: z.string().trim().min(10).optional(),
    price: z.number().min(0).optional(),
    discount: z.number().min(0).max(100).optional(),
    images: z
      .array(
        z.object({
          url: z.string(),
          publicId: z.string().optional(),
          isPrimary: z.boolean().optional(),
        })
      )
      .optional(),
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    brand: z.string().trim().optional(),
    attributes: z.record(z.string()).optional(),
    stock: z.number().int().min(0).optional(),
    lowStockThreshold: z.number().int().min(0).optional(),
    status: z.enum(['active', 'draft', 'pending', 'rejected', 'archived']).optional(),
    isFeatured: z.boolean().optional(),
  }),
});

export const quickStockSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Product ID is required'),
  }),
  body: z.object({
    stock: z.number({ required_error: 'Stock quantity is required' }).int().min(0),
  }),
});

export const bulkStatusSchema = z.object({
  body: z.object({
    productIds: z.array(z.string()).min(1, 'Provide at least one product ID'),
    status: z.enum(['active', 'draft', 'archived']),
  }),
});

export default {
  createProductSchema,
  updateProductSchema,
  quickStockSchema,
  bulkStatusSchema,
};
