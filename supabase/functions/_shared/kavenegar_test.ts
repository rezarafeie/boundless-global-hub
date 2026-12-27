import { assertEquals, assertRejects } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { kavenegarFetch } from './kavenegar.ts';
const target = 'https://api.kavenegar.com/v1/test_api_key/verify/lookup.json';
const env = (proxy = true, secret = true) => (name: string) => ({ KAVENEGAR_API_KEY: 'test_api_key', KAVENEGAR_PROXY_URL: proxy ? 'https://example.com/kavenegar/index.php' : undefined, KAVENEGAR_PROXY_SECRET: secret ? 'test-secret-only' : undefined } as Record<string, string | undefined>)[name];
Deno.test('Iran proxy carries form data and authenticates, never puts key in URL', async () => {
  let calls = 0;
  const send: typeof fetch = async (url, options) => {
    calls++; assertEquals(String(url), 'https://example.com/kavenegar/index.php');
    assertEquals(options?.redirect, 'error'); assertEquals(options?.method, 'POST');
    assertEquals(new Headers(options?.headers).get('X-Proxy-Secret'), 'test-secret-only');
    assertEquals(JSON.parse(String(options?.body)), { route: 'verify/lookup', api_key: 'test_api_key', params: { token: '1234', template: 'login', receptor: '09123456789' } });
    return new Response(JSON.stringify({ return: { status: 200, message: 'private' }, entries: [{ messageid: 123, receptor: 'private', message: '1234' }] }));
  };
  const res = await kavenegarFetch(target + '?token=1234&template=login', { body: new URLSearchParams({ receptor: '09123456789' }) }, send, env());
  assertEquals(await res.json(), { return: { status: 200 }, entries: [{ messageid: 123 }] }); assertEquals(calls, 1);
});
Deno.test('no configured relay preserves one direct call', async () => {
  let calls = 0;
  await kavenegarFetch(target, {}, async (url) => { calls++; assertEquals(String(url), target); return new Response('{"return":{"status":200}}'); }, env(false));
  assertEquals(calls, 1);
});
Deno.test('proxy timeout never falls back or retries a paid send', async () => {
  let calls = 0;
  await assertRejects(() => kavenegarFetch(target, {}, async () => { calls++; throw new Error('key-bearing private URL'); }, env()), Error, 'provider_outcome_unknown_no_auto_retry');
  assertEquals(calls, 1);
});
Deno.test('configured proxy without secret fails before any provider call', async () => {
  let calls = 0;
  await assertRejects(() => kavenegarFetch(target, {}, async () => { calls++; return new Response(); }, env(true, false)), Error, 'kavenegar_proxy_not_configured');
  assertEquals(calls, 0);
});
Deno.test('non-Kavenegar destinations and unapproved routes are blocked', async () => {
  for (const url of ['https://evil.test/v1/test_api_key/verify/lookup.json', 'https://api.kavenegar.com/v1/test_api_key/account/info.json', 'http://api.kavenegar.com/v1/test_api_key/verify/lookup.json']) {
    await assertRejects(() => kavenegarFetch(url, {}, fetch, env()), Error, 'kavenegar_target_not_allowed');
  }
});
Deno.test('provider rejection retains failure code, not sensitive response text', async () => {
  const res = await kavenegarFetch(target, {}, async () => new Response('{"return":{"status":422,"message":"private"}}', { status: 400 }), env());
  assertEquals(res.status, 400); assertEquals(await res.json(), { return: { status: 422 }, entries: [] });
});
