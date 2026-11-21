import 'server-only';
import { HOUSE_RULES, HOUSE_RULES_META, PAYWALL_HOUSE_RULES, PAYWALL_RULES_META } from './house-rules';

/**
 * The MCP twin of the roasts' checklists: the feedback David Attias repeats in his recorded live
 * app roasts, per rule, with how many sessions carry it and a public session link. Static data,
 * no model call. The website roasts apply the same rules.
 */
export function roastChecklist(kind: 'app-store' | 'paywall') {
  const store = kind === 'app-store', rules = store ? HOUSE_RULES : PAYWALL_HOUSE_RULES, meta = store ? HOUSE_RULES_META : PAYWALL_RULES_META;
  return {
    kind, author: meta.author, checkedAt: meta.checkedAt, sessions: meta.sessions, verifiedItems: meta.items,
    website: store ? 'https://gimmethesauce.com/tools/app-store-roast' : 'https://gimmethesauce.com/tools/paywall-roast',
    rules: rules.map(r => ({ id: r.id, section: r.section, rule: r.rule, sessions: `${r.sessions} of ${r.of}`, latestSession: r.sources.at(-1), allSessions: r.sources.map(s => s.url) })),
    method: meta.method, limits: meta.limits,
    use: store
      ? 'Check each rule against the listing and raise only the ones it breaks, citing the session link. These are one practitioner’s repeated judgments, not measured lifts. His preview-video and ten-screenshot rules go against what most top-grossing apps do: present them as tests.'
      : 'Check each rule against the paywall and raise only the ones it breaks, citing the session link. They target new, small apps and are judgments, not measured lifts. No free trial, a hard paywall and no free way out go against what most top-earning paywalls show: present them as tests for a new app, and never advise hiding the price, the terms or restore.',
  };
}
