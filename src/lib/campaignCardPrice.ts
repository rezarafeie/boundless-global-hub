/** Campaign prices use the existing discount source, never the course's base price. */
export function campaignPrice(base: number, percentage: number) {
  return Math.round(base * (1 - percentage / 100));
}

export function percentageForPrice(base: number, final: number) {
  if (!Number.isFinite(base) || base <= 0 || !Number.isFinite(final) || final < 0 || final >= base) {
    throw new Error('قیمت کمپین باید صفر یا بیشتر و کمتر از قیمت اصلی باشد');
  }
  return (1 - final / base) * 100;
}