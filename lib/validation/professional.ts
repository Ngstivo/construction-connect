import { z } from 'zod';

export const professionalProfileSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  businessDescription: z.string().trim().min(20).max(4000),
  businessType: z.enum([
    'artisan',
    'auto_entrepreneur',
    'sarl',
    'sas',
    'eurl',
    'other',
  ]),
  siret: z
    .string()
    .trim()
    .regex(/^\d{14}$/, 'SIRET must be 14 digits')
    .or(z.literal(''))
    .nullable()
    .optional(),
  siren: z
    .string()
    .trim()
    .regex(/^\d{9}$/, 'SIREN must be 9 digits')
    .or(z.literal(''))
    .nullable()
    .optional(),
  businessAddress: z.string().trim().max(240).nullable().optional(),
  city: z.string().trim().min(2).max(100),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'French postal code must be 5 digits'),
  department: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).nullable().optional(),
  website: z.string().trim().url().or(z.literal('')).nullable().optional(),
  yearsOfExperience: z.coerce.number().int().min(0).max(80).nullable().optional(),
  availabilityStatus: z.enum(['available', 'limited', 'unavailable']).default('available'),
  categoryIds: z.array(z.string().uuid()).min(1, 'Select at least one trade category'),
});

export const serviceAreaSchema = z.object({
  city: z.string().trim().min(2).max(100),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'French postal code must be 5 digits')
    .or(z.literal(''))
    .nullable()
    .optional(),
  department: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(100),
  coverageRadiusKm: z.coerce.number().int().min(5).max(500).default(30),
});

export const serviceListingSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(2000),
  startingPrice: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
  priceType: z.enum(['fixed', 'hourly', 'daily', 'quote']).default('quote'),
  isPublished: z.boolean().default(true),
});
