import { CATEGORIES, categoryProfile, getTable, BENCHMARK_TABLES as T, type Category, type CategoryProfile } from './benchmarks';
import { PLAYBOOKS, playbookDecisions } from './playbooks';
import { QUESTIONS, type Question } from './questions';

// Fill-in templates for paywalls, onboarding and ads. The structure is Sauce’s editorial synthesis of
// the linked mentor decisions; the numbers come from the dated benchmark tables for the chosen niche.

export type Niche = {
  id: string; label: string; kind: 'app' | 'saas'; category?: Category;
  user: string; outcome: string; alternative: string; moment: string;
  goal: { question: string; options: string[] }; permission: string;
};

export const NICHES: Niche[] = [
  { id: 'health-fitness', label: 'Health & Fitness app', kind: 'app', category: 'Health & Fitness', user: 'someone trying to lose weight', outcome: 'know what you eat from a single photo', alternative: 'logging every ingredient by hand', moment: 'the first meal scan showing calories and macros', goal: { question: 'What’s your main goal?', options: ['Lose weight', 'Build muscle', 'Eat healthier'] }, permission: 'camera, right before the first meal scan' },
  { id: 'education', label: 'Education app', kind: 'app', category: 'Education', user: 'a student preparing for an exam', outcome: 'study 15 minutes a day and know what to review next', alternative: 'cramming the night before', moment: 'the first quiz result that shows what to study next', goal: { question: 'What are you studying for?', options: ['An exam', 'A new language', 'A skill for work'] }, permission: 'notifications, after the first study plan is ready' },
  { id: 'productivity', label: 'Productivity app', kind: 'app', category: 'Productivity', user: 'a busy professional', outcome: 'plan your whole day in two minutes', alternative: 'juggling five apps and sticky notes', moment: 'the first planned day with every task in place', goal: { question: 'What slows you down most?', options: ['Too many tasks', 'Meetings everywhere', 'Forgetting things'] }, permission: 'calendar access, when the first plan is built' },
  { id: 'photo-video', label: 'Photo & Video app', kind: 'app', category: 'Photo & Video', user: 'someone editing photos for social media', outcome: 'studio-quality photos straight from your phone', alternative: 'hours in a desktop editor', moment: 'the first before-and-after edit', goal: { question: 'What do you edit most?', options: ['Selfies and portraits', 'Product photos', 'Travel and food'] }, permission: 'photo library, when the user picks the first photo' },
  { id: 'lifestyle', label: 'Lifestyle app', kind: 'app', category: 'Lifestyle', user: 'someone building a daily habit', outcome: 'stick to a habit for 30 days', alternative: 'relying on willpower alone', moment: 'the first completed day and its streak', goal: { question: 'Which habit matters most right now?', options: ['Sleep better', 'Quit a bad habit', 'Be more mindful'] }, permission: 'notifications, after the first day is completed' },
  { id: 'utilities', label: 'Utilities app', kind: 'app', category: 'Utilities', user: 'someone whose phone storage is full', outcome: 'free up gigabytes in one tap', alternative: 'deleting photos one by one', moment: 'the first scan showing how much space can be freed', goal: { question: 'What fills your phone most?', options: ['Photos and videos', 'Duplicate files', 'Old apps'] }, permission: 'photo library, right before the first scan' },
  { id: 'graphics-design', label: 'Graphics & Design app', kind: 'app', category: 'Graphics & Design', user: 'a creator who needs a design fast', outcome: 'a finished, on-brand design in minutes', alternative: 'hiring a designer or fighting a complex editor', moment: 'the first exported design', goal: { question: 'What do you need to make?', options: ['Social posts', 'A logo', 'Thumbnails'] }, permission: 'photo library, when the first design is saved' },
  { id: 'entertainment', label: 'Entertainment app', kind: 'app', category: 'Entertainment', user: 'someone looking for something to enjoy tonight', outcome: 'a story you’ll want to finish tonight', alternative: 'scrolling for 20 minutes without choosing', moment: 'the first episode or story they finish', goal: { question: 'What are you in the mood for?', options: ['Romance', 'Mystery', 'Comedy'] }, permission: 'notifications, when the next episode is ready' },
  { id: 'saas', label: 'B2B SaaS (web)', kind: 'saas', user: 'a small-team lead', outcome: 'the weekly report done without spreadsheets', alternative: 'copying numbers between spreadsheets', moment: 'the first report generated from their own data', goal: { question: 'What do you want to do first?', options: ['Connect my data', 'Invite my team', 'See an example'] }, permission: 'a data connection, once the example has shown the result' },
];

