import { supabase } from '@/integrations/supabase/client';
import { ExchangeQuote, fetchFreshExchangeQuote, validTomanRate, quoteIsFresh, RATE_CACHE_MS, storedDollarPrice } from '../../supabase/functions/_shared/exchange-rate-policy';

export class TetherlandService {
  private static cache: ExchangeQuote | null = null;
  private static inFlight: Promise<ExchangeQuote> | null = null;

  /**
   * Legacy method name retained for callers: returns Toman (IRT), never Rial.
   */
  static async getUSDTToIRRRate(): Promise<number> {
    return (await this.getRateSnapshot()).rate_toman;
  }

  static async getRateSnapshot(): Promise<ExchangeQuote> {
    if (this.cache && quoteIsFresh(this.cache) && Date.now() - Date.parse(this.cache.fetched_at) < RATE_CACHE_MS) return this.cache;
    if (!this.inFlight) this.inFlight = this.loadQuote().then(quote => { this.cache = quote; return quote; }).finally(() => { this.inFlight = null; });
    return this.inFlight;
  }

  private static async loadQuote(): Promise<ExchangeQuote> {
    try {
      const { data, error } = await supabase.functions.invoke('update-dollar-prices', { method: 'GET', timeout: 12000 });
      if (error || !validTomanRate(data?.quote?.rate_toman)) throw new Error('rate_service_unavailable');
      if (!data.quote.stale && !quoteIsFresh(data.quote)) throw new Error('invalid_rate_timestamp');
      return data.quote;
    } catch {
      try { return await fetchFreshExchangeQuote(); }
      catch {
        if (this.cache) return { ...this.cache, stale: true };
        const { data } = await supabase.from('public_exchange_rates').select('rate_toman,currency,source,observed_at,fetched_at').eq('key', 'usdt_toman').maybeSingle();
        if (data && validTomanRate(Number(data.rate_toman))) return { ...data, rate_toman: Number(data.rate_toman), currency: data.currency as 'USDT' | 'USD', stale: true };
        throw new Error('نرخ معتبر در دسترس نیست؛ قیمت ذخیره‌شدهٔ دوره حفظ می‌شود.');
      }
    }
  }

  /**
   * Convert USD to Toman; compatibility name retained to avoid changing checkout contracts.
   */
  static async convertUSDToIRR(usdAmount: number): Promise<number> {
    const rate = await this.getUSDTToIRRRate();
    return usdAmount * rate;
  }

  /** Use the stored Toman/USD ratio when no provider or saved rate can be reached. */
  static storedDollarPrice(usdAmount: number, course: { price?: number; usd_price?: number }): number {
    return storedDollarPrice(usdAmount, course);
  }

  /**
   * Format IRR amount with proper comma separation
   */
  static formatIRRAmount(amount: number): string {
    return new Intl.NumberFormat('fa-IR').format(Math.round(amount));
  }

  /**
   * Format USD amount
   */
  static formatUSDAmount(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }
}