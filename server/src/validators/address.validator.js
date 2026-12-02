import { z } from 'zod';

export const addressFields = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(6, 'Valid phone number is required'),
  street: z.string().min(3, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State or province is required'),
  postalCode: z.string().min(2, 'Postal code is required'),
  country: z.string().min(2, 'Country is required').default('United States'),
  label: z.enum(['Home', 'Work', 'Other']).default('Home'),
  isDefault: z.boolean().optional(),
});

export const addressSchema = z.object({
  body: addressFields,
});

export const updateAddressSchema = z.object({
  body: addressFields.partial(),
});
