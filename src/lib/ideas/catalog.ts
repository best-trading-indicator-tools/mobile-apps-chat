// The ideas page: app ideas with receipts. This file holds only editorial choices: the angle in
// words, which stored records count as receipts, which App Store apps to measure and which
// mentor decision to show. It never holds a number. Every figure on the page is read by code
// from dated, sourced data (Revenue Index, Adapty paywall library, the App Store snapshot in
// content/research/app-ideas-evidence.json, the DarkUGC snapshot, Mobile Takeaway notes).
// tests/ideas.test.ts fails if any text here contains a digit.

export type IdeaCategory = 'health-fitness' | 'lifestyle' | 'education' | 'productivity' | 'utilities' | 'food-drink' | 'business' | 'design' | 'music' | 'travel' | 'finance' | 'faith';

export const IDEA_CATEGORIES: { id: IdeaCategory; label: string }[] = [
  { id: 'health-fitness', label: 'Health & fitness' },
  { id: 'lifestyle', label: 'Looks & lifestyle' },
  { id: 'faith', label: 'Faith' },
  { id: 'education', label: 'Learning' },
  { id: 'music', label: 'Music' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'business', label: 'Business' },
  { id: 'finance', label: 'Finance' },
  { id: 'food-drink', label: 'Food' },
  { id: 'design', label: 'Home & design' },
  { id: 'travel', label: 'Travel' },
];

/** A mentor decision from content/research/mentor-quality-baseline.json, found by the start of its question. */
export type DecisionRef = { mentor: string; question: string };

export type IdeaDefinition = {
  slug: string;
  /** A few words for charts and links. */
  short: string;
  /** The opportunity in one line. */
  title: string;
  /** The angle Sauce suggests testing, in one sentence. */
  angle: string;
  category: IdeaCategory;
  /** Revenue Index founders whose reported figure belongs to an app in this space. */
  founders: string[];
  /** Adapty paywall library app ids (estimated revenue of apps in this space). */
  adapty: string[];
  /** App Store apps to measure today: chart ranks, ratings and the reviews on their page. */
  apps: { id: string; name: string }[];
  /** DarkUGC brands whose videos count as this space's viral content (see app-ideas-darkugc snapshot). */
  viral?: string;
  /** Words that mark a Mobile Takeaway note as about this space. */
  newsWords?: RegExp;
  firstMove: DecisionRef;
  /** A sourced fact a builder must know before starting (an acquisition, a ban, a missing listing). */
  watchOut?: DecisionRef;
  /** Mentor team for the roast, host first. */
  team: string[];
};

