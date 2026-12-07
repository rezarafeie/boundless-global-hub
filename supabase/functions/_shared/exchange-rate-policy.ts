// Pure policy shared with the browser: every price exposed here is Toman, not Rial.
export type ExchangeQuote = { rate_toman: number; currency: 'USDT' | 'USD'; source: string; observed_at: string; fetched_at: string; stale: boolean };
export const RATE_CACHE_MS = 10 * 60 * 1000;
export const RATE_MAX_AGE_MS = 60 * 60 * 1000;
export const RATE_SOURCES = [
  { id: 'nerkhara-usdt', url: 'https://nerkhara.com/api/v1/latest/usdt.json' },
  { id: 'priceto-usd', url: 'https://api.priceto.day/v1/latest/irr/usd' },
  { id: 'nerkhara-usd', url: 'https://nerkhara.com/api/v1/latest/usd.json' },
] as const;

const utcTime = (value: unknown) => typeof value === 'string'
  ? Date.parse(/(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}Z`) : NaN;
export const validTomanRate = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 100000000;
export function quoteIsFresh(quote: ExchangeQuote, now = Date.now()) {
  const observed = utcTime(quote.observed_at);
  return !quote.stale && Number.isFinite(observed) && observed <= now + 300000 && now - observed <= RATE_MAX_AGE_MS;
}
export function parseExchangeQuote(source: string, data: any, now = Date.now()): ExchangeQuote {
  let rate: number, observed: unknown, currency: 'USDT' | 'USD';
  if (source === 'priceto-usd') {
    if (data?.success !== true) throw new Error('invalid_rate_response');
    rate = Number(data.price) / 10; // documented IRR response -> IRT
    observed = data.time;
    currency = 'USD';
  } else {
    const expectedId = source === 'nerkhara-usdt' ? 'usdt' : 'usd';
    const item = data?.item;
    if (data?.api !== 'nerkhara/v1' || item?.id !== expectedId || !['IRT', 'IRR'].includes(item.unit) || item.stale !== false) throw new Error('invalid_rate_response');
    rate = Number(item.price) / (item.unit === 'IRR' ? 10 : 1);
    observed = item.updated_utc;
    currency = expectedId === 'usdt' ? 'USDT' : 'USD';
  }
  const time = utcTime(observed);
  if (!validTomanRate(rate) || !Number.isFinite(time)) throw new Error('invalid_rate_response');
  const quote: ExchangeQuote = { rate_toman: rate, currency, source, observed_at: new Date(time).toISOString(), fetched_at: new Date(now).toISOString(), stale: false };
  if (!quoteIsFresh(quote, now)) throw new Error('stale_rate_response');
  return quote;
}
export async function fetchFreshExchangeQuote(fetcher: typeof fetch = fetch, now: () => number = Date.now): Promise<ExchangeQuote> {
  for (const source of RATE_SOURCES) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetcher(source.url, { headers: { Accept: 'application/json' }, signal: controller.signal });
      if (!response.ok) continue;
      return parseExchangeQuote(source.id, await response.json(), now());
    } catch { /* Continue on network, timeout, malformed or stale data. */ }
    finally { clearTimeout(timer); }
  }
  throw new Error('all_exchange_sources_unavailable');
}
export const dollarCoursePrice = (usd: number, rateToman: number) => {
  if (!Number.isFinite(usd) || usd < 0 || !validTomanRate(rateToman)) throw new Error('invalid_price');
  return Math.round(usd * rateToman);
};
export function storedDollarPrice(usd: number, course: { price?: number; usd_price?: number }) {
  const stored = Number(course.price) || 0;
  const baseUsd = Number(course.usd_price);
  return Number.isFinite(baseUsd) && baseUsd > 0 ? Math.round(usd * stored / baseUsd) : stored;
}