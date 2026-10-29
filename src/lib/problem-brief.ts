import type { AppProfile } from './app-profile';
import type { Founder } from './founders';
export type ProblemTopic = {
  id: string; label: string; description: string; signals: string[]; research: string;
  mentors: { slug: string; reason: string }[]; question: string;
};
export const PROBLEM_TOPICS: ProblemTopic[] = [
  { id: 'ideas', label: 'Find or validate an idea', description: 'Demand, audience and a concept worth testing.', signals: ['app idea', 'ideas', 'validate', 'validation', 'competitor', 'idee', 'concept'], research: 'idea validation demand audience research competitors distribution', mentors: [{ slug: 'jacob-rodri', reason: 'Find demand signals and app concepts that are easy to demonstrate.' }, { slug: 'joseph-choi', reason: 'Challenge audience fit and how you would reach the first users.' }], question: 'What audience or problem are you considering, and what evidence of demand do you have?' },
  { id: 'viral-feature', label: 'Find a viral feature', description: 'A useful visual aha moment, a shareable result and a demo to test before building.', signals: ['viral feature', 'viral features', 'magic feature', 'aha feature', 'aha moment', 'wow feature', 'sound off', 'shareable result', 'fonctionnalite virale', 'fonctionnalites virales', 'feature virale', 'son coupe'], research: 'viral feature visual aha moment sound off demo shareable result storyboard prototype validation', mentors: [{ slug: 'david-attias', reason: 'Find the useful visual feature, shape its sound-off demo and test whether people want their own result.' }, { slug: 'nikita-bier', reason: 'Examine whether the result has a credible reason to spread between users.' }], question: 'What does the app do, and what result would its users want to show someone?' },
  { id: 'acquisition', label: 'Find users', description: 'First customers, organic distribution and audience fit.', signals: ['first users', 'first customers', 'downloads', 'installs', 'acquisition', 'no users', 'find users', 'premiers utilisateurs', 'grow', 'growth'], research: 'acquisition distribution audience organic first customers positioning', mentors: [{ slug: 'joseph-choi', reason: 'Connect your app’s promise with a practical way to reach relevant users.' }, { slug: 'nikita-bier', reason: 'Examine product sharing and the first experience for consumer apps.' }], question: 'Who is the app for, and where have you tried to reach them so far?' },
  { id: 'paywall', label: 'Improve a paywall', description: 'Offer clarity, purchase screens and conversion.', signals: ['paywall', 'purchase screen', 'nobody pays', 'no one pays', 'not converting', 'conversion', 'ecran de paiement'], research: 'paywall pricing conversion offer purchase subscription experiment', mentors: [{ slug: 'adapty', reason: 'Review the visible offer using paywall research and appropriate benchmarks.' }, { slug: 'vahe-baghdasaryan', reason: 'Add practical paywall experiment and monetization experience.' }], question: 'Where do people stop, and do you have the actual paywall or conversion figures to share?' },
  { id: 'onboarding', label: 'Improve onboarding', description: 'First-session friction, activation and reaching value.', signals: ['onboarding', 'activation', 'first session', 'drop off', 'drop-off', 'signup', 'sign up', 'inscription'], research: 'onboarding activation first experience friction drop off user value', mentors: [{ slug: 'jake-mor', reason: 'Review the onboarding sequence and how it leads into the offer.' }, { slug: 'jesse-venticinque', reason: 'Investigate activation and what non-converters need to experience.' }], question: 'What should a new user achieve, and where in the sequence do they stop?' },
  { id: 'retention', label: 'Keep users coming back', description: 'Repeat value, churn and customer feedback.', signals: ['retention', 'churn', 'cancel', 'uninstall', 'come back', 'stop using', 'leave after', 'abandon', 'reviennent'], research: 'retention churn habit lifecycle customer feedback repeat value', mentors: [{ slug: 'jesse-venticinque', reason: 'Investigate the product value and habits behind repeat use.' }, { slug: 'adapty-subscriptions', reason: 'Interpret subscription retention and lifecycle metrics in context.' }], question: 'Who stops returning, after how long, and what feedback or cohort data do you have?' },
  { id: 'subscriptions', label: 'Pricing & subscriptions', description: 'Trials, plans, renewals and subscription economics.', signals: ['subscription', 'pricing', 'trial', 'ltv', 'renewal', 'refund', 'abonnement', 'prix'], research: 'subscription pricing trial renewal lifetime value refunds net revenue', mentors: [{ slug: 'adapty-subscriptions', reason: 'Assess pricing and trial economics using subscription research.' }, { slug: 'vahe-baghdasaryan', reason: 'Translate the diagnosis into a focused pricing or lifecycle decision.' }], question: 'What plans and trials do you offer, and which business result are you trying to improve?' },
  { id: 'ugc', label: 'Creators & UGC', description: 'Creator videos, briefs, hooks and partnerships.', signals: ['ugc', 'creator', 'influencer', 'hook', 'tiktok', 'reel', 'createur'], research: 'creator ugc influencer content hooks brief campaign audience', mentors: [{ slug: 'julia-pintar', reason: 'Review creator content, hooks, briefs and campaign structure.' }, { slug: 'joseph-choi', reason: 'Connect creator content to qualified app demand and installs.' }], question: 'Are you reviewing a video, hiring creators, or diagnosing a campaign? What is the goal?' },
  { id: 'ads', label: 'Paid acquisition', description: 'Creative tests, acquisition costs and scaling.', signals: ['paid ads', 'paid acquisition', 'meta ads', 'facebook ads', 'roas', 'cpi', 'cac', 'search ads', 'publicite'], research: 'paid acquisition ads creative economics cac roas conversion', mentors: [{ slug: 'vahe-baghdasaryan', reason: 'Connect acquisition cost with subscription economics and the funnel.' }, { slug: 'mau-baron', reason: 'Add a creative testing and paid distribution perspective.' }], question: 'Which channel, creative and audience are you using, and what are the costs and downstream results?' },
  { id: 'launch', label: 'Plan a launch', description: 'Launch story, demo and distribution.', signals: ['launch', 'demo video', 'product video', 'launch video', 'lancement'], research: 'launch positioning storytelling demonstration audience distribution', mentors: [{ slug: 'matt-epstein', reason: 'Shape a clear launch story, demo and production brief.' }, { slug: 'rob-hallam', reason: 'Consider how the launch reaches people through founder content on X.' }], question: 'What are you launching, for whom, and what action should viewers take?' },
  { id: 'x-growth', label: 'Grow on X', description: 'Posts, profiles and relevant followers.', signals: ['twitter', 'tweet', 'on x', 'x growth', 'x post', 'followers', 'pinned post'], research: 'x twitter posts profile hooks replies audience conversion', mentors: [{ slug: 'rob-hallam', reason: 'Improve your profile and posts while connecting attention to product interest.' }, { slug: 'nevo-david', reason: 'Add a founder-led distribution and repeatable content perspective.' }], question: 'What do you post, who do you want to reach, and what happens after someone sees your content?' },
  { id: 'search', label: 'Get found in search', description: 'SEO, content and visibility in AI answers.', signals: ['seo', 'geo', 'aeo', 'google', 'search ranking', 'organic search', 'referencement'], research: 'seo search intent content ranking indexing ai answers', mentors: [{ slug: 'ilias-ism', reason: 'Diagnose search intent, discoverability and useful content.' }, { slug: 'tibo-maker', reason: 'Connect search traffic to product growth and conversion.' }], question: 'Which pages or searches matter, and do you have visibility or conversion data?' },
  { id: 'app-review', label: 'App Store review', description: 'A rejection, submission or specific guideline concern.', signals: ['rejected', 'rejection', 'app review', 'app store review', 'guideline', 'termination', 'apple policy', 'rejet'], research: 'apple app store review guidelines rejection policy submission', mentors: [{ slug: 'apple-reviewer', reason: 'Check the specific concern against Apple’s guidelines and identify missing evidence.' }], question: 'What did Apple say, or which app behavior are you concerned about? Include the exact notice if you have one.' },
  { id: 'build', label: 'Choose what to build next', description: 'Scope, priorities and a useful MVP.', signals: ['mvp', 'build', 'feature', 'priorit', 'roadmap', 'prototype', 'develop'], research: 'mvp product validation scope prioritization customer feedback', mentors: [{ slug: 'josh-mohrer', reason: 'Balance shipping, reliability and customer feedback for a mobile app.' }, { slug: 'adam-lyttle', reason: 'Keep scope practical for an indie app and its business model.' }], question: 'What exists today, what are users asking for, and what limits your time or budget?' },
];
const normalize = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function detectProblemTopics(text: string): ProblemTopic[] {
  const value = ` ${normalize(text)} `;
  const symptoms: Record<string, RegExp> = {
    'viral-feature': /(?:viral|magic|wow|aha).{0,35}(?:feature|fonctionnalit)|(?:feature|fonctionnalit).{0,35}(?:viral|magic|wow|aha)|sound off|son coupe/,
    onboarding: /(?:leave|stop|quit|drop off|stuck|abandon).{0,45}(?:onboarding|sign up|signup|first session)|(?:onboarding|sign up|signup).{0,45}(?:leave|stop|quit|drop off|abandon)/,
    retention: /(?:stop using|never come back|not coming back|keep cancelling|keep canceling)/,
    'app-review': /(?:apple|app store).{0,30}(?:reject|terminat)|(?:reject|terminat).{0,30}(?:apple|app store)/,
    paywall: /(?:paywall|purchase screen).{0,45}(?:confus|broken|can t pay|cannot pay)/,
  };
  return PROBLEM_TOPICS.map(topic => ({ topic, score: (symptoms[topic.id]?.test(value) ? 6 : 0) + topic.signals.reduce((sum, signal) => sum + (value.includes(` ${normalize(signal)} `) ? signal.includes(' ') ? 3 : 2 : 0), 0) }))
    .filter(match => match.score > 0).sort((a, b) => b.score - a.score).map(match => match.topic);
}
export type ProblemBrief = { problem: string; outcome: string; constraints: string; topicId: string; secondaryTopicId?: string; stage: string; product: 'mobile' | 'saas'; team: boolean };
export function inferProblemProduct(problem: string): ProblemBrief['product'] {
  return /\b(?:saas|web app|web product|web platform|website|browser extension)\b/.test(normalize(problem)) ? 'saas' : 'mobile';
}
export type ProblemRoute = { topicId: string | null; secondaryTopicId: string | null; reasoning: string; clarification: string | null; mentors: { slug: string; reason: string }[] };
export function cleanProblemRoute(raw: unknown, roster: Pick<Founder, 'slug'>[]): ProblemRoute {
  if (!raw || typeof raw !== 'object') throw new Error('The mentor match was incomplete. Please try again.');
  const r = raw as Record<string, unknown>;
  const validTopic = (id: unknown) => id === null || (typeof id === 'string' && PROBLEM_TOPICS.some(t => t.id === id));
  if (!validTopic(r.topicId) || !validTopic(r.secondaryTopicId) || typeof r.reasoning !== 'string' || !r.reasoning.trim()
    || (r.clarification !== null && (typeof r.clarification !== 'string' || !r.clarification.trim()))
    || !Array.isArray(r.mentors) || r.mentors.length > 3
    || r.mentors.some(m => !m || !roster.some(p => p.slug === m.slug) || typeof m.reason !== 'string' || !m.reason.trim())
    || new Set(r.mentors.map(m => m.slug)).size !== r.mentors.length
    || (!r.clarification && (!r.topicId || !r.mentors.length))) throw new Error('The mentor match was incomplete. Please try again.');
  return { topicId: r.topicId as string | null, secondaryTopicId: r.secondaryTopicId === r.topicId ? null : r.secondaryTopicId as string | null,
    reasoning: r.reasoning.trim().slice(0, 500), clarification: typeof r.clarification === 'string' ? r.clarification.trim().slice(0, 300) : null,
    mentors: r.clarification ? [] : r.mentors.map(m => ({ slug: m.slug as string, reason: (m.reason as string).trim().slice(0, 300) })) };
}
export function recommendMentors(brief: ProblemBrief, roster: Pick<Founder, 'slug'>[]) {
  const topic = PROBLEM_TOPICS.find(t => t.id === brief.topicId);
  if (!topic) return [];
  const candidates = [...topic.mentors];
  if (brief.product === 'saas' && ['ideas', 'acquisition', 'build', 'onboarding', 'paywall', 'subscriptions', 'retention'].includes(topic.id)) {
    candidates.splice(0, candidates.length, { slug: ['subscriptions', 'paywall', 'retention'].includes(topic.id) ? 'tibo-maker' : 'marc-louvion', reason: 'Bring a SaaS perspective to this problem, including acquisition, activation and pricing.' }, { slug: 'pieter-levels', reason: 'Keep validation and execution practical for a bootstrapped product.' });
  }
  const secondary = PROBLEM_TOPICS.find(t => t.id === brief.secondaryTopicId && t.id !== topic.id);
  if (brief.team && secondary) {
    const second = recommendMentors({ ...brief, topicId: secondary.id, secondaryTopicId: undefined, team: false }, roster)[0];
    if (second && second.slug !== candidates[0]?.slug) candidates.splice(1, 0, second);
  }
  return candidates.filter((m, i) => roster.some(p => p.slug === m.slug) && candidates.findIndex(c => c.slug === m.slug) === i).slice(0, brief.team ? 3 : 1);
}
export function problemBriefDraft(brief: ProblemBrief, guests: string[], app?: AppProfile) {
  const topic = PROBLEM_TOPICS.find(t => t.id === brief.topicId);
  if (!topic || !brief.problem.trim()) throw new Error('Describe the problem and choose the main focus.');
  const secondary = PROBLEM_TOPICS.find(t => t.id === brief.secondaryTopicId);
  return [guests.map(slug => `@${slug}`).join(' '), `Help me work through this ${brief.product === 'saas' ? 'SaaS / web product' : 'mobile app'} problem.`,
    `Main focus: ${topic.label}${secondary ? `. Also consider: ${secondary.label}` : ''}.`,
    `What is happening: ${brief.problem.trim().slice(0, 2000)}`, brief.outcome.trim() && `Desired outcome: ${brief.outcome.trim().slice(0, 800)}`,
    (brief.stage || app?.stage) && `Stage: ${brief.stage || app?.stage}`, brief.constraints.trim() && `Constraints: ${brief.constraints.trim().slice(0, 800)}`,
    'Use the app context and confirmed memory when supplied. First identify the likely problem and distinguish evidence from assumptions. Ask at most two targeted questions if missing information would change the recommendation; otherwise give a useful answer now. Focus on the most consequential decision, preserve what works, and explain the evidence. If no change is warranted, say so. Each invited mentor should contribute their relevant perspective without pretending to have read the other replies.'
  ].filter(Boolean).join('\n\n');
}
