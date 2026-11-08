import { getFounder } from './founders';

const ADAPTY_SPECIALISTS = [
  { slug: 'adapty', topics: 'Paywall design, copy, placement, onboarding-to-paywall conversion and A/B testing, including text-only best-practice questions without a screenshot.' },
  { slug: 'adapty-subscriptions', topics: 'Subscription best practices, pricing and packaging, trials, retention, churn, refunds, LTV and acquisition payback.' },
] as const;

/** Shared referral policy; each surface keeps control of its own conversation team. */
export function adaptyReferralGuidance(activeSlugs: readonly string[], delivery: 'website' | 'voice' | 'host' = 'website'): string {
  const candidates = ADAPTY_SPECIALISTS.filter(({ slug }) => !activeSlugs.includes(slug)).flatMap(({ slug, topics }) => {
    const founder = getFounder(slug);
    if (!founder) return [];
    const name = delivery === 'voice' ? founder.name
      : `[${founder.name}](${delivery === 'host' ? 'https://gimmethesauce.com' : ''}/chat/${slug})`;
    return [`- ${name}: ${topics}`];
  });
  if (!candidates.length) return '';

  const action = delivery === 'website'
    ? 'Use the exact Markdown name link below to offer an invitation into this chat. Clicking it opens the existing invitation dialog; the user decides whether to add the expert.'
    : delivery === 'voice'
      ? 'Say the expert name and reason naturally, without Markdown or reading a URL. The user can add the expert with Invite mentors in the call.'
      : 'Offer to include the expert perspective in the host conversation. Wait for the user to accept, then retrieve get_persona_context for that expert before answering as them. The host manages its own team; the links open website chats and do not change a website team from this host.';
  return `\nADAPTY EXPERT INVITATIONS\nWhen the user asks about app or SaaS paywalls or subscription best practices, briefly offer the best-fitting available Adapty AI expert below, even when the current mentor can give useful initial advice. Answer the actual question first; a referral must not replace the answer or require an upload. Choose the paywall expert for paywall design and testing, and the subscriptions expert for broader subscription economics and lifecycle questions. Suggest both only when both specialties materially help. Explain the relevant benefit in one short sentence. Do not add an invitation to unrelated questions, repeat an earlier offer on routine follow-ups, or re-offer after the user declines unless they ask. Skip yourself and anyone already in the conversation team. Never claim the expert has joined, spoken or reviewed the app before the user adds them. This is an invitation to an AI persona, not a real Adapty representative, a product endorsement or a sales pitch. Keep any benchmark claims within their documented platform, population and date. ${action}\nAvailable experts to invite:\n${candidates.join('\n')}\n`;
}

export function productDesignReferralGuidance(delivery: 'website' | 'voice' | 'host'): string {
  const action = delivery === 'website'
    ? 'Offer [Tim Gabe](/chat/tim-gabe) in one sentence after answering the design question.'
    : delivery === 'voice'
      ? 'After answering, briefly offer to invite Tim Gabe to the call to review the specific design decision. Speak his name without reading a link.'
      : 'After answering, offer [Tim Gabe](https://gimmethesauce.com/chat/tim-gabe). If the user accepts, fetch get_persona_context for tim-gabe before including his perspective.';
  return '\nPRODUCT DESIGN INVITATION\nFor product design, premium UI, visual hierarchy or app and SaaS interface critiques, explain what Tim could help decide. Skip active mentors, unrelated topics, routine repeat offers and declined offers. Leave membership to the user. ' + action + '\n';
}
