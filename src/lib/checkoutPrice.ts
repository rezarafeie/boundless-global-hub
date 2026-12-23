import { campaignPrice } from './campaignCardPrice';

export interface CheckoutPriceInput {
  /** Regular price in toman. */
  base: number;
  /** Final price after a valid coupon, or null when no coupon is applied. */
  couponPrice?: number | null;
  /** Active campaign percentage, or 0 when there is none. */
  campaignPercent?: number;
  prelaunchPrice?: number | null;
  salePrice?: number | null;
}

/**
 * The one amount shown on the page, written on the pay button, printed in the
 * card-to-card box and sent to the gateway. Campaign beats pre-launch, which
 * beats sale; a coupon applies only when it is cheaper than the running offer.
 */
export function checkoutPrice({ base, couponPrice, campaignPercent = 0, prelaunchPrice, salePrice }: CheckoutPriceInput) {
  const offer = campaignPercent > 0
    ? campaignPrice(base, campaignPercent)
    : prelaunchPrice ?? salePrice ?? base;
  return couponPrice == null ? offer : Math.min(offer, couponPrice);
}