export type Block = { title: string; body: string };
export type ModelId = 'trial' | 'hard' | 'freemium' | 'onetime' | 'saas';
export const MODELS: { id: ModelId; label: string; note: string }[] = [
  { id: 'trial', label: 'Subscription with a free trial', note: 'Users try first, then pay' },
  { id: 'hard', label: 'Hard paywall, no trial', note: 'Pay before using the core feature' },
  { id: 'freemium', label: 'Freemium', note: 'A useful free tier, paid upgrade at a limit' },
  { id: 'onetime', label: 'One-time purchase or credits', note: 'Pay once, lifetime unlock or credit packs' },
  { id: 'saas', label: 'SaaS subscription', note: 'Web product, monthly or annual plans' },
];
/** Which business models make sense for a niche; the first is the default. */
export const modelsFor = (n: Niche): ModelId[] => n.kind === 'saas' ? ['saas', 'freemium'] : ['trial', 'hard', 'freemium', 'onetime'];

export type Template = {
  slug: string; name: string; short: string; title: string; description: string; question: string; answer: string;
  playbooks: string[]; decisionFilter: RegExp; tools: string[]; benchmarks: string[];
  /** Templates whose content depends on how the product charges. */
  byModel?: boolean;
  blocks: (niche: Niche, p?: CategoryProfile, model?: ModelId) => Block[];
};

const metaCell = (row: string, column: string) => {
  const t = getTable(T.metaFormat);
  return t.rows.find(r => r[0] === row)?.[t.header.indexOf(column)] ?? '';
};
const metaOverall = (row: string) => getTable(T.metaOverall).rows.find(r => r[0] === row)?.[1] ?? '';

function benchmarkLine(n: Niche, p: CategoryProfile | undefined, parts: [string, string | undefined][]) {
  if (n.kind === 'saas' || !p) return 'No App Store benchmark applies to a web SaaS. Measure your own baseline for two weeks before testing.';
  const known = parts.filter(([, v]) => v).map(([label, v]) => `${label}: ${v}`);
  return `${n.category} app medians (Adapty, App Store): ${known.join(' · ')}. Compare your own numbers over the same window before changing anything.`;
}