export const IDEAS: IdeaDefinition[] = [
  {
    slug: 'photo-calorie-tracker',
    short: 'Photo calorie tracker',
    title: 'Photo-first calorie tracking for one specific diet',
    angle: 'Snap a meal, get calories and macros, tuned for one group the big trackers serve badly: people on weight-loss injections, diabetics or a strict diet.',
    category: 'health-fitness',
    founders: ['zach-yadegari'],
    adapty: ['myfitnesspal', 'foodvisor', 'cronometer', 'macrofactor', 'yazio', 'menufit', 'fitia', 'welmi', 'calz'],
    apps: [{ id: '6480417616', name: 'Cal AI' }, { id: '341232718', name: 'MyFitnessPal' }, { id: '297368629', name: 'Lose It!' }, { id: '1064020872', name: 'Foodvisor' }, { id: '1553503471', name: 'MacroFactor' }],
    viral: 'cal-ai',
    newsWords: /\b(calorie|cal ai|myfitnesspal|nutrition)\b/i,
    firstMove: { mentor: 'blake-anderson', question: 'My first two creator promotions failed' },
    watchOut: { mentor: 'zach-yadegari', question: 'Is Zach still running Cal AI' },
    team: ['blake-anderson', 'zach-yadegari', 'lino-leighton'],
  },
  {
    slug: 'quit-habit-app',
    short: 'Quit-a-habit app',
    title: 'A quit-a-habit app built around one specific urge',
    angle: 'Streaks, a panic button and a private community for one habit people are embarrassed about, sold to the community that already discusses it.',
    category: 'health-fitness',
    founders: ['alex-slater', 'connor-mclaren'],
    adapty: [],
    apps: [{ id: '6741046019', name: 'Unchaind' }, { id: '6740759484', name: 'Overcomer' }, { id: '1527861145', name: 'Iron Will' }],
    newsWords: /\b(quittr|addiction|quit)\b/i,
    firstMove: { mentor: 'alex-slater', question: 'Product Hunt brought no customers' },
    watchOut: { mentor: 'alex-slater', question: 'What happened to QUITTR' },
    team: ['alex-slater', 'connor-mclaren', 'ernesto-lopez'],
  },
  {
    slug: 'looks-physique-coach',
    short: 'Looks & physique coach',
    title: 'An AI looks or physique coach that scores a photo and hands back a plan',
    angle: 'One photo in, a score and a daily plan out, for one body part or goal young men already film themselves about.',
    category: 'lifestyle',
    founders: ['lino-leighton'],
    adapty: [],
    apps: [{ id: '6471026798', name: 'Umax' }, { id: '6474518292', name: 'LooksMax AI' }, { id: '6753061455', name: 'PSL' }, { id: '6757769125', name: 'AbMaxx' }],
    newsWords: /\b(looksmax|umax|glow.?up)\b/i,
    firstMove: { mentor: 'lino-leighton', question: 'How should I choose the first feature and creators' },
    team: ['lino-leighton', 'blake-anderson', 'max-hirsch'],
  },
  {
    slug: 'gym-workout-planner',
    short: 'Gym workout planner',
    title: 'A gym workout planner for one kind of lifter',
    angle: 'A plan that adapts after every logged set, written for one group: beginners, women lifting at home, or people training for one sport.',
    category: 'health-fitness',
    founders: ['mauro-botanes'],
    adapty: ['fitbod', 'hevy', 'ladder', 'runna'],
    apps: [{ id: '6474446718', name: 'Symmetry' }, { id: '1041517543', name: 'Fitbod' }, { id: '1458862350', name: 'Hevy' }, { id: '1502936453', name: 'Ladder' }],
    viral: 'gym',
    newsWords: /\b(workout|fitness app|gym)\b/i,
    firstMove: { mentor: 'mauro-botanes', question: 'New users finish onboarding but leave before logging a workout' },
    team: ['mauro-botanes', 'lino-leighton', 'marc-louvion'],
  },
  {
    slug: 'daily-bible-app',
    short: 'Daily Bible app',
    title: 'A daily Bible habit app with one format of its own',
    angle: 'Scripture in a format people already scroll, like short stories, widgets or a chat, aimed at one audience such as young women or new believers.',
    category: 'faith',
    founders: ['ernesto-lopez'],
    adapty: ['bible-chat', 'scroll-the-bible', 'bible-path'],
    apps: [{ id: '6448849666', name: 'Bible Chat' }, { id: '6756558351', name: 'Scroll The Bible' }, { id: '6504798650', name: 'Bible Path' }, { id: '6503387382', name: 'Haven' }],
    viral: 'bible',
    newsWords: /\b(bible|faith|prayer|christian)\b/i,
    firstMove: { mentor: 'ernesto-lopez', question: 'What should I validate before building a consumer subscription app' },
    watchOut: { mentor: 'ernesto-lopez', question: 'What happened to Prayer Lock' },
    team: ['ernesto-lopez', 'sarah-perl', 'marc-louvion'],
  },
  {
    slug: 'ai-speaking-coach',
    short: 'AI speaking coach',
    title: 'An AI speaking coach for one accent, job or exam',
    angle: 'Pronunciation and conversation practice with instant feedback for one situation people pay to get right: a job interview, a nursing exam, one accent.',
    category: 'education',
    founders: ['anada-lakra'],
    adapty: ['learna', 'praktika', 'speak', 'loora-ai', 'langlearn', 'yaytalk'],
    apps: [{ id: '1567841142', name: 'BoldVoice' }, { id: '1624701477', name: 'Praktika' }, { id: '1286609883', name: 'Speak' }, { id: '1083804886', name: 'ELSA Speak' }, { id: '6478287397', name: 'Learna' }],
    viral: 'speaking',
    newsWords: /\b(language learning|duolingo|praktika|speak|accent)\b/i,
    firstMove: { mentor: 'anada-lakra', question: 'How can I test willingness to pay' },
    team: ['anada-lakra', 'marc-louvion', 'pieter-levels'],
  },
  {
    slug: 'phone-storage-cleaner',
    short: 'Phone storage cleaner',
    title: 'A phone storage cleaner with one clear twist',
    angle: 'Swipe-to-clean photos and duplicates, rebuilt around one moment people feel the pain, like a full phone before a trip or a new baby.',
    category: 'utilities',
    founders: [],
    adapty: ['swipewipe', 'clean-up-storage', 'cleaner-guru', 'cleanx'],
    apps: [{ id: '1583884012', name: 'Swipewipe' }, { id: '1510944943', name: 'Cleanup' }, { id: '1194582243', name: 'Cleaner Kit' }, { id: '1575903244', name: 'CleanX' }],
    firstMove: { mentor: 'alex-slater', question: 'How do I check on Sensor Tower whether a niche app idea has money' },
    team: ['alex-slater', 'ernesto-lopez', 'adapty'],
  },
  {
    slug: 'ai-meeting-notes',
    short: 'AI note taker',
    title: 'An AI note taker for one profession’s conversations',
    angle: 'Record, transcribe and summarise in the format one job needs, such as a therapist’s notes, a sales call recap or a lecture study guide.',
    category: 'productivity',
    founders: ['josh-mohrer'],
    adapty: ['otterai-transcribe-voice-notes', 'summary', 'wispr-flow'],
    apps: [{ id: '6451491556', name: 'Wave AI' }, { id: '1276437113', name: 'Otter' }, { id: '6670175056', name: 'Summary' }, { id: '6497229487', name: 'Wispr Flow' }],
    viral: 'notes',
    newsWords: /\b(note.?taker|transcri|meeting notes)\b/i,
    firstMove: { mentor: 'josh-mohrer', question: 'API usage costs are high' },
    team: ['josh-mohrer', 'marc-louvion', 'pieter-levels'],
  },
  {
    slug: 'recipe-saver',
    short: 'Recipe saver',
    title: 'Save recipes from short videos and turn them into a week of meals',
    angle: 'Paste a TikTok or Reel, get the recipe, the grocery list and the plan, for one cook such as a busy parent or someone on a budget.',
    category: 'food-drink',
    founders: [],
    adapty: ['recime', 'mise', 'tapcook', 'recipe-keeper', 'osta'],
    apps: [{ id: '1593779280', name: 'ReciMe' }, { id: '974683711', name: 'Recipe Keeper' }, { id: '6769601354', name: 'TapCook' }],
    viral: 'recipes',
    newsWords: /\b(recipe|meal plan|cooking)\b/i,
    firstMove: { mentor: 'connor-burd', question: 'People already ask about the problem on TikTok' },
    team: ['connor-burd', 'aaron-paul', 'ernesto-lopez'],
  },
  {
    slug: 'trade-invoice-maker',
    short: 'Invoice maker for a trade',
    title: 'Invoices and estimates for one trade, made on the phone',
    angle: 'Quote on site and get paid the same day, with the line items, photos and terms one trade uses, such as cleaners, roofers or photographers.',
    category: 'business',
    founders: [],
    adapty: ['invoice-fly', 'invoice-simple', 'invoice-maker-estimate-app', 'invoice2go', 'easy-invoice-maker-app'],
    apps: [{ id: '1606911248', name: 'Invoice Fly' }, { id: '694831622', name: 'Invoice Simple' }, { id: '1314873764', name: 'Invoice Maker' }, { id: '540236748', name: 'Invoice2go' }],
    newsWords: /\b(invoice|invoicing)\b/i,
    firstMove: { mentor: 'ernesto-lopez', question: 'What should I validate before building a consumer subscription app' },
    team: ['ernesto-lopez', 'marc-louvion', 'adapty'],
  },
  {
    slug: 'ai-room-redesign',
    short: 'AI room redesign',
    title: 'AI room redesign from one photo, for one buyer',
    angle: 'Restyle a real room in seconds for someone with a decision to make: a renter before moving in, a seller staging a listing, a couple choosing paint.',
    category: 'design',
    founders: ['pieter-levels'],
    adapty: ['ai-home-design', 'ai-remodel'],
    apps: [{ id: '6464476667', name: 'Home AI' }, { id: '6502747597', name: 'AI Home Design' }, { id: '6477533581', name: 'AI Remodel' }, { id: '6446040791', name: 'Remodel AI' }],
    newsWords: /\b(interior|home design|remodel)\b/i,
    firstMove: { mentor: 'pieter-levels', question: 'Our free tool has users and press but no revenue' },
    team: ['pieter-levels', 'marc-louvion', 'tibo-maker'],
  },
  {
    slug: 'learn-an-instrument',
    short: 'Learn an instrument',
    title: 'Learn one instrument with instant feedback on what you play',
    angle: 'The phone listens and corrects, built around songs one audience wants, such as worship music, anime themes or a first wedding song.',
    category: 'music',
    founders: [],
    adapty: ['ultimate-guitar', 'guitartuna', 'simply-guitar', 'yousician', 'flowkey', 'strum'],
    apps: [{ id: '1476695335', name: 'Simply Guitar' }, { id: '959883039', name: 'Yousician' }, { id: '527588389', name: 'GuitarTuna' }, { id: '6749384181', name: 'Strum' }, { id: '1020357408', name: 'flowkey' }],
    newsWords: /\b(guitar|piano|music learning)\b/i,
    firstMove: { mentor: 'anada-lakra', question: 'How can I test willingness to pay' },
    team: ['anada-lakra', 'alex-slater', 'adapty'],
  },
  {
    slug: 'chronic-illness-pacing',
    short: 'Chronic illness pacing',
    title: 'Wearable-based pacing for one chronic condition',
    angle: 'Turn heart-rate data people already collect into a daily energy budget for one condition, such as long COVID, ME/CFS or POTS.',
    category: 'health-fitness',
    founders: ['luke-martin-fuller'],
    adapty: ['stresswatch'],
    apps: [{ id: '1624474919', name: 'Visible' }, { id: '6444737095', name: 'StressWatch' }],
    newsWords: /\b(wearable|chronic|long covid|heart rate)\b/i,
    firstMove: { mentor: 'luke-martin-fuller', question: 'Should we integrate existing wearables' },
    team: ['luke-martin-fuller', 'mauro-botanes', 'marc-louvion'],
  },
  {
    slug: 'travel-meetups',
    short: 'Travel meetups',
    title: 'Meet people nearby, for one kind of traveler',
    angle: 'Same-day plans with people in the same city, for one crowd that travels alone: solo women, remote workers or students abroad.',
    category: 'travel',
    founders: ['jay-raavi'],
    adapty: ['meetup'],
    apps: [{ id: '6736921913', name: 'nomadtable' }, { id: '6450123749', name: 'tripbff' }, { id: '375990038', name: 'Meetup' }],
    viral: 'travel',
    newsWords: /\b(solo travel|meetup|nomad)\b/i,
    firstMove: { mentor: 'jay-raavi', question: 'How can I validate a meetup idea' },
    team: ['jay-raavi', 'pieter-levels', 'nikita-bier'],
  },
  {
    slug: 'money-you-are-owed',
    short: 'Money you are owed',
    title: 'Find money people are owed, from settlements to forgotten refunds',
    angle: 'Match a person to the class actions, refunds or unclaimed funds they qualify for and walk them through the claim.',
    category: 'finance',
    founders: ['connor-burd'],
    adapty: ['rocket-money'],
    apps: [{ id: '6748968935', name: 'Payout' }, { id: '6749705807', name: 'PayMe' }, { id: '6760684773', name: 'FreeClaim' }],
    viral: 'settlements',
    newsWords: /\b(settlement|class action|refund)\b/i,
    firstMove: { mentor: 'connor-burd', question: 'Only 40% of installs see my hard paywall' },
    team: ['connor-burd', 'ernesto-lopez', 'marc-louvion'],
  },
];
