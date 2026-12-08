// One navigation model for the header menus, the mobile menu and the footer,
// so a new public page is added in one place and appears everywhere.
// featured: shown first in its menu with an orange label.
export type NavLink = { href: string; label: string; note?: string; featured?: boolean };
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
      { href: '/course', label: 'Course: idea to revenue', note: 'Eight steps, a free tool for each' },
      { href: '/ideas', label: 'App ideas', note: 'Ideas with receipts: who already earns there' },
      { href: '/questions', label: 'Questions', note: 'Short sourced answers to maker questions' },
      { href: '/no-views', label: 'Why no views?', note: '32 reasons app videos flop, with the fix' },
      { href: '/viral-formats', label: 'Viral formats', note: '71 video formats and why each one works' },
      { href: '/viral-features', label: 'Viral features', note: 'App features users film and post for you' },
      { href: '/templates', label: 'Templates', note: 'Paywall, onboarding, ads and UGC briefs' },
      { href: '/paywalls', label: 'Paywall examples', note: 'Real paywalls from top-earning apps' },
      { href: '/trends', label: 'Trends', note: 'What app builders are watching this week' },
      { href: '/growth-iq', label: 'Growth IQ', note: 'Test yourself against real benchmarks' },
      { href: '/playbooks', label: 'Playbooks', note: 'Paywalls, UGC, paid ads, SEO and more' },
      { href: '/blog', label: 'Field notes', note: 'Worked answers to maker decisions' },
      { href: '/glossary', label: 'Glossary', note: 'MRR, LTV, CAC, churn, explained' },
      { href: '/vs', label: 'Comparisons', note: 'Sauce vs ChatGPT and others' },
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
