// One navigation model for the header menus, the mobile menu and the footer,
// so a new public page is added in one place and appears everywhere.
// featured: shown first in its menu with an orange label.
// section: long menus (Learn, Tools) open as a submenu per section; links without one sit below the submenus.
export type NavLink = { href: string; label: string; note?: string; featured?: boolean; section?: string };
export type NavGroup = { id: string; label: string; links: NavLink[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'mentors', label: 'Mentors', links: [
      { href: '/directory', label: 'Mentor directory', note: 'Every founder and specialist', featured: true },
      { href: '/start', label: 'Find my mentors', note: 'Describe a problem, get matched' },
      { href: '/debates', label: 'Mentor debates', note: 'Two founders, one decision' },
      { href: '/voice', label: 'Voice calls', note: 'Talk to one or several mentors' },
      { href: '/connect', label: 'Use Sauce in your AI', note: 'MCP for Claude, ChatGPT, Cursor, Codex' },
    ],
  },
  {
    id: 'learn', label: 'Learn', links: [
      { href: '/course', label: 'Course: idea to revenue', note: 'Eight steps, a free tool for each', section: 'Start here' },
      { href: '/questions', label: 'Questions', note: 'Short sourced answers to maker questions', section: 'Start here' },
      { href: '/glossary', label: 'Glossary', note: 'MRR, LTV, CAC, churn, explained', section: 'Start here' },
      { href: '/vs', label: 'Comparisons', note: 'Sauce vs ChatGPT and others', section: 'Start here' },
      { href: '/ideas', label: 'App ideas', note: 'Ideas with receipts: who already earns there', section: 'Ideas & strategy' },
      { href: '/playbooks', label: 'Playbooks', note: 'Paywalls, UGC, paid ads, SEO and more', section: 'Ideas & strategy' },
      { href: '/trends', label: 'Trends', note: 'What app builders are watching this week', section: 'Ideas & strategy' },
      { href: '/blog', label: 'Field notes', note: 'Worked answers to maker decisions', section: 'Ideas & strategy' },
      { href: '/growth-iq', label: 'Growth IQ', note: 'Test yourself against real benchmarks', section: 'Ideas & strategy' },
      { href: '/no-views', label: 'Why no views?', note: '32 reasons app videos flop, with the fix', section: 'Video & virality' },
      { href: '/viral-formats', label: 'Viral formats', note: '71 video formats and why each one works', section: 'Video & virality' },
      { href: '/viral-features', label: 'Viral features', note: 'App features users film and post for you', section: 'Video & virality' },
      { href: '/templates', label: 'Templates', note: 'Paywall, onboarding, ads and UGC briefs', section: 'Templates' },
      { href: '/paywalls', label: 'Paywall examples', note: 'Real paywalls from top-earning apps', section: 'Templates' },
    ],
  },
  {
    id: 'data', label: 'Trust & data', links: [
      { href: '/benchmarks', label: 'Benchmarks', note: 'Conversion, prices, LTV and Meta ads' },
      { href: '/benchmarks/check', label: 'Benchmark checker', note: 'Is your conversion rate good?' },
      { href: '/platform-rules', label: 'Platform rules', note: 'App Store, Play and Stripe rules, sourced' },
      { href: '/revenue-index', label: 'Revenue Index', note: 'What founders publicly report' },
      { href: '/apps', label: 'Apps behind the mentors', note: 'How Cal AI, Quittr, Locket grew' },
      { href: '/security', label: 'Security & privacy', note: 'Free to use, your key stays yours' },
      { href: '/stats', label: 'Public stats', note: 'Chats and the most-asked mentors' },
      { href: '/methodology', label: 'Methodology', note: 'How sources are checked' },
    ],
  },
];

export const TOOLS_GROUP_LABEL = 'Tools';

/** Submenu of each tool in the Tools menu, in menu order. A tool missing here lands in "More tools". */
export const TOOL_SECTIONS: { label: string; slugs: string[] }[] = [
  { label: 'Roast your app', slugs: ['app-store-roast', 'paywall-roast', 'onboarding-roast', 'hook-roast'] },
  { label: 'Pricing & revenue', slugs: ['subscription-pricing', 'trial-to-paid', 'ltv', 'app-store-fees', 'ai-app-profit'] },
  { label: 'Retention', slugs: ['retention-doctor', 'churn-to-lifetime'] },
  { label: 'Paid ads', slugs: ['ads-to-payback', 'roas-calculator', 'cpm-calculator', 'creative-testing'] },
  { label: 'Content & creators', slugs: ['views-to-mrr', 'influencer-profit', 'creator-deal'] },
];

/** Tools menu links: grouped by TOOL_SECTIONS, then "All tools" below the submenus. */
export function toolLinks(tools: readonly { slug: string; name: string; short: string }[]): NavLink[] {
  const rank = (slug: string) => { const i = TOOL_SECTIONS.findIndex(s => s.slugs.includes(slug)); return i < 0 ? TOOL_SECTIONS.length : i; };
  const order = (slug: string) => TOOL_SECTIONS[rank(slug)]?.slugs.indexOf(slug) ?? 0;
  return [
    ...[...tools].sort((a, b) => rank(a.slug) - rank(b.slug) || order(a.slug) - order(b.slug))
      .map(t => ({ href: '/tools/' + t.slug, label: t.name, note: t.short, section: TOOL_SECTIONS[rank(t.slug)]?.label ?? 'More tools' })),
    { href: '/tools', label: 'All tools', note: 'Free calculators for makers' },
  ];
}

/** Splits a menu into its submenus (in first-seen order) and the links that belong to none. */
export function menuSections(links: NavLink[]) {
  const sections: { label: string; links: NavLink[] }[] = [];
  for (const link of links) {
    if (!link.section) continue;
    let section = sections.find(s => s.label === link.section);
    if (!section) sections.push(section = { label: link.section, links: [] });
    section.links.push(link);
  }
  return { sections, rest: links.filter(link => !link.section) };
}

/** The course is the path through everything else, so it gets its own top-level link. */
export const COURSE_LINK: NavLink = { href: '/course', label: 'Course', note: 'From idea to revenue in eight steps' };

export const FOOTER_EXTRA: NavGroup[] = [
  {
    id: 'company', label: 'Company', links: [
      { href: '/about', label: 'About' },
      { href: '/changelog', label: 'Changelog' },
      { href: '/newsletter', label: 'Newsletter' },
      { href: '/press', label: 'Press kit' },
      { href: '/advertise', label: 'Advertise' },
      { href: '/connect/tools', label: 'MCP tools' },
      { href: '/trust', label: 'API key details' },
      { href: '/directory/support', label: 'Support' },
      { href: '/directory/privacy', label: 'Privacy' },
      { href: '/directory/terms', label: 'Terms' },
    ],
  },
];
