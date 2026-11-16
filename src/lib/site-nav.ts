// One navigation model for the header menus, the mobile menu and the footer,
// so a new public page is added in one place and appears everywhere.
export type NavLink = { href: string; label: string; note?: string };
export type NavGroup = { id: string; label: string; links: NavLink[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'mentors', label: 'Mentors', links: [
      { href: '/start', label: 'Find my mentors', note: 'Describe a problem, get matched' },
      { href: '/directory', label: 'Mentor directory', note: 'Every founder and specialist' },
      { href: '/connect', label: 'Use Sauce in your AI', note: 'MCP connector and Agent Skill' },
      { href: '/voice', label: 'Voice calls', note: 'Talk to one or several mentors' },
    ],
  },
  {
    id: 'learn', label: 'Learn', links: [
      { href: '/blog', label: 'Field notes', note: 'Worked answers to maker decisions' },
      { href: '/playbooks', label: 'Playbooks', note: 'Paywalls, UGC, paid ads, SEO and more' },
      { href: '/glossary', label: 'Glossary', note: 'MRR, LTV, CAC, churn, explained' },
      { href: '/apps', label: 'Apps behind the mentors', note: 'How Cal AI, Quittr, Locket grew' },
      { href: '/vs', label: 'Comparisons', note: 'Sauce vs ChatGPT and others' },
    ],
  },
  {
    id: 'data', label: 'Trust & data', links: [
      { href: '/security', label: 'Security & privacy', note: 'Free to use, your key stays yours' },
      { href: '/revenue-index', label: 'Revenue Index', note: 'What founders publicly report' },
      { href: '/stats', label: 'Public stats', note: 'Chats and the most-asked mentors' },
      { href: '/methodology', label: 'Methodology', note: 'How sources are checked' },
    ],
  },
];

export const TOOLS_GROUP_LABEL = 'Tools';

export const FOOTER_EXTRA: NavGroup[] = [
  {
    id: 'company', label: 'Company', links: [
      { href: '/press', label: 'Press kit' },
      { href: '/advertise', label: 'Advertise' },
      { href: '/trust', label: 'API key details' },
      { href: '/directory/support', label: 'Support' },
      { href: '/directory/privacy', label: 'Privacy' },
      { href: '/directory/terms', label: 'Terms' },
    ],
  },
];
