import { QUESTIONS, type Question } from './questions';

// Two mentors, one decision. The sides are their sourced decisions verbatim from the research
// baseline; "agree", "differ" and "test" are Sauce's editorial reading and are labeled as such.

type Side = { mentor: string; question: string };
export type DebateDef = { slug: string; title: string; question: string; a: Side; b: Side; agree: string; differ: string; test: string };
export type Debate = DebateDef & { left: Question; right: Question };

const DEFS: DebateDef[] = [
  { slug: 'ugc-more-creators-or-fewer', title: 'More UGC creators or fewer, better-coached ones?', question: 'Should I add more UGC creators or focus on coaching the ones I have?',
    a: { mentor: 'julia-pintar', question: 'Our creators publish constantly but the videos feel weak. Should we increase output?' },
    b: { mentor: 'alexxgrowth', question: 'We have a big roster making TikTok slideshows, but most views come from a handful of creators. How do we scale?' },
    agree: 'Both tie scaling to coaching and to what happens after the view: neither treats raw output as the goal.',
    differ: 'Julia’s account points to fewer videos with more focused support. Alex keeps recruiting new clippers while coaching the repeat performers, and funds another batch only when the downstream result repeats.',
    test: 'Split your roster: coach your top three creators closely for two weeks while a fresh batch works from your best examples. Compare activated users per creator, not views.' },
  { slug: 'free-trial-or-hard-paywall', title: 'Free trial or hard paywall?', question: 'Should my app add a free trial or keep a hard paywall?',
    a: { mentor: 'alex-slater', question: 'Should I add a free trial or test yearly prices on my hard paywall?' },
    b: { mentor: 'anada-lakra', question: 'A harder paywall increased trial starts but refunds rose. Should we keep it?' },
    agree: 'Both refuse to judge a paywall on the first conversion number. The decision rests on what the money looks like weeks later.',
    differ: 'Alex measures proceeds per download and warns that a trial can lose revenue when the product’s result takes weeks. Anada follows the gain through refunds and real product use, and describes restoring a limited first-day experience.',
    test: 'Change one variable, split traffic evenly and compare proceeds per download after refunds over the same window. See the trial benchmarks before choosing the trial length.' },
  { slug: 'when-to-scale-paid-ads', title: 'When should you scale paid ads?', question: 'When is my app ready to spend more on paid acquisition?',
    a: { mentor: 'guillem-ros', question: 'Our subscription is inexpensive. Should we scale paid acquisition immediately?' },
    b: { mentor: 'thomas-petit', question: 'My Apple Ads spend has plateaued. How do I scale it without losing money?' },
    agree: 'Both put unit economics first: spend grows only while each customer still pays back.',
    differ: 'Guillem’s Hevy history argues for caution when the price is low and other channels work. Thomas assumes the economics already work and gives an ordered way to scale Apple Ads inside breakeven.',
    test: 'Calculate payback for your current price before raising budget. If it pays back, scale one step at a time in Thomas’s order and stop at the first step that breaks breakeven.' },
  { slug: 'ai-ad-creative-volume', title: 'Do more AI ad creatives make ads profitable?', question: 'Should I generate many more ad creatives with AI?',
    a: { mentor: 'appsflyer', question: 'Top gaming advertisers make thousands of AI creatives per quarter. Should our small studio match that creative volume?' },
    b: { mentor: 'patrick-stuart-constant', question: 'We can generate unlimited creatives with AI. Is that enough to make acquisition profitable?' },
    agree: 'Both say volume is not the result. AI makes variants cheap; it doesn’t make them profitable.',
    differ: 'AppsFlyer’s data frames the volume as something only the largest spenders sustain, and suggests fewer distinct concepts judged on payer cost. Patrick connects volume to first-party results, human judgment and product economics, from a business that failed on economics despite working technology.',
    test: 'Test three to five distinct concepts, not fifty variants of one. Judge them on cost per paying user and keep human review of every concept that goes live.' },
  { slug: 'pay-creators-equity-or-retainer', title: 'Pay a creator in equity or a retainer?', question: 'Should I give a creator equity or pay them a retainer?',
    a: { mentor: 'connor-burd', question: 'A creator wants 50% equity in my app for three videos. Would you take that deal?' },
    b: { mentor: 'alex-slater', question: 'How did QUITTR price an influencer retainer with four videos and a monthly view guarantee?' },
    agree: 'Both want the deliverables written down: how many original videos, over what period, and what happens if reach falls short.',
    differ: 'Connor separates a long-term distribution partner, who might earn equity, from a defined campaign, which you price as a series. Alex prices a fixed retainer against expected reach, with any bonus formula explicit.',
    test: 'If the creator will deliver a set number of videos, price it as a retainer and model it in the Creator Deal calculator. Reserve equity for someone committing to own distribution over time.' },
  { slug: 'launch-broad-or-one-community', title: 'Launch to everyone or to one community?', question: 'Should I launch broadly or start with one community?',
    a: { mentor: 'nikita-bier', question: 'Should I launch my social app to everyone or start with one connected community?' },
    b: { mentor: 'alex-slater', question: 'Product Hunt brought no customers. How can I choose the next launch channel?' },
    agree: 'Both start where the problem already lives: a group that knows each other, or a community already discussing the pain.',
    differ: 'Nikita’s reason is product-specific: an empty social network hides its own value. Alex’s is channel-specific: a broad launch site brought no customers, while niche communities did.',
    test: 'Pick one community where people already talk about the problem. Launch there with a real use case and measure activated users, not upvotes.' },
  { slug: 'polish-or-ship-more-often', title: 'Polish first or ship more often?', question: 'Should I polish before launching or ship rougher and more often?',
    a: { mentor: 'rahul-vohra', question: 'Should I polish every feature before launching my productivity app?' },
    b: { mentor: 'jack-hopkins', question: 'Should I post one polished YouTube video a week or rougher videos more often?' },
    agree: 'Neither argues for endless polish or endless volume. Both want you learning from real users quickly.',
    differ: 'Rahul, talking about a product, concentrates polish on the moments that make the core job feel complete. Jack, talking about YouTube videos, leans toward volume while the channel is small and raises production once viewers return. The contexts differ.',
    test: 'For your product, list the three moments of the core job and polish only those before launch. For your content, pick a cadence you can keep and improve one thing per piece.' },
];

function find(side: Side): Question {
  const q = QUESTIONS.find(x => x.founder.slug === side.mentor && x.question === side.question);
  if (!q) throw new Error(`Debate side not found: ${side.mentor} / ${side.question}`);
  return q;
}

export const DEBATES: Debate[] = DEFS.map(d => ({ ...d, left: find(d.a), right: find(d.b) }));

export function getDebate(slug: string) {
  return DEBATES.find(d => d.slug === slug);
}
