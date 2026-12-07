import { assertEquals, assertRejects, assertThrows, assert } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { parseDirect, directPhone, directCourseIsFree, authorizeDirect, DirectError, DIRECT_RESPONSE_MS, directResponse } from '../_shared/direct-enrollment-policy.ts';

const input = { course_id: 'b97c19b7-98d3-4891-b00f-93bfb7711487', full_name: 'علی رضایی', phone: '09123456789', email: '', direct_contact_id: '11812345678901234', source: 'instagram_direct' };
Deno.test('optional Instagram keyword preserves Persian text and trims whitespace', () => {
  assertEquals(parseDirect({ ...input, keyword: ' لوکیشن ' }).keyword, 'لوکیشن');
  for (const keyword of [undefined, '', '   ', '{{keyword}}']) assertEquals(parseDirect({ ...input, keyword }).keyword, '');
});
Deno.test('keyword rejects nontext and oversized values', () => {
  for (const keyword of [12, null, 'ک'.repeat(201)]) assertThrows(() => parseDirect({ ...input, keyword }), DirectError);
  assertEquals(parseDirect({ ...input, keyword: 'ک'.repeat(200) }).keyword.length, 200);
});
Deno.test('Persian Arabic international and spaced phone numbers normalize to Iranian mobile', () => {
  for (const number of ['۰۹۱۲۳۴۵۶۷۸۹', '٠٩١٢٣٤٥٦٧٨٩', '+98 912 345 6789', '00989123456789', '9123456789']) assertEquals(directPhone(number), '09123456789');
  assertEquals(directPhone('02112345678'), null);
});
Deno.test('omitted blank null and unresolved email placeholders stay empty', () => {
  for (const email of [undefined, null, '', ' {{reg_email}} ']) assertEquals(parseDirect({ ...input, email }).email, '');
  assertThrows(() => parseDirect({ ...input, email: 'ایمیل ندارم' }), DirectError);
});
Deno.test('name phone course contact and fixed source are required and validated', () => {
  for (const patch of [{ course_id: 'invalid' }, { full_name: '{{reg_name}}' }, { phone: '12' }, { direct_contact_id: '' }, { source: 'website' }]) {
    assertThrows(() => parseDirect({ ...input, ...patch }), DirectError);
  }
});
Deno.test('missing or incorrect shared secret is unauthorized', async () => {
  for (const value of [null, '', 'wrong']) await assertRejects(() => authorizeDirect(value, 'test-secret'), DirectError, 'unauthorized');
  await authorizeDirect('test-secret', 'test-secret');
});
Deno.test('missing server secret fails closed', async () => {
  await assertRejects(() => authorizeDirect('test-secret', undefined), DirectError, 'not_configured');
});
const course = { id: input.course_id, price: 100000, is_active: true };
const now = Date.parse('2026-12-06T17:00:00Z');
const campaign = { is_enabled: true, start_date: '2026-12-01T00:00:00Z', end_date: '2026-12-10T00:00:00Z' };
Deno.test('only active zero-priced courses are free without discount', () => {
  assertEquals(directCourseIsFree({ ...course, price: 0 }, null, null, now), true);
  for (const price of [null, undefined, 'invalid', -1, 100000]) assertEquals(directCourseIsFree({ ...course, price }, null, null, now), false);
  assertEquals(directCourseIsFree({ ...course, price: 0, is_active: false }, null, null, now), false);
});
Deno.test('only unexpired zero sale price qualifies for free enrollment', () => {
  assertEquals(directCourseIsFree({ ...course, is_sale_enabled: true, sale_price: 0, sale_expires_at: '2026-12-07T00:00:00Z' }, null, null, now), true);
  assertEquals(directCourseIsFree({ ...course, is_sale_enabled: true, sale_price: 0, sale_expires_at: '2026-12-05T00:00:00Z' }, null, null, now), false);
});
Deno.test('100 percent discount requires active campaign and matching course', () => {
  const discount = { course_id: course.id, discount_percentage: 100 };
  assertEquals(directCourseIsFree(course, campaign, discount, now), true);
  for (const percentage of [60, 99, 101]) assertEquals(directCourseIsFree(course, campaign, { ...discount, discount_percentage: percentage }, now), false);
  assertEquals(directCourseIsFree(course, { ...campaign, is_enabled: false }, discount, now), false);
  assertEquals(directCourseIsFree(course, campaign, { ...discount, course_id: 'another-course' }, now), false);
  assertEquals(directCourseIsFree(course, campaign, discount, Date.parse('2026-12-11T00:00:00Z')), false);
});
Deno.test('response deadline is below the 15 second Direct limit', () => {
  assertEquals(DIRECT_RESPONSE_MS, 13500);
  assert(DIRECT_RESPONSE_MS < 15000);
});
Deno.test('only HTTPS Telegram activation links may be returned', () => {
  for (const url of ['http://t.me/test', 'https://example.com', '', undefined]) assertThrows(() => directResponse(input.full_name, 'دوره', url), DirectError);
  assertEquals(directResponse(input.full_name, 'دوره', 'https://t.me/rafiei_bot?start=sact_Test12345678').activation_url, 'https://t.me/rafiei_bot?start=sact_Test12345678');
});