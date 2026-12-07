import { ExchangeQuote, fetchFreshExchangeQuote, RATE_CACHE_MS, quoteIsFresh, validTomanRate } from './exchange-rate-policy.ts';

let inFlight: Promise<ExchangeQuote> | null = null;
export function savedExchangeQuote(row: any): ExchangeQuote | null {
  const rate = Number(row?.rate_toman);
  if (!validTomanRate(rate) || !['USDT', 'USD'].includes(row?.currency) || !Number.isFinite(Date.parse(row?.observed_at)) || !Number.isFinite(Date.parse(row?.fetched_at))) return null;
  return { rate_toman: rate, currency: row.currency, source: row.source, observed_at: row.observed_at, fetched_at: row.fetched_at, stale: false };
}
export async function getExchangeQuote(db: any, freshOnly = false): Promise<ExchangeQuote> {
  const { data } = await db.from('public_exchange_rates').select('rate_toman,currency,source,observed_at,fetched_at').eq('key', 'usdt_toman').maybeSingle();
  const saved = savedExchangeQuote(data);
  if (saved && quoteIsFresh(saved) && Date.now() - Date.parse(saved.fetched_at) < RATE_CACHE_MS) return saved;
  if (!inFlight) {
    inFlight = (async () => {
      const quote = await fetchFreshExchangeQuote();
      const { error } = await db.rpc('save_public_exchange_rate', { p_rate: quote.rate_toman, p_currency: quote.currency, p_source: quote.source, p_observed_at: quote.observed_at, p_fetched_at: quote.fetched_at });
      if (error) console.warn('Exchange-rate persistence unavailable');
      return quote;
    })().finally(() => { inFlight = null; });
  }
  try { return await inFlight; }
  catch (error) {
    if (!freshOnly && saved) return { ...saved, stale: true };
    throw error;
  }
}