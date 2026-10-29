export const SPONSOR_EMAIL = 'daveatt.attias@gmail.com';
// Starting offer only. Live billing has not launched; this is not a paid-sponsor counter.
export const SPONSOR_PRICE = 399;
export const SPONSOR_PRICE_STEP = 200;

/** Count distinct advertisers whose first payment succeeded, never renewals or enquiries. */
export function sponsorMonthlyPrice(paidAdvertisers: number): number {
  const price = SPONSOR_PRICE + SPONSOR_PRICE_STEP * paidAdvertisers;
  if (!Number.isSafeInteger(paidAdvertisers) || paidAdvertisers < 0 || !Number.isSafeInteger(price * 100)) throw new Error('Invalid paid advertiser count.');
  return price;
}

export const SPONSOR_REQUEST_URL = `mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent('GimmeTheSauce — founding sponsor request')}&body=${encodeURIComponent(`Hi Dave,\n\nI'd like to enquire about a GimmeTheSauce sponsorship. I understand the starting rate is US$399/month and the rate for new advertisers rises by US$200 after each new advertiser's first successful payment.\n\nBrand:\nWebsite:\nWhat our product does for app builders:\nPreferred start date:\n\nPlease confirm the current monthly rate, availability, creative requirements and campaign dates before sending checkout.\n`)}`;
