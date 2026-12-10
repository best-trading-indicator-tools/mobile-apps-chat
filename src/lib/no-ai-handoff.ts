// When no AI is connected, a question still gets somewhere: the visitor's own
// Claude or ChatGPT (prefilled link, nothing installed) or, when one clearly fits,
// a free Sauce tool that answers without any model.
const MAX_QUESTION = 1800;

export function handoffPrompt(mentors: { name: string; slug: string }[], question: string, hasMedia = false): string {
  const list = mentors.map(m => m.name);
  const names = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list.at(-1) : list.join('');
  const profiles = mentors.map(m => 'https://gimmethesauce.com/chat/' + m.slug).join(' , ');
  const q = question.trim().slice(0, MAX_QUESTION);
  return [
    `Answer like ${names} would, as an AI perspective inspired by their public posts and interviews (not the real person${mentors.length > 1 ? 's' : ''}). Their research on GimmeTheSauce: ${profiles}`,
    'Be concrete for an app or SaaS maker: what to do first, what to measure, and what to avoid.',
    hasMedia ? 'I will attach my screenshots or video next.' : '',
    'My question: ' + q,
  ].filter(Boolean).join('\n\n');
}

export const HANDOFF_ASSISTANTS = [
  { id: 'claude', name: 'Claude', href: (prompt: string) => 'https://claude.ai/new?q=' + encodeURIComponent(prompt) },
  { id: 'chatgpt', name: 'ChatGPT', href: (prompt: string) => 'https://chatgpt.com/?q=' + encodeURIComponent(prompt) },
] as const;

type ProductType = 'mobile' | 'saas' | 'both';
type FreeTool = { href: string; label: string; test: RegExp; appOnly?: boolean };
// Ordered from most to least specific. A tool shows only on a clear match: a wrong
// suggestion (a paywall roast for a SaaS or personal-brand question) is worse than none.
const FREE_TOOLS: FreeTool[] = [
  { href: '/tools/app-store-roast', label: 'Roast your App Store page', appOnly: true, test: /apps\.apple\.com|play\.google\.com|\bapp ?store (?:page|listing|screenshots?)|\baso\b/i },
  { href: '/tools/paywall-roast', label: 'Roast your paywall', appOnly: true, test: /\bpaywalls?\b/i },
  { href: '/tools/onboarding-roast', label: 'Roast your onboarding', appOnly: true, test: /\bonboarding\b/i },
  { href: '/tools/retention-doctor', label: 'Diagnose your retention', appOnly: true, test: /\bretention\b|\bd(?:ay)? ?(?:1|7|30)\b/i },
  { href: '/tools/trial-to-paid', label: 'Trial-to-paid calculator', test: /\b(?:free )?trials?\b.{0,40}\b(?:convert|conversion|paid|paying)|\btrial[- ]to[- ]paid\b/i },
  { href: '/tools/subscription-pricing', label: 'Check your subscription pricing', test: /\b(?:pric(?:e|es|ing)|charge)\b.{0,60}\b(?:subscription|monthly|annual|yearly|weekly|plans?)\b|\b(?:subscription|monthly|annual|yearly|weekly) (?:price|pricing|plan)s?\b/i },
  { href: '/tools/hook-roast', label: 'Roast your video hook', test: /\bhooks?\b.{0,60}\b(?:video|tiktok|reels?|shorts|ugc)\b|\b(?:video|tiktok|reels?|shorts|ugc)\b.{0,60}\bhooks?\b/i },
];

/** Is the question about a mobile app? Explicit words in the question win over the saved product. */
function isMobile(question: string, productType?: ProductType): boolean {
  if (/\b(?:saas|web ?app|website|landing page|browser extension|chrome extension|stripe|b2b)\b/i.test(question)) return false;
  if (/apps\.apple\.com|play\.google\.com|\b(?:ios|iphone|android|mobile|app ?store|google play|testflight|my app|our app|the app)\b/i.test(question)) return true;
  return productType === 'mobile' || productType === 'both';
}

/** The one free tool that clearly fits the question, or none. */
export function freeToolsFor(question: string, productType?: ProductType): { href: string; label: string }[] {
  const mobile = isMobile(question, productType);
  const tool = FREE_TOOLS.find(t => t.test.test(question) && (!t.appOnly || mobile));
  return tool ? [{ href: tool.href, label: tool.label }] : [];
}
