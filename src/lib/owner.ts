// The site owner's own visits and assistant calls stay out of every count.
// A browser is marked once through /owner?key=…; it then keeps this flag.
export const OWNER_FLAG = 'sauce_owner';
export const OWNER_COOKIE = 'sauce_owner';

export function isOwnerBrowser(): boolean {
  try { return typeof window !== 'undefined' && window.localStorage.getItem(OWNER_FLAG) === '1'; } catch { return false; }
}
