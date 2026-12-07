import { z } from 'npm:zod@3.23.8';
import { constantTimeEqual } from './hub-policy.ts';

export class DirectError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}
export const DIRECT_RESPONSE_MS = 13500;
export const cleanDirect = (v: unknown) => {
  const text = typeof v === 'string' ? v.trim() : '';
  return text.startsWith('{{') ? '' : text;
};
export function directPhone(value: string) {
  const digits = value.replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, '');
  const local = digits.replace(/^(0098|98)/, '0').replace(/^9/, '09');
  return /^09\d{9}$/.test(local) ? local : null;
}
const schema = z.object({
  course_id: z.string().trim().uuid(),
  full_name: z.string().transform(cleanDirect).pipe(z.string().min(1).max(200)),
  phone: z.string().max(100).transform(directPhone).refine(v => v !== null),
  email: z.union([z.string().max(254), z.null()]).optional().transform(v => cleanDirect(v).toLowerCase())
    .refine(v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
  instagram_username: z.string().max(100).optional().transform(cleanDirect),
  direct_contact_id: z.string().transform(cleanDirect).pipe(z.string().min(1).max(200)),
  source: z.literal('instagram_direct'),
  keyword: z.string().trim().max(200).optional().transform(cleanDirect),
}).strict();
export function parseDirect(body: unknown) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new DirectError(422, 'invalid_input');
  return parsed.data;
}
export async function authorizeDirect(header: string | null, secret: string | undefined) {
  if (!secret) throw new DirectError(503, 'not_configured');
  if (!header || header.length > 4096 || !(await constantTimeEqual(header, secret))) {
    throw new DirectError(401, 'unauthorized');
  }
}
export function directCourseIsFree(course: any, campaign: any, discount: any, now = Date.now()) {
  if (!course?.is_active || course.price == null || !Number.isFinite(Number(course.price)) || Number(course.price) < 0) return false;
  if (Number(course.price) === 0) return true;
  if (course.is_sale_enabled && course.sale_price != null && Number(course.sale_price) === 0 &&
    (!course.sale_expires_at || Date.parse(course.sale_expires_at) > now)) return true;
  return Boolean(campaign?.is_enabled && Date.parse(campaign.start_date) <= now && Date.parse(campaign.end_date) >= now &&
    discount?.course_id === course.id && Number(discount.discount_percentage) === 100);
}
export async function getDirectFreeCourse(db: any, courseId: string) {
  const results = await Promise.all([
    db.from('courses').select('id,title,price,is_active,is_sale_enabled,sale_price,sale_expires_at').eq('id', courseId).maybeSingle(),
    db.from('black_friday_settings').select('is_enabled,start_date,end_date').eq('id', 1).maybeSingle(),
    db.from('black_friday_discounts').select('course_id,discount_percentage').eq('course_id', courseId).maybeSingle(),
  ]);
  if (results.some(r => r.error)) throw new DirectError(503, 'course_check_failed');
  const course = results[0].data;
  if (!course) throw new DirectError(404, 'course_not_found');
  if (!directCourseIsFree(course, results[1].data, results[2].data)) throw new DirectError(422, 'course_not_free');
  return course;
}
export const DIRECT_DEFAULT_TEMPLATE = '{name} عزیز، ثبت‌نامت در دورهٔ «{course_title}» انجام شد ✅\nبرای فعال‌سازی پشتیبانی روی این لینک بزن:\n{activation_link}';
export function directResponse(fullName: string, title: string, url: unknown, template?: string | null) {
  if (typeof url !== 'string') throw new DirectError(502, 'activation_unavailable');
  let parsed: URL;
  try { parsed = new URL(url); } catch { throw new DirectError(502, 'activation_unavailable'); }
  if (parsed.protocol !== 'https:' || !['t.me', 'telegram.me'].includes(parsed.hostname)) throw new DirectError(502, 'activation_unavailable');
  return { ok: true, message: (template?.trim() || DIRECT_DEFAULT_TEMPLATE).replaceAll('{name}', fullName).replaceAll('{course_title}', title).replaceAll('{activation_link}', url), activation_url: url };
}