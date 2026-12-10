// When no AI is connected, a question still gets somewhere: the visitor's own
// ChatGPT or Claude (prefilled link, nothing installed) or a free Sauce tool
// that answers without any model.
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
  { id: 'chatgpt', name: 'ChatGPT', href: (prompt: string) => 'https://chatgpt.com/?q=' + encodeURIComponent(prompt) },
  { id: 'claude', name: 'Claude', href: (prompt: string) => 'https://claude.ai/new?q=' + encodeURIComponent(prompt) },
] as const;

type FreeTool = { href: string; label: string; test: RegExp };
const FREE_TOOLS: FreeTool[] = [
  { href: '/tools/app-store-roast', label: 'Roast your App Store page', test: /apps\.apple\.com|play\.google\.com|app ?store|aso\b|screenshot|listing|keyword/i },
  { href: '/tools/paywall-roast', label: 'Roast your paywall', test: /paywall/i },
  { href: '/tools/onboarding-roast', label: 'Roast your onboarding', test: /onboarding|sign ?up flow|activation/i },
  { href: '/tools/hook-roast', label: 'Roast your video hook', test: /hook|tiktok|reel|short|ugc|video|views/i },
  { href: '/tools/retention-doctor', label: 'Diagnose your retention', test: /retention|churn|cancel|\bd(?:ay)? ?\d+\b/i },
  { href: '/tools/subscription-pricing', label: 'Check your subscription pricing', test: /pric|annual|weekly|monthly plan|\$\d/i },
  { href: '/tools/trial-to-paid', label: 'Trial-to-paid calculator', test: /trial/i },
  { href: '/benchmarks/check', label: 'Is your number good? Benchmark checker', test: /conver|rate|%|benchmark|cpi|cpa|roas|ltv|install/i },
];

/** Up to two free tools that fit the question; the benchmark checker when nothing does. */
export function freeToolsFor(question: string): { href: string; label: string }[] {
  const hits = FREE_TOOLS.filter(tool => tool.test.test(question)).slice(0, 2);
  return (hits.length ? hits : [FREE_TOOLS[FREE_TOOLS.length - 1]]).map(({ href, label }) => ({ href, label }));
}
