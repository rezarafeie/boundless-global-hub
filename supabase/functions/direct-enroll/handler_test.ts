import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { handleDirect } from './handler.ts';

const courseId = 'b97c19b7-98d3-4891-b00f-93bfb7711487';
const input = { course_id: courseId, full_name: 'آزمایش Direct', phone: '09123456789', direct_contact_id: 'test-contact', email: '{{reg_email}}', source: 'instagram_direct', keyword: 'لوکیشن' };
const enrollment = { id: '00000000-0000-4000-8000-000000000001', chat_user_id: 1, course_id: courseId, phone: input.phone, payment_status: 'completed' };

Deno.test('Direct saves registration response and repeated request returns same activation without second creation', async () => {
  const keys = ['DIRECT_ENROLL_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ANON_KEY'];
  const previous = keys.map(key => Deno.env.get(key));
  keys.forEach((key, index) => Deno.env.set(key, index === 1 ? 'https://test.supabase.co' : 'test-secret'));
  const originalFetch = globalThis.fetch;
  let creates = 0;
  let savedResponse: any = null;
  globalThis.fetch = async (resource, options) => {
    const url = new URL(String(resource));
    const path = url.pathname;
    const respond = (value: unknown) => Promise.resolve(Response.json(value));
    if (path.endsWith('/courses')) return respond({ id: courseId, title: 'دوره', price: 0, is_active: true });
    if (path.endsWith('/black_friday_settings') || path.endsWith('/black_friday_discounts')) return respond(null);
    if (path.endsWith('/rpc/claim_direct_enrollment')) {
      assertEquals(JSON.parse(String(options?.body)).p_keyword, 'لوکیشن');
      return respond({ id: enrollment.id, claimed: !savedResponse, status: savedResponse ? 'completed' : 'processing', enrollment_id: savedResponse ? enrollment.id : null, response_json: savedResponse });
    }
    if (path.endsWith('/chat_users')) return respond([]);
    if (path.endsWith('/enrollments')) return respond(enrollment);
    if (path.endsWith('/create-enrollment')) {
      creates++;
      const body = JSON.parse(String(options?.body));
      assertEquals(body.email, null);
      assertEquals(body.payment_amount, 0);
      return respond({ success: true, enrollment });
    }
    if (path.endsWith('/support-activation-create')) return respond({ activation: { bot_deep_link: 'https://t.me/rafiei_bot?start=sact_Test12345678' } });
    if (path.endsWith('/social_settings')) return respond(null);
    if (path.endsWith('/direct_enrollment_requests')) {
      const body = JSON.parse(String(options?.body));
      if (body.response_json) savedResponse = body.response_json;
      return respond({ id: enrollment.id });
    }
    throw new Error(`Unexpected mocked path: ${path}`);
  };
  try {
    const makeRequest = () => new Request('https://test.supabase.co/functions/v1/direct-enroll', { method: 'POST', headers: { 'x-direct-secret': 'test-secret' }, body: JSON.stringify(input) });
    const first = await handleDirect(makeRequest());
    assertEquals(first.status, 200);
    const result = await first.json();
    assertEquals(result.activation_url, 'https://t.me/rafiei_bot?start=sact_Test12345678');
    const repeat = await handleDirect(makeRequest());
    assertEquals(repeat.status, 200);
    assertEquals(await repeat.json(), result);
    assertEquals(creates, 1);
    assertEquals(savedResponse, result);
  } finally {
    globalThis.fetch = originalFetch;
    keys.forEach((key, index) => { const value = previous[index]; if (value === undefined) Deno.env.delete(key); else Deno.env.set(key, value); });
  }
});

Deno.test('Direct HTTP rejects unauthenticated enrollment before any data access', async () => {
  const response = await handleDirect(new Request('https://test.supabase.co/functions/v1/direct-enroll', { method: 'POST', body: JSON.stringify(input) }));
  assertEquals(response.status, Deno.env.get('DIRECT_ENROLL_SECRET') ? 401 : 503);
});