export const SPONSOR_EMAIL = 'daveatt.attias@gmail.com';
// Base rate. Live quotes add the verified first-paid-advertiser count server-side.
export const SPONSOR_PRICE = 399;
export const SPONSOR_PRICE_STEP = 200;

/** Count distinct advertisers whose first payment succeeded, never renewals or enquiries. */
export function sponsorMonthlyPrice(paidAdvertisers: number): number {
  const price = SPONSOR_PRICE + SPONSOR_PRICE_STEP * paidAdvertisers;
  if (!Number.isSafeInteger(paidAdvertisers) || paidAdvertisers < 0 || !Number.isSafeInteger(price * 100)) throw new Error('Invalid paid advertiser count.');
  return price;
}
