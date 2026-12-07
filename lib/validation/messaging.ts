import { z } from 'zod';

export const messageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().trim().min(1).max(5000),
});

export const reportSchema = z.object({
  reportedUserId: z.string().uuid().nullable().optional(),
  reportedProjectId: z.string().uuid().nullable().optional(),
  reportedListingId: z.string().uuid().nullable().optional(),
  reason: z.enum([
    'spam',
    'fraud',
    'inappropriate',
    'misrepresentation',
    'harassment',
    'other',
  ]),
  description: z.string().trim().min(10).max(2000),
});

export const reviewSchema = z.object({
  projectId: z.string().uuid(),
  professionalId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(2000),
});