export const TEMPLATES: Template[] = [
  {
    slug: 'paywall', name: 'Paywall', short: 'Copy, plan layout and a first test, set for your niche',
    title: 'Paywall Template for Apps & SaaS: Copy, Plans, Trial Disclosure and Test Plan',
    description: 'A fill-in paywall template with headline, plan layout, honest trial disclosure and a first A/B test, filled with your category’s conversion and price benchmarks.',
    question: 'What should a subscription paywall say?',
    answer: 'Lead with the result the user just saw, show the price and billing interval next to the button, state exactly when a trial converts and how to cancel, and test one change at a time against 30-day paid conversion.',
    playbooks: ['paywalls'], decisionFilter: /paywall|trial|price|pricing|annual|plan|refund/i, tools: ['subscription-pricing', 'trial-to-paid'], benchmarks: ['paywall-conversion-rate', 'subscription-prices', 'subscription-plan-mix', 'trial-length'],
    byModel: true,
    blocks: (n, p, model = modelsFor(n)[0]) => [
      { title: model === 'freemium' ? 'Headline at the free limit' : 'Headline and subhead', body: model === 'freemium'
        ? `Headline: You’ve used your [3] free [actions] this [week].\nSubhead: Pro: ${cap(n.outcome)}, without limits. [One proof point you can verify.]\n\nRule: show this when the user hits a real limit while doing the job, not on first launch.`
        : `Headline: ${cap(n.outcome)}.\nSubhead: Without ${n.alternative}. [One proof point you can verify: a real rating, user count or result.]\n\nRule: repeat the promise of the ad and the onboarding screen the user just finished. Don’t introduce a new benefit here.` },
      { title: model === 'onetime' ? 'What they buy' : 'Plans', body: model === 'saas'
        ? `Plan 1 (highlighted): [Team], [$X]/month billed annually ([$Y]/year)\nPlan 2: [Starter], [$X]/month billed monthly\nUnder each plan: the one job it unlocks, not a feature list.\nKeep the monthly option visible next to the annual one.`
        : model === 'onetime'
          ? `Option 1: Lifetime unlock, [${p?.lifetime ?? 'price'}] once\nOption 2: [N] credits for [$X] (only if usage has a real per-use cost)\nSay what “lifetime” covers and what still costs extra.\nBracketed prices are your category’s medians, not a recommendation: set your own.`
          : model === 'freemium'
            ? `Free: [what stays free, stated plainly]\nPro: [${p?.annual ?? 'price'}]/year or [${p?.monthly ?? 'price'}]/month\nList the two or three limits Pro removes, in the user’s words.\nBracketed prices are your category’s medians, not a recommendation: set your own.`
            : `Pre-selected: Annual, [${p?.annual ?? 'price'}]/year (show the yearly price first; a per-week equivalent may sit underneath, smaller)\nAlternative: ${p?.revenueWeekly && Number.parseFloat(p.revenueWeekly) > 40 ? `Weekly, [${p?.weekly ?? 'price'}]/week` : `Monthly, [${p?.monthly ?? 'price'}]/month`}\nShow two plans at most to start. Keep the non-default plan one tap away.\nBracketed prices are your category’s medians, not a recommendation: set your own.` },
      { title: 'Button and billing terms', body: {
        trial: `Button: Start my free trial\nUnder the button, same size as body text:\n“Free for [3] days, then [price]/[interval]. Cancel anytime in Settings at least 24 hours before the trial ends.”\n[Only add “We’ll remind you a day before” if you really send that reminder.]\nLinks: Restore purchases · Terms · Privacy`,
        hard: `Button: Continue, [price]/[interval]\nUnder the button, same size as body text:\n“Renews automatically at [price]/[interval]. Cancel anytime in Settings at least 24 hours before renewal.”\nShow it after the user has seen their first result, not before.\nLinks: Restore purchases · Terms · Privacy`,
        freemium: `Primary button: Upgrade to Pro\nSecondary, equally visible: Keep using the free plan\nUnder the button: “[price]/[interval], renews automatically. Cancel anytime in Settings at least 24 hours before renewal.”\nLinks: Restore purchases · Terms · Privacy`,
        onetime: `Button: Unlock forever, [price]\nUnder the button: “One payment. No subscription.”\nFor credits: show the balance before and after purchase.\nLinks: Restore purchases · Terms · Privacy`,
        saas: `Button: Start my free trial\nUnder the button, same size as body text:\n“Free for [14] days, then [price]/[interval]. Cancel anytime from your account before the trial ends.”\n[Only add “We’ll email you before you’re charged” if you really send that email.]\nLinks: Terms · Privacy`,
      }[model] },
      { title: 'Your niche’s numbers', body: benchmarkLine(n, p, [['View → paid in 30 days', p?.viewToPaid], ['Trial → paid', model === 'trial' ? p?.trialToPaid : undefined], ['Trials cancelled in 24h', model === 'trial' ? p?.cancel24h : undefined], ['Weekly', p?.weekly], ['Monthly', p?.monthly], ['Annual', p?.annual], ['Lifetime', model === 'onetime' ? p?.lifetime : undefined], ['Revenue from annual plans', p?.revenueAnnual], ['Paywalls pre-selecting annual', p?.preselectedAnnual]]) },
      { title: 'First test', body: `Hypothesis: If the headline repeats “${n.outcome}”, more ${model === 'freemium' ? 'free users will upgrade' : 'paywall viewers will pay'}, because it matches the promise that brought them in.\nChange: headline only. Everything else stays identical.\nPrimary metric: ${{ trial: 'paywall viewers who pay within 30 days', hard: 'paywall viewers who pay, and proceeds per download', freemium: 'free users who upgrade within 30 days', onetime: 'purchases per paywall viewer, net of refunds', saas: 'trials that convert to paid, and revenue per signup' }[model]}.\nGuardrails: ${model === 'trial' ? 'trials cancelled within 24 hours, ' : ''}refunds, 7-day activity of new payers.\nStop rule: [N] ${model === 'freemium' ? 'users reaching the limit' : 'paywall viewers'} per variant or [X] weeks, decided before launch.` },
    ],
  },
  {
    slug: 'onboarding', name: 'Onboarding', short: 'A screen-by-screen flow from promise to first success',
    title: 'Onboarding Flow Template for Apps & SaaS: Screens, Questions and First Success',
    description: 'A screen-by-screen onboarding template: matching promise, goal question, personalized result, permission timing, trial disclosure and first success, adapted to your niche.',
    question: 'What screens should a good app onboarding have?',
    answer: 'Repeat the promise that brought the user in, ask only questions that change their first result, show that result before asking for permissions or payment, and measure the step from onboarding to the first real action.',
    playbooks: ['onboarding', 'paywalls'], decisionFilter: /onboarding|activation|first|setup|paywall reach|demo|journey/i, tools: ['trial-to-paid'], benchmarks: ['trial-cancellation-rate', 'trial-length'],
    byModel: true,
    blocks: (n, p, model = modelsFor(n)[0]) => [
      { title: 'Screen 1: the promise', body: `Title: ${cap(n.outcome)}.\nBody: Built for ${n.user}. [One verifiable proof point.]\nButton: Get started\n\nUse the same words as the ad or store page that brought them here.` },
      { title: 'Screen 2: one goal question', body: `${n.goal.question}\n${n.goal.options.map(o => '○ ' + o).join('\n')}\n\nKeep a question only if the answer changes what the user sees next. Delete the rest.` },
      { title: 'Screen 3: their first result', body: `Show ${n.moment}, built from their answer.\nTitle: Here’s your [plan / result] for “[their answer]”.\nButton: ${n.kind === 'saas' ? 'Try it on my data' : 'Continue'}\n\nThis is the moment the paywall and every ad should point to.` },
      { title: 'Screen 4: permission at the moment of use', body: `Ask for ${n.permission}.\nPre-prompt: “Allow [permission] so [specific benefit they just saw].”\nIf they decline, keep going and offer it again when the feature is used.` },
      { title: { trial: 'Screen 5: trial offer', hard: 'Screen 5: paywall', freemium: 'Screen 5: account, no paywall yet', onetime: 'Screen 5: unlock offer', saas: 'Screen 5: account and plan' }[model], body: {
        trial: 'Use the paywall template. Remind them what they just got: “Unlock your [plan] and keep going.” State when the trial converts and how to cancel.',
        hard: 'Use the paywall template right after the first result: “Your [plan] is ready.” Show the price and renewal terms next to the button.',
        freemium: 'Let them keep using the free tier. Ask for an account only to save what they made, and show the paywall later, at the first real limit.',
        onetime: 'Offer the one-time unlock right after the first result: “Keep your [plan] forever for [price].” Keep a way to continue without paying if one exists.',
        saas: 'Ask for an account only to save what they just made: “Save your report”. Offer the team invite after the first success, not before.',
      }[model] },
      { title: 'Screen 6: first success', body: `Take them straight to ${n.moment}.\nCelebrate the result, then show the one next action for tomorrow.` },
      { title: 'What to measure', body: `Count unique users reaching each screen. The biggest drop is your first test.\n${model === 'trial' ? benchmarkLine(n, p, [['Trials cancelled in 24h', p?.cancel24h], ['Trial starts on 1–3-day trials', p?.shortTrials], ['Trial → paid', p?.trialToPaid]]) : benchmarkLine(n, p, [['Paywall view → paid in 30 days', p?.viewToPaid]])}` },
    ],
  },
  {
    slug: 'static-ads', name: 'Static image ads', short: 'Concepts, copy and an image prompt for Meta',
    title: 'Static Image Ad Template for Apps: Concepts, Copy and AI Image Prompt',
    description: 'A fill-in template for static app ads on Meta: three concepts, headline and primary text, an AI image prompt and a test grid, with Q3 2026 image-ad benchmarks.',
    question: 'How do I make static image ads for an app?',
    answer: 'Write one clear promise per ad, show the product result on a real screen, test several distinct concepts rather than tiny variations, and judge them on cost per paying user, not clicks alone.',
    playbooks: ['paid-acquisition'], decisionFilter: /creative|placement|meta|ad\b|ads\b|concept/i, tools: ['creative-testing', 'ads-to-payback'], benchmarks: ['meta-ads', 'meta-ads-roas'],
    blocks: n => [
      { title: 'Concept A: the result', body: `Headline on image: ${cap(n.outcome)}.\nVisual: a phone showing ${n.moment}, held in a real setting.\nPrimary text: Built for ${n.user}. Stop ${n.alternative}. [Proof you can verify.]\nCTA button: ${n.kind === 'saas' ? 'Sign up' : 'Install now'}` },
      { title: 'Concept B: before and after', body: `Left: ${n.alternative} (the messy way).\nRight: ${n.moment} (your product).\nHeadline: From [before] to [after] in [time].\nOnly show results a real user can get.` },
      { title: 'Concept C: real review', body: `Quote: “[An exact, real review from your store page or support inbox]”\n— [First name], [rating] ★\nVisual: the screen the review talks about.\nNever write a review yourself or imply an endorsement you don’t have.` },
      { title: 'AI image prompt', body: `Vertical 4:5 photo-realistic ad image. A hand holding a modern smartphone in [a real setting where ${n.user} would be]. The screen shows [describe ${n.moment}, using your real app screenshot as the reference image]. Natural light, shallow depth of field, uncluttered background, space at the top for a short headline. No text, logos or watermarks in the generated image; add the headline and real UI in your editor.` },
      { title: 'Test grid and numbers', body: `Test 3 concepts × 2 headlines = 6 ads in one ad set. Keep budget, audience and optimization event fixed.\nJudge on cost per paying user and D7 revenue, then on CTR.\nQ3 2026 Meta medians for subscription apps (Adapty): image ads CPM ${metaCell('Image', 'CPM')}, link CTR ${metaCell('Image', 'CTR (link)')}, D7 cost per payer ${metaCell('Image', 'D7 cost per payer')}, D7 ROAS ${metaCell('Image', 'D7 ROAS')}. These are observational medians, not a forecast.` },
    ],
  },
  {
    slug: 'video-ads', name: 'Video ads', short: 'A 20-second script, hooks and a video prompt',
    title: 'Video Ad Script Template for Apps: Hooks, 20-Second Structure and AI Video Prompt',
    description: 'A second-by-second video ad template for apps: five hook options, a 20-second script, shot list, AI video prompt and the metrics to judge it, with Meta hook-rate benchmarks.',
    question: 'How should I structure a short video ad for my app?',
    answer: 'Win the first two seconds with a problem or result the viewer recognizes, show the product doing the job by second eight, prove it once, and end on one action. Change only the hook when you iterate.',
    playbooks: ['paid-acquisition', 'ugc'], decisionFilter: /hook|video|creative|opening|format|script/i, tools: ['ads-to-payback', 'views-to-mrr'], benchmarks: ['meta-ads'],
    blocks: n => [
      { title: 'Five hook options (0–2 s)', body: `1. Problem: “If you’re still ${n.alternative}, watch this.”\n2. Result first: open on ${n.moment}. On-screen text: “${cap(n.outcome)}.”\n3. Discovery: “I found an app that lets me ${n.outcome}.”\n4. Call-out: “${cap(n.user)}? This is for you.”\n5. Contrast: split screen, ${n.alternative} vs the app.` },
      { title: '20-second script', body: `0–2 s  Hook (pick one above). Text on screen, face or product in the first frame.\n2–6 s  The problem in one line: why ${n.alternative} fails.\n6–14 s  Screen recording: the app doing it, ending on ${n.moment}.\n14–18 s  One proof: [a real number, review or before/after].\n18–20 s  CTA: “${n.kind === 'saas' ? 'Try it free, link below' : 'Download it free, link below'}.” End card with the app name.` },
      { title: 'Shot list', body: 'A. Face to camera, natural light, phone visible\nB. Screen recording of the core action, cursor or finger visible\nC. Close-up of the result\nD. End card: app icon, name, one line\nCaptions on every line; most people watch without sound.' },
      { title: 'AI video prompt', body: `9:16 vertical, 6 seconds. Handheld smartphone footage of ${n.user} in [real setting], looking frustrated with ${n.alternative}, then picking up their phone and smiling at the screen. Natural light, realistic skin texture, no text or logos. Composite your real app screen recording in your editor; never generate fake app UI.` },
      { title: 'How to judge it', body: `Hook rate (3-second views ÷ impressions) tells you if the opening works; Adapty’s Q3 2026 median for subscription-app video ads is ${metaOverall('Video hook rate')}. Then judge cost per paying user and D7 revenue. Video ads: CPM ${metaCell('Video', 'CPM')}, D7 cost per payer ${metaCell('Video', 'D7 cost per payer')}, D7 ROAS ${metaCell('Video', 'D7 ROAS')} (medians, not targets).\nIterate one variable at a time: new hook, same body.` },
    ],
  },
  {
    slug: 'ugc-creator-brief', name: 'UGC & influencer videos', short: 'Creator brief, outreach message and script',
    title: 'UGC Creator Brief & Influencer Video Template for Apps',
    description: 'A UGC and influencer template for apps: creator outreach message, brief with must-show moment, hook options, script skeleton, disclosure, usage rights and payment terms.',
    question: 'What should a UGC creator brief for an app include?',
    answer: 'One audience, one problem and one must-show product moment; three hook options; clear deliverables, disclosure, usage rights and payment terms; and a tracked link or code so you can see what each creator brought in.',
    playbooks: ['ugc'], decisionFilter: /creator|brief|influencer|retainer|ugc|hook/i, tools: ['creator-deal', 'influencer-profit'], benchmarks: ['meta-ads'],
    blocks: n => [
      { title: 'Outreach message', body: `Hi [name], I loved your video on [specific video] — the way you [specific detail].\nI’m building [app], which helps ${n.user} ${n.outcome}. Your audience asks about this a lot.\nWould you try it and make [1] video? I’m offering [$fee] [+ bonus/terms]. Happy to send concepts first.\n[Your name]` },
      { title: 'Brief: audience and promise', body: `Who it’s for: ${n.user}.\nThe problem: ${n.alternative}.\nThe promise: ${n.outcome}.\nMust-show moment: ${n.moment}, filmed on your own phone.\nDon’t: claim results you didn’t get, show competitors’ logos, or read a script word for word.` },
      { title: 'Hooks to try', body: `1. “I didn’t think I needed this until…”\n2. “POV: you’re ${n.user} and you just found…”\n3. “Stop ${n.alternative}. Here’s what I do instead.”\nFilm each hook as a separate take on the same body so we can test them.` },
      { title: 'Script skeleton (20–40 s)', body: 'Hook (0–3 s) → your honest situation (3–10 s) → the app doing the job, real screen (10–25 s) → your genuine reaction or result (25–35 s) → “link in bio” or code (last 5 s).' },
      { title: 'Deliverables and terms', body: `Deliverables: [1] video, [9:16], [20–40 s], raw files + [3] hook takes.\nPosting: [date], on [platforms]; keep it up for at least [30] days.\nDisclosure: use the platform’s paid-partnership label and #ad.\nUsage rights: we may run it as an ad for [90] days on [Meta/TikTok].\nTracking: your link [URL] and code [CODE].\nPayment: [$fee] on posting [+ bonus terms]. Model the deal with the Creator Deal calculator first.` },
    ],
  },
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function getTemplate(slug: string) {
  return TEMPLATES.find(t => t.slug === slug);
}

/** Every niche, and for model-dependent templates every sensible business model of that niche. */
export function templateVariants(template: Template) {
  return NICHES.flatMap(niche => {
    const profile = niche.category ? categoryProfile(niche.category) : undefined;
    const models: (ModelId | undefined)[] = template.byModel ? modelsFor(niche) : [undefined];
    return models.map(model => ({ id: niche.id + (model ? '|' + model : ''), niche: niche.id, model, label: niche.label, blocks: template.blocks(niche, profile, model), preview: templatePreview(template.slug, niche, profile, model) }));
  });
}

/** The sourced mentor decisions this template is built from, each with its question page. */
export function templateSources(template: Template, max = 6): (Question)[] {
  const picked: Question[] = [];
  for (const slug of template.playbooks) {
    const playbook = PLAYBOOKS.find(p => p.slug === slug);
    if (!playbook) continue;
    for (const d of playbookDecisions(playbook, 24)) {
      if (!template.decisionFilter.test(d.question + ' ' + d.guidance)) continue;
      const q = QUESTIONS.find(x => x.founder.slug === d.founder.slug && x.question === d.question);
      if (q && !picked.some(x => x.slug === q.slug)) picked.push(q);
      if (picked.length >= max) return picked;
    }
  }
  return picked;
}

export const TEMPLATE_CATEGORIES = CATEGORIES;

// Visual previews: the same niche and model data drawn as the artifact the visitor will build.
export type Preview =
  | { kind: 'paywall'; headline: string; sub: string; plans: { label: string; price: string; note?: string; selected?: boolean }[]; button: string; terms: string; secondary?: string }
  | { kind: 'onboarding'; screens: { step: string; title: string; body?: string; options?: string[]; button: string }[] }
  | { kind: 'static'; ads: { tag: string; headline: string; screen: string; cta: string; left?: string }[] }
  | { kind: 'video'; frames: { time: string; overlay: string; shot: string }[] }
  | { kind: 'ugc'; handle: string; message: string; brief: [string, string][] };

const priceOr = (v: string | undefined, fallback: string) => v ?? fallback;

export function templatePreview(slug: string, n: Niche, p?: CategoryProfile, model: ModelId = modelsFor(n)[0]): Preview {
  const outcome = cap(n.outcome);
  if (slug === 'paywall') {
    const annual = priceOr(p?.annual, '[price]'), monthly = priceOr(p?.monthly, '[price]'), weekly = priceOr(p?.weekly, '[price]');
    const plans = model === 'saas'
      ? [{ label: 'Team', price: '[$X]/mo', note: 'Billed annually', selected: true }, { label: 'Starter', price: '[$X]/mo', note: 'Billed monthly' }]
      : model === 'onetime'
        ? [{ label: 'Lifetime', price: priceOr(p?.lifetime, '[price]'), note: 'One payment', selected: true }, { label: '[N] credits', price: '[$X]' }]
        : model === 'freemium'
          ? [{ label: 'Pro yearly', price: annual + '/yr', selected: true }, { label: 'Pro monthly', price: monthly + '/mo' }]
          : [{ label: 'Annual', price: annual + '/yr', note: model === 'trial' ? '[3]-day free trial' : undefined, selected: true },
             p?.revenueWeekly && Number.parseFloat(p.revenueWeekly) > 40 ? { label: 'Weekly', price: weekly + '/wk' } : { label: 'Monthly', price: monthly + '/mo' }];
    return { kind: 'paywall', plans,
      headline: model === 'freemium' ? 'You’ve used your [3] free [actions]' : outcome,
      sub: model === 'freemium' ? `Pro: ${outcome.toLowerCase()}, without limits` : `Without ${n.alternative}`,
      button: { trial: 'Start my free trial', hard: 'Continue', freemium: 'Upgrade to Pro', onetime: 'Unlock forever', saas: 'Start my free trial' }[model],
      terms: { trial: 'Free for [3] days, then [price]/[interval]. Cancel anytime in Settings.', hard: 'Renews at [price]/[interval]. Cancel anytime in Settings.', freemium: 'Renews automatically. Cancel anytime in Settings.', onetime: 'One payment. No subscription.', saas: 'Free for [14] days. Cancel anytime from your account.' }[model],
      secondary: model === 'freemium' ? 'Keep using the free plan' : n.kind === 'app' ? 'Restore purchases' : undefined };
  }
  if (slug === 'onboarding') return { kind: 'onboarding', screens: [
    { step: '1', title: outcome, body: `Built for ${n.user}`, button: 'Get started' },
    { step: '2', title: n.goal.question, options: n.goal.options, button: 'Continue' },
    { step: '3', title: 'Your first result', body: cap(n.moment), button: n.kind === 'saas' ? 'Try it on my data' : 'Continue' },
    { step: '4', title: `Allow ${n.permission.split(',')[0]}?`, body: 'So it can [the benefit they just saw]', button: 'Allow' },
    { step: '5', title: { trial: 'Try Pro free', hard: 'Your plan is ready', freemium: 'Save your progress', onetime: 'Keep it forever', saas: 'Save your report' }[model], body: { trial: '[3] days free, then [price]', hard: '[price]/[interval]', freemium: 'Free account, no card', onetime: 'One payment of [price]', saas: 'Create your account' }[model], button: { trial: 'Start free trial', hard: 'Continue', freemium: 'Create account', onetime: 'Unlock', saas: 'Save' }[model] },
    { step: '6', title: 'Day 1 done', body: 'Your next step for tomorrow', button: 'Go' },
  ] };
  if (slug === 'static-ads') return { kind: 'static', ads: [
    { tag: 'Result', headline: outcome, screen: cap(n.moment), cta: n.kind === 'saas' ? 'Sign up' : 'Install now' },
    { tag: 'Before / after', headline: 'From [before] to [after]', screen: cap(n.moment), left: cap(n.alternative), cta: n.kind === 'saas' ? 'Sign up' : 'Install now' },
    { tag: 'Real review', headline: '“[A real review, word for word]”', screen: '[The screen the review mentions]', cta: n.kind === 'saas' ? 'Learn more' : 'Install now' },
  ] };
  if (slug === 'video-ads') return { kind: 'video', frames: [
    { time: '0–2s', overlay: `Still ${n.alternative}?`, shot: 'Face to camera, phone in hand' },
    { time: '2–6s', overlay: 'Why it doesn’t work', shot: 'The old way, on screen' },
    { time: '6–14s', overlay: outcome, shot: 'Screen recording of the app' },
    { time: '14–18s', overlay: '[Real proof]', shot: 'Close-up of the result' },
    { time: '18–20s', overlay: n.kind === 'saas' ? 'Try it free' : 'Download free', shot: 'End card' },
  ] };
  return { kind: 'ugc', handle: '@[creator]', message: `Hi [name], loved your video on [topic]. I’m building an app that helps ${n.user} ${n.outcome}. Would you try it and make one video? Paying [$fee].`,
    brief: [['Audience', cap(n.user)], ['Problem', cap(n.alternative)], ['Must show', cap(n.moment)], ['Deliverables', '1 video · 9:16 · 3 hook takes'], ['Disclosure', 'Paid partnership label + #ad'], ['Tracking', 'Your link and code']] };
}
