// Shared reading of content/seo-keywords.json for the build gate and the two keyword commands.
// Google Keyword Planner gives a range without an active campaign. Its lower bound is Google's own
// floor for the search, and it counts when the Serpstat database understates a broad phrase
// ("app ideas": 70 in Serpstat, 1K-10K in Keyword Planner, December 4, 2026).
export const GOOGLE_FLOOR = { '10-100': 10, '100-1K': 100, '1K-10K': 1000, '10K-100K': 10000, '100K-1M': 100000 };
export const SOURCES = ['keyword-planner', 'trends', 'autocomplete', 'reddit', 'hn', 'quora', 'search-console', 'bing'];

// Monthly US searches to plan with: the measured number, or Google's floor when it is higher.
export const searches = entry => Math.max(entry.volume ?? 0, GOOGLE_FLOOR[entry.google] ?? 0);
export const clearsBar = (entry, demand) => searches(entry) >= demand.minVolume && (entry.difficulty ?? 0) <= demand.maxDifficulty;
// Easy and searched first: volume counts, and each difficulty point costs more on a site with few links.
export const score = entry => searches(entry) / (10 + (entry.difficulty ?? 10));
export const parisDay = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(date);
