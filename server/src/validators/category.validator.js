import { z } from 'zod';

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
    description: z.string().trim().max(300).optional(),
    image: z.string().optional(),
    icon: z.string().optional(),
    displayOrder: z.number().optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Category ID is required'),
  }),
  body: z.object({
    name: z.string().trim().min(2).max(60).optional(),
    description: z.string().trim().max(300).optional(),
    image: z.string().optional(),
    icon: z.string().optional(),
    status: z.enum(['active', 'inactive']).optional(),
    displayOrder: z.number().optional(),
  }),
});

export default { createCategorySchema, updateCategorySchema };
