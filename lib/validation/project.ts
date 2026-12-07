import { z } from 'zod';

export const projectSchema = z
  .object({
    title: z.string().trim().min(5).max(140),
    categoryId: z.string().uuid(),
    description: z.string().trim().min(20).max(5000),
    city: z.string().trim().min(2).max(100),
    postalCode: z
      .string()
      .trim()
      .regex(/^\d{5}$/, 'French postal code must be 5 digits'),
    department: z.string().trim().min(2).max(100),
    region: z.string().trim().min(2).max(100),
    budgetMin: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    budgetMax: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    budgetType: z.enum(['fixed', 'estimate', 'hourly']).default('estimate'),
    preferredStartDate: z.string().nullable().optional(),
    urgency: z
      .enum(['urgent', 'within_1_month', 'within_3_months', 'flexible'])
      .default('flexible'),
    status: z.enum(['draft', 'published', 'in_progress', 'closed']).default('draft'),
  })
  .refine(
    (data) => {
      if (
        data.budgetMin !== null &&
        data.budgetMin !== undefined &&
        data.budgetMax !== null &&
        data.budgetMax !== undefined
      ) {
        return data.budgetMax >= data.budgetMin;
      }
      return true;
    },
    {
      message: 'Maximum budget must be greater than or equal to minimum budget',
      path: ['budgetMax'],
    }
  );

export const projectResponseSchema = z.object({
  projectId: z.string().uuid(),
  message: z.string().trim().min(20).max(3000),
  proposedPrice: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
  estimatedDuration: z.string().trim().max(120).nullable().optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ProjectResponseInput = z.infer<typeof projectResponseSchema>;
