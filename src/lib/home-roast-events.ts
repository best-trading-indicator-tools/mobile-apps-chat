/** Homepage sections hand a team (and optionally a first sentence) to the hero roast box, which scrolls back into view. */
export const HOME_ROAST_EVENT = 'sauce:home-roast';
export type HomeRoastRequest = { team?: string[]; text?: string };

export function openHomeRoast(detail: HomeRoastRequest = {}) {
  window.dispatchEvent(new CustomEvent<HomeRoastRequest>(HOME_ROAST_EVENT, { detail }));
}
