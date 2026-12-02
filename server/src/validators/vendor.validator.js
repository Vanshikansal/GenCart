import { z } from 'zod';

export const updateVendorProfileSchema = z.object({
  body: z.object({
    storeName: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(1000).optional(),
    logo: z.string().optional(),
    banner: z.string().optional(),
    contactEmail: z.string().email().optional(),
    phone: z.string().optional(),
  }),
});

export const moderateVendorSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Vendor ID is required'),
  }),
  body: z.object({
    status: z.enum(['approved', 'rejected', 'suspended'], {
      required_error: 'Status is required (approved, rejected, suspended)',
    }),
    rejectionReason: z.string().optional(),
  }),
});

export default { updateVendorProfileSchema, moderateVendorSchema };
