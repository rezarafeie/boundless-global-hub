import { z } from 'npm:zod@3';
const svc = z.object({
  title: z.string().trim().min(1).max(200), url: z.string().trim().regex(/^https?:\/\//).max(500),
  description: z.string().trim().max(1000).nullable().optional(),
  discount_percentage: z.number().int().min(1).max(100),
  discount_code: z.string().trim().max(100).nullable().optional(),
  sort_order: z.number().int().optional(), is_active: z.boolean().optional(),
  campaign: z.enum(['blackfriday', 'yalda']).optional(),
  original_price: z.number().finite().min(0).max(1e12).nullable().optional(),
});
export const body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }),
  z.object({ action: z.literal('create'), data: svc }),
  z.object({ action: z.literal('update'), id: z.string().uuid(), data: svc.partial() }),
  z.object({ action: z.literal('delete'), id: z.string().uuid() }),
  z.object({ action: z.literal('course_create'), course_id: z.string().uuid(), discount_percentage: z.number().finite().gt(0).max(100) }),
  z.object({ action: z.literal('course_delete'), id: z.string().uuid() }),
  z.object({ action: z.literal('course_update'), id: z.string().uuid(), data: z.object({
    card_title: z.string().trim().max(200).nullable(),
    card_description: z.string().trim().max(1000).nullable(),
    card_code: z.string().trim().max(100).nullable(),
    discount_percentage: z.number().finite().gt(0).max(100),
  }) }),
]);

