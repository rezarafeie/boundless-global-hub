import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { body } from './schema.ts';
const id = '00000000-0000-4000-8000-000000000001';
Deno.test('service price may be omitted or zero, but not negative or nonfinite', () => {
  const data = { title: 'خدمات', url: 'https://example.com', discount_percentage: 50 };
  for (const original_price of [null, 0, 1000000]) assertEquals(body.safeParse({ action: 'create', data: { ...data, original_price } }).success, true);
  for (const original_price of [-1, NaN, Infinity, 1e13]) assertEquals(body.safeParse({ action: 'create', data: { ...data, original_price } }).success, false);
});
Deno.test('campaign course accepts decimal discount and rejects invalid discounts', () => {
  const data = { card_title: 'عنوان کمپین', card_description: null, card_code: null, discount_percentage: 53.750001 };
  assertEquals(body.safeParse({ action: 'course_update', id, data }).success, true);
  for (const discount_percentage of [0, -1, 101, Infinity]) assertEquals(body.safeParse({ action: 'course_update', id, data: { ...data, discount_percentage } }).success, false);
});
Deno.test('course edit cannot write the original course price or title', () => {
  const parsed = body.parse({ action: 'course_update', id, data: { card_title: null, card_description: null, card_code: null, discount_percentage: 50, price: 1, title: 'changed' } });
  if (parsed.action !== 'course_update') throw new Error('Unexpected action');
  assertEquals('price' in parsed.data, false);
  assertEquals('title' in parsed.data, false);
});
Deno.test('course add and remove require valid identifiers and bounded discounts', () => {
  assertEquals(body.safeParse({ action: 'course_create', course_id: id, discount_percentage: 50 }).success, true);
  assertEquals(body.safeParse({ action: 'course_delete', id }).success, true);
  assertEquals(body.safeParse({ action: 'course_create', course_id: id, discount_percentage: 101 }).success, false);
  assertEquals(body.safeParse({ action: 'course_delete', id: 'invalid' }).success, false);
});