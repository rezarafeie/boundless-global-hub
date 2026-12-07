import { assertEquals, assertRejects, assertThrows } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { dollarCoursePrice, fetchFreshExchangeQuote, parseExchangeQuote, storedDollarPrice } from '../_shared/exchange-rate-policy.ts';
import { getExchangeQuote } from '../_shared/exchange-rate.ts';

const now = Date.parse('2026-12-07T12:30:00Z');
const body = (price: unknown = 300841) => ({ api: 'nerkhara/v1', item: { id: 'usdt', unit: 'IRT', price, updated_utc: '2026-12-07T12:21:48', stale: false } });
Deno.test('NerkhAra Toman prices and timezone-less UTC timestamps retain correct units', () => {
  const quote = parseExchangeQuote('nerkhara-usdt', body(), now);
  assertEquals(quote.rate_toman, 300841);
  assertEquals(quote.observed_at, '2026-12-07T12:21:48.000Z');
  assertEquals(quote.currency, 'USDT');
});
Deno.test('independent free-market Rial fallback converts to Toman exactly once', () => {
  assertEquals(parseExchangeQuote('priceto-usd', { success: true, price: 2890900, time: '2026-12-07T11:59:43.000Z' }, now).rate_toman, 289090);
});
Deno.test('stale future invalid price and unsupported-unit quotes are rejected', () => {
  for (const price of [0, -1, null, 'bad', Infinity]) assertThrows(() => parseExchangeQuote('nerkhara-usdt', body(price), now));
  for (const patch of [{ stale: true }, { unit: 'USD' }, { id: 'eur' }, { updated_utc: '2026-11-07T12:00:00' }, { updated_utc: '2026-12-08T00:00:00Z' }, { updated_utc: null }]) {
    const data = body();
    assertThrows(() => parseExchangeQuote('nerkhara-usdt', { ...data, item: { ...data.item, ...patch } }, now));
  }
});
Deno.test('primary outage moves to verified independent provider without waiting for dead legacy domains', async () => {
  const urls: string[] = [];
  const quote = await fetchFreshExchangeQuote(async url => {
    urls.push(String(url));
    if (urls.length === 1) throw new Error('offline');
    return Response.json({ success: true, price: 2890900, time: '2026-12-07T12:00:00Z' });
  }, () => now);
  assertEquals(quote.source, 'priceto-usd');
  assertEquals(urls.length, 2);
});
Deno.test('invalid primary and independent failure use secondary free-market USD endpoint', async () => {
  let calls = 0;
  const quote = await fetchFreshExchangeQuote(async () => {
    calls++;
    if (calls === 1) return Response.json(body(0));
    if (calls === 2) return new Response('offline', { status: 503 });
    const data = body(292445);
    return Response.json({ ...data, item: { ...data.item, id: 'usd' } });
  }, () => now);
  assertEquals(quote.source, 'nerkhara-usd');
  assertEquals(quote.rate_toman, 292445);
});
Deno.test('total provider outage throws instead of inventing a rate', async () => {
  await assertRejects(() => fetchFreshExchangeQuote(async () => { throw new Error('offline'); }, () => now));
});
Deno.test('dollar course prices remain Toman with rounding; Zarinpal conversion is not applied here', () => {
  assertEquals(dollarCoursePrice(2, 300841), 601682);
  assertEquals(dollarCoursePrice(300, 300841), 90252300);
  assertEquals(dollarCoursePrice(0.5, 300841), 150421);
});
Deno.test('complete outage retains persistent last-good timestamp but fresh payment FX rejects it', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  const saved = { rate_toman: 300841, currency: 'USDT', source: 'nerkhara-usdt', observed_at: '2026-11-07T12:00:00Z', fetched_at: '2026-11-07T12:00:00Z' };
  const db = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: saved }) }) }) }) };
  try {
    const result = await getExchangeQuote(db);
    assertEquals(result.rate_toman, saved.rate_toman);
    assertEquals(result.observed_at, saved.observed_at);
    assertEquals(result.fetched_at, saved.fetched_at);
    assertEquals(result.stale, true);
    await assertRejects(() => getExchangeQuote(db, true));
  } finally { globalThis.fetch = original; }
});
Deno.test('fresh persistent cache suppresses extra provider requests', async () => {
  const timestamp = new Date().toISOString();
  const saved = { rate_toman: 300841, currency: 'USDT', source: 'nerkhara-usdt', observed_at: timestamp, fetched_at: timestamp };
  const db = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: saved }) }) }) }) };
  assertEquals((await getExchangeQuote(db)).rate_toman, 300841);
});
Deno.test('complete outage preserves saved Toman pricing and applies dollar sale proportionally', () => {
  assertEquals(storedDollarPrice(100, { price: 30000000, usd_price: 100 }), 30000000);
  assertEquals(storedDollarPrice(50, { price: 30000000, usd_price: 100 }), 15000000);
  assertEquals(storedDollarPrice(0, { price: 30000000, usd_price: 100 }), 0);
});