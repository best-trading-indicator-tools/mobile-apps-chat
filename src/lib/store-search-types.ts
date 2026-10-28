import type { StorePlatform } from './app-profile';

export type StoreSearchFilter = 'all' | StorePlatform;
export type StoreSearchInput = { query: string; country: string; store: StoreSearchFilter };
export type StoreSearchApp = {
  platform: StorePlatform; appId: string; url: string; country: string;
  name: string; developer: string; icon: string; category: string;
};
export type StoreSearchResponse = { results: StoreSearchApp[]; unavailable: StorePlatform[] };

export function cleanStoreSearchInput(raw: Record<string, unknown>): StoreSearchInput {
  const query = typeof raw.query === 'string' ? raw.query.trim().replace(/\s+/g, ' ') : '';
  if (query.length < 2 || query.length > 80 || /[\u0000-\u001f]/.test(query)) throw new Error('Enter an app name between 2 and 80 characters.');
  if (/^https?:\/\//i.test(query)) throw new Error('Use Paste URL to import a store link.');
  const country = raw.country === undefined ? 'us' : raw.country;
  const store = raw.store === undefined ? 'all' : raw.store;
  if (typeof country !== 'string' || !/^[a-z]{2}$/i.test(country)) throw new Error('Use a two-letter search country code.');
  if (store !== 'all' && store !== 'apple' && store !== 'google') throw new Error('Choose App Store, Google Play or both.');
  return { query, country: country.toLowerCase(), store };
}
