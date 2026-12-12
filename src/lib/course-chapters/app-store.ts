import type { Chapter, LessonSource } from '../course-lessons';

// Step "app-store": make your App Store page sell. Six chapters, each with its quiz.
// Every number in a paragraph, a right answer or a `why` appears in a source that the same text cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const house = (id: string): LessonSource => ({ kind: 'house', house: 'app-store', id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });
const store: LessonSource = { kind: 'data', id: 'store' };

export const chapters: Chapter[] = [
  {
    id: 'page-that-converts',
    title: 'What your App Store page has to do',
    summary: 'Being found and being chosen are two jobs: compare your page with the top grossing, judge your icon at search size and keep the promise your ads made.',
    minutes: 7,
    intro: 'Every channel you open later sends people to one place: your App Store page. A creator video, an ad or a search all end on the same icon, title and first screenshots. Before you change anything, learn what the page has to do and how it compares with the apps that already earn in your category.',
    sections: [
      {
        h: 'Two jobs: being found and being chosen',
        p: [
          'Your page does two different jobs. The first is to be found: the title, subtitle and keyword metadata decide which searches can show your app. The second is to be chosen: once someone sees the listing, the icon and screenshots have to convince them to install. The App Mafia course treats the first as a language problem, built from the words users really type, and the second as a conversion problem [appmafia-aso].',
          'Find out which job is failing before you fix anything. David Attias reads few impressions as a distribution problem, while many visitors and few installs point to unclear screenshots or an unclear promise [david-conv]. In one live roast a maker reported roughly 6% conversion, and David first asked whether that meant store downloads or payment, because each points to a different fix [david-june].',
          'Visitors also differ by where they come from. People who arrive after a creator recommendation can behave differently from cold search or ad visitors, so measure listing conversion by source where you can and change one meaningful thing at a time [appmafia-aso].',
        ],
      },
      {
        h: 'Compare your page with the top grossing',
        p: [
          'The fastest way to see what is missing is to put your page next to the leaders of your category. The App Store Roast of Cal AI does exactly that against the top-grossing Health & Fitness apps: its title and subtitle use 44 of 60 characters where the leaders use 53, it puts the keyword “Calorie Tracker” in its title as 13 of 19 leaders do, and it was last updated 2 days ago, in line with the leaders’ median of 2 days [store].',
          'Look at the first screenshots the same way: side by side, at the size a visitor sees them in search, and ask which one you would tap. Alex Vech starts from the same fact: onboarding can only help after someone downloads, so the store screenshots must sell the user’s outcome first. He studies successful apps as inspiration for a test, not as a design to copy, because copying a winner does not reproduce its revenue [vech].',
        ],
        fig: { chart: 'store-showcase' },
      },
      {
        h: 'The icon is the first thing anyone sees',
        p: [
          'In a list of search results, the icon is seen before any screenshot is read. In 14 of his 20 recorded roasts David checks it: it should say the niche at a glance, look distinctive, not resemble another brand’s icon and not look cheap or auto-generated [house-icon].',
          'His workflow starts at the small size. Write a one-sentence brief with the category, the emotion and one main symbol, generate 20 to 40 concepts, reject anything with thin lines, tiny text or clutter at 48px, check it in grayscale and in a grid of competitors’ icons, then refine three candidates on dark and light backgrounds. These are his heuristics: judge recognition at the real size, then test the clicks [david-icon].',
          'Alex Slater’s choice for QUITTR goes the same way: a simple monochrome brand with a square icon plus a wordmark, positioned as a modern self-improvement product rather than looking like the therapy-style incumbents. He presents no measured test, so treat it as positioning judgment [slater-design].',
        ],
      },
      {
        h: 'Keep the promise your ads made',
        p: [
          'Most visitors arrive with a promise already in mind, made by a video, a creator or an ad. When a video performs well but users drop between the store page and onboarding, Joseph Choi follows the promised outcome through the store page, the personalized onboarding, the trial and the payment, and checks that continuity before reaching for psychological hooks [joseph].',
          'Ernesto Lopez counts the store page and the onboarding as part of the product promise, to be checked along with the paid need and the distribution route before building [lopez]. The promise continues inside the app: the Adapty Onboarding Roaster’s fix for a first screen that loses people is to rewrite it so it confirms what the ad or store page promised [onboarding].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-promise-continuity.webp' },
      },
    ],
    takeaway: 'Know which job is failing, being found or being chosen, compare your page with the leaders at search size, and make the icon and first screenshots repeat the promise that brought the visitor.',
    sources: {
      'appmafia-aso': note('appmafia-4-4-0-aso'),
      'david-conv': doc('david-attias', 'x-archive-2013327424277062021'),
      'david-june': doc('david-attias', 'roast-2026-06-15-locate-the-funnel-problem'),
      store,
      vech: doc('alex-vech', 'dcd484e7b37db94b'),
      'house-icon': house('icon'),
      'david-icon': doc('david-attias', 'x-archive-2027715428295090305'),
      'slater-design': doc('alex-slater', 'slater-blueprint-design-positioning'),
      joseph: d('joseph-choi', 'Our video performs well'),
      lopez: d('ernesto-lopez', 'What should I validate'),
      onboarding: d('adapty-onboarding', 'Most users quit on the first screen'),
    },
    quiz: [
      { q: 'Your listing gets plenty of visitors but few installs. What does David Attias suspect first?', options: ['Too few impressions', 'Unclear screenshots or an unclear promise', 'A price that is too high', 'Missing features in the app'], answer: 1, why: 'He reads poor listing conversion as possibly unclear screenshots or an unclear promise, while low impressions call for more distribution [david-conv].' },
      { q: 'A maker tells you their app converts at roughly 6%. What should you ask before choosing a fix?', options: ['Which country it ranks in', 'How many screenshots it has', 'Whether that means store downloads or payment', 'Whether it has a preview video'], answer: 2, why: 'In his June 15 roast David asked whether the roughly 6% referred to store downloads or payment before choosing what to inspect [david-june].' },
      { q: 'What does the Cal AI comparison with the top-grossing Health & Fitness apps say about a keyword in the title?', options: ['Leaders avoid it', 'Only Cal AI does it', 'Apple forbids it', 'Most leaders do it: 13 of 19'], answer: 3, why: 'Cal AI puts “Calorie Tracker” in its title, as 13 of 19 leaders do [store].' },
      { q: 'At what size does David judge an app icon concept?', options: ['At its small real size, rejecting clutter at 48px', 'Only at the 1024px master size', 'Printed on a poster', 'Inside the app’s settings screen'], answer: 0, why: 'He rejects thin lines, microtext and clutter at 48px and optimizes recognition at actual size before testing clicks [david-icon].' },
      { q: 'Your video performs well, but users drop between the store page and the end of onboarding. What does Joseph Choi inspect first?', options: ['Whether the video needs a trending sound', 'Whether the promised outcome carries through the store page, onboarding, trial and payment', 'Whether the icon should be round', 'Whether to cut the price in half'], answer: 1, why: 'He follows the promised outcome from content through the store page, onboarding, trial and payment, and checks continuity before psychological hooks [joseph].' },
    ],
  },

  {
    id: 'title-subtitle-keywords',
    title: 'Title, subtitle and keywords',
    summary: 'Lead with a name people can type, give every subtitle character a new keyword, leave competitors’ names out and measure how much search really brings.',
    minutes: 7,
    intro: 'Search is how people who already know what they want find an app. Your title, subtitle and keyword field decide which searches can show yours. They are short, so every word has to earn its place, and some common habits either waste them or break Apple’s rules.',
    sections: [
      {
        h: 'A brand name first, then one or two keywords',
        p: [
          'David Attias’s rule, in 10 of his 20 roasts: the title is a distinctive brand name people can find after hearing it, followed by one or two keywords; the other keywords go in the subtitle [house-title-shape]. A name heard in a video only helps if typing it brings up your app.',
          'The leaders use the space they have. In the Cal AI comparison, its title and subtitle use 44 of 60 characters where the top-grossing Health & Fitness apps use 53, and 13 of 19 leaders put a keyword in the title [store]. Characters you leave empty are searches you cannot appear in.',
        ],
      },
      {
        h: 'Never spend a character twice',
        p: [
          'In 11 of 20 roasts David flags the same waste: a keyword repeated between the title and the subtitle. The repeat uses characters that could carry another keyword [house-no-repeat].',
          'Then choose the words themselves. In 6 of 20 roasts he asks for keywords people actually search and a new app can win, avoiding crowded terms and other apps’ brand names [house-keywords]. Adam Lyttle’s answer for a crowded category starts the same way: find a narrow search intent and a product improvement grounded in real source material, rather than generated filler [lyttle].',
        ],
      },
      {
        h: 'Find the words your users type',
        p: [
          'The words that matter are the ones users type, not the ones you use internally. A 2026 synthesis of Thomas Petit’s public Apple Ads work orders keyword research like this: your own brainstorm with an LLM, competitors’ names and keywords, ASO tools, the search terms Apple reports, Apple’s suggestions, then web keyword tools. It also mines competitors’ reviews for users’ own words, and puts intent before volume [petit-keywords].',
          'The same source points out a useful side effect of search ads: when Apple matches your ad to off-topic searches, it shows how Apple classifies your app, which is a metadata problem to fix in the listing [petit-keywords]. Ranking weights and metadata limits also change, so the App Mafia course asks you to check Apple’s current requirements before editing your metadata [appmafia-aso].',
        ],
      },
      {
        h: 'Competitor names: a common habit Apple’s rules forbid',
        p: [
          'Some successful founders fill the keyword field with competitors’ brands. Alex Slater does, comma-separated without spaces, for example Skyscanner and Google Flights for the app Rift, and his QUITTR ranked first for its main search when few apps existed [slater-aso]. It is tempting, because people search for the apps they already know.',
          'Apple’s guideline 2.3.7 says not to pack metadata with trademarked terms or popular app names, so this course does not recommend it, and a claim such as being cheaper than a named competitor needs proof [slater-aso]. David’s own rule points the same way: target searches you can win and avoid other apps’ brand names [house-keywords].',
        ],
      },
      {
        h: 'Search is one channel, not the whole store',
        p: [
          'Apple used to claim that 65% of App Store downloads happen right after a search. It dropped that claim in 2026, and Thomas Petit shared Sensor Tower estimates for 31 top US Apple Ads advertisers: 26.5% of their installs came from organic search, 24.3% from Apple Ads, 29.7% from paid channels outside search and 15.8% from web referrals [petit-sources].',
          'Small apps can look very different. endy, a solo founder with a golf app and no ad budget, reports that 80% of his downloads come from App Store search, mostly social viewers typing the app’s name plus keywords [endy]. Adam Lyttle, whose utility apps depend on ASO, wrote recently that this approach is not as viable anymore [lyttle-recent]. Measure where your own installs come from before deciding how much time keywords deserve.',
        ],
        fig: { visual: '/research/thomas-petit-x/ios-install-sources.webp' },
      },
    ],
    takeaway: 'Lead the title with a brand name people can type, add one or two keywords, never repeat a word in the subtitle, leave competitors’ names out, and measure how much of your traffic search really brings.',
    sources: {
      'house-title-shape': house('title-shape'),
      store,
      'house-no-repeat': house('no-repeat'),
      'house-keywords': house('keywords'),
      lyttle: d('adam-lyttle', 'Can I build a useful app in a crowded category'),
      'petit-keywords': doc('thomas-petit', 'thomas-asa-keywords'),
      'appmafia-aso': note('appmafia-4-4-0-aso'),
      'slater-aso': doc('alex-slater', 'slater-blueprint-aso-keywords'),
      'petit-sources': note('thomas-petit-x-ios-install-sources'),
      endy: note('endy-golf-app-organic-funnel-2026-11-19'),
      'lyttle-recent': doc('adam-lyttle', '0e59c03acfcfbdaa'),
    },
    quiz: [
      { q: 'What should an App Store title contain, according to David’s roast rule?', options: ['As many keywords as fit, with no brand', 'Only the brand name', 'A distinctive brand name, then one or two keywords', 'The main competitor’s name'], answer: 2, why: 'In 10 of 20 roasts: a distinctive brand name people can find after hearing it, then one or two keywords; the rest goes in the subtitle [house-title-shape].' },
      { q: 'Your title is “Fit Coach” and your subtitle starts with “Coach for busy people”. What is wrong?', options: ['The keyword “coach” is repeated, wasting characters', 'The subtitle is too short', 'Titles cannot have two words', 'Nothing: repeating a word boosts ranking'], answer: 0, why: 'A keyword repeated between title and subtitle wastes characters that could carry another keyword [house-no-repeat].' },
      { q: 'Why does this course advise against competitors’ names in your keyword field?', options: ['They have no search volume', 'Apple charges extra for them', 'They only work on Android', 'Apple’s guideline 2.3.7 says not to pack metadata with trademarked terms or popular app names'], answer: 3, why: 'Alex Slater does it, but Apple’s guideline 2.3.7 says not to pack metadata with trademarked terms or popular app names [slater-aso].' },
      { q: 'What do the Sensor Tower estimates Thomas Petit shared say about search?', options: ['Search brings almost every install', 'Organic search brought about a quarter of installs, 26.5%, not 65%', 'Search brings no installs anymore', 'Only games get installs from search'], answer: 1, why: 'For 31 top US Apple Ads advertisers, organic search was 26.5% of installs, and Apple dropped its claim that 65% of downloads follow a search [petit-sources].' },
      { q: 'Apple shows your search ad on searches unrelated to your app. What does that tell you?', options: ['Your bids are too low', 'Your icon is wrong', 'How Apple classifies your app: a metadata problem to fix', 'Nothing useful'], answer: 2, why: 'Off-topic Search Match terms reveal how Apple classifies the app, which is a metadata problem for ASO [petit-keywords].' },
    ],
  },

  {
    id: 'screenshots',
    title: 'Screenshots that sell at a glance',
    summary: 'Readable captions, one outcome per screen, a first screenshot with a claim and real proof, and the slot count and preview video run as tests.',
    minutes: 8,
    intro: 'Most visitors decide from the first screenshots without reading anything else. Screenshots are the most repeated subject of David Attias’s live roasts and of the practitioners in the Sauce library, and most of their advice comes down to one idea: show the result the user wants, so it is understood at a glance.',
    sections: [
      {
        h: 'Readable on a phone, in search',
        p: [
          'The most repeated note in David’s live roasts, in 17 of 20 sessions: screenshot text must read on a phone and in search results. Big bold captions, strong contrast, no light text on light backgrounds and no small grey subtitles [house-readable].',
          'Check it on a real device. In one July roast David liked a couples app’s screenshots on the web, then found their small, low-contrast text unreadable on his phone [david-july]. Make the phone frame big and straight so the app inside stays legible, a note he gives in 4 of 20 sessions [house-frame], and look at how your screenshots line up in the search preview, as Connor Burd does [burd-preview].',
          'Readable is the floor; premium is the goal. In 10 of 20 sessions David asks for a set that looks premium, with real photos or real-looking people instead of emoji, flat icons or slides that look like a presentation [house-premium]. Alex Slater adds that spelling mistakes, default symbols, small default text and an obviously vibe-coded look reduce willingness to pay [slater-design].',
        ],
      },
      {
        h: 'One outcome per screen, not a feature list',
        p: [
          'In 11 of 20 roasts David asks for one big title per screenshot that states the outcome for the user, not the feature, and cuts the rest of the text [house-one-title]. For a habit tracker whose screenshots showed changing colors and a filling grid, his advice was to say what the habit helps the user accomplish, without promising health or financial transformations the app cannot back [david-habit].',
          'Cal AI’s sequence is a clean example: a photo of a plate becomes a calorie estimate, then daily tracking and longer-term progress, so the core result is clear in four screens. The case study’s revenue growth cannot be credited to these screenshots, but the order shows how to tell a result instead of listing features [calai].',
          'Then check that strangers understand it. Hannah Parvaz showed an audio journalism app’s vague screenshots to people outside the team and asked what the app did: about 20% understood. She edited and retested until about 90% did, and reports that conversion, activation and retention improved after release [gg-aso].',
          'His October 2026 design live gives three rewrites to borrow the logic from: not “subscription tracker” but “stop paying for what you no longer use”; not “meal planner” but an answer to “what do we eat tonight?”; not an AI room-decoration app but “see the result before buying the furniture” [david-shots].',
        ],
        fig: { visual: '/research/app-case-visuals/cal-ai-product-promise.webp' },
      },
      {
        h: 'The first screenshots: promise, proof, mechanism',
        p: [
          'David gives the first three screenshots three jobs: the promise, the proof, then the mechanism; later screens answer objections, add genuine proof and cover edge cases. Write short concrete headlines first, with one message and one focal point per slide and a continuous transformation story [david-ppm].',
          'For screenshot 1, his roast rule in 10 of 20 sessions is the app name, one bold claim and proof such as stars, a ratings count or downloads; a feature label is not a claim [house-first-claim]. The proof must be real: in 5 of 20 sessions he flags pages that say “free” when the app is paid, users when they mean downloads, or ratings they do not have [house-honest].',
          'In the same live he checks the search page itself: only the first three screenshots show there, so small cards inside them become unreadable, and if those three don’t say what the app is, a muscle tracker can read as a card game. A before-and-after also needs a visibly different “before” [david-shots].',
        ],
      },
      {
        h: 'Ten slots and a preview video: run them as tests',
        p: [
          'Two of David’s rules are worth testing rather than copying. In 11 of 20 roasts he asks you to use all ten screenshot slots with one benefit per screen [house-ten], and in 12 of 20 he asks for a 10 to 15 second preview video that shows three or four features at most [house-video]. They are a practitioner’s judgment, not measured lifts.',
          'Other practitioners weigh the slots differently. A 2026 synthesis of Thomas Petit’s Apple Ads work says to spend design effort on screenshots 1 to 6: when your brand ad and your organic result appear together, the ad shows screenshots 1 to 3 and the organic listing shows 4 to 6, so those must work alone, and a preview video takes one of the slots [petit-brand]. endy, a solo founder, reports that adding a preview video raised his downloads at the same reach, from a few weeks of his own data [endy].',
          'So test them like any other change: one material difference, a primary metric and a guardrail, and no winner declared after one good day. David’s own targets for test length are heuristics; your traffic decides how confident you can be [david-ppm].',
        ],
      },
    ],
    takeaway: 'Make every caption readable on a phone, give each screenshot one outcome, open with promise, proof and mechanism, and test the slot count and a preview video instead of assuming they help.',
    sources: {
      'david-shots': doc('david-attias', 'live-2026-10-22-store-screenshot-copy'),
      'house-readable': house('readable'),
      'david-july': doc('david-attias', 'roast-2026-07-01-real-device-first-use'),
      'house-frame': house('phone-frame'),
      'burd-preview': doc('connor-burd', 'burd-store-preview'),
      'house-premium': house('premium'),
      'slater-design': doc('alex-slater', 'slater-blueprint-design-positioning'),
      'house-one-title': house('one-title'),
      'david-habit': d('david-attias', 'My habit tracker screenshots'),
      calai: note('app-case-visual-cal-ai-product-promise'),
      'gg-aso': note('growth-gems-aso-comprehension-ratings-and-custom-pages'),
      'david-ppm': doc('david-attias', 'x-archive-2026334809199636960'),
      'house-first-claim': house('first-claim'),
      'house-honest': house('honest'),
      'house-ten': house('ten-slots'),
      'house-video': house('preview-video'),
      'petit-brand': doc('thomas-petit', 'thomas-asa-brand-defense-screenshots'),
      endy: note('endy-golf-app-organic-funnel-2026-11-19'),
    },
    quiz: [
      { q: 'What is the most repeated note in David’s live App Store roasts?', options: ['Use a dark background', 'Add a preview video', 'Screenshot text must be readable on a phone and in search', 'Put the price on screenshot 1'], answer: 2, why: 'Readability comes up in 17 of his 20 recorded sessions: big bold captions, strong contrast, no small grey subtitles [house-readable].' },
      { q: 'Which caption follows the “one outcome per screen” rule for a habit tracker?', options: ['A line stating what the habit helps the user achieve', '“Colorful grid with 12 themes”', 'A list of every feature', 'The app’s version number'], answer: 0, why: 'David asks to connect the feature to the personal outcome the user wants, without unsupported transformation promises [david-habit].' },
      { q: 'Hannah Parvaz found that strangers did not understand an app’s screenshots. What did she do next?', options: ['Added more text to every screen', 'Edited and retested until about 90% understood', 'Removed the screenshots', 'Bought ads to get more traffic'], answer: 1, why: 'About 20% understood at first; she edited and retested until about 90% did [gg-aso].' },
      { q: 'What should screenshot 1 carry, according to David’s roast rule?', options: ['A list of features', 'The privacy policy', 'A settings screen', 'The app name, one bold claim and real proof'], answer: 3, why: 'In 10 of 20 sessions: the app name, one bold claim and proof such as stars, ratings count or downloads [house-first-claim].' },
      { q: 'Your brand ad and your organic result appear together in search. Which screenshots does the organic listing show?', options: ['Screenshots 1 to 3', 'Screenshots 4 to 6', 'Only the preview video', 'Screenshots 7 to 10'], answer: 1, why: 'The ad shows screenshots 1-3 and the organic listing 4-6, so those must work alone [petit-brand].' },
      { q: 'How should you treat the ten-slot and preview-video rules?', options: ['As tests with a primary metric and a guardrail', 'As Apple requirements', 'As proven lifts for every app', 'As rules to ignore'], answer: 0, why: 'They are a practitioner’s judgment, not measured lifts; test one material change with a primary metric and a guardrail [david-ppm].' },
    ],
  },

  {
    id: 'ratings-and-updates',
    title: 'Ratings, reviews and a page that stays alive',
    summary: 'Why ratings are proof, when to ask for them, what never to fake, and how updates and promotional content keep the page fresh.',
    minutes: 6,
    intro: 'Ratings are the proof every visitor checks before trusting your screenshots, and the stores look at them too. You cannot buy them honestly, but you can choose when to ask, and you can keep showing that the app is alive.',
    sections: [
      {
        h: 'Ratings are proof',
        p: [
          'Leaders carry a lot of proof: Cal AI shows 377K ratings at 4.8 stars, against a median of 450K ratings at 4.8 for the top-grossing Health & Fitness apps [store]. A new app cannot match that, but it should not look abandoned either.',
          'In 6 of 20 roasts David warns that a handful of ratings reads as “not successful yet” [house-ratings]. Ratings matter to the store as well: Dmitry Gurski credits Flo’s first million users to store promotion that rewards good apps on retention and average rating, starting from generic searches like “period tracker” [gg-featuring].',
        ],
      },
      {
        h: 'Ask at the right moment',
        p: [
          'David’s answer is to ask for a rating in onboarding, right after the user got value [house-ratings]. Lino Leighton spreads the request over moments of success: at the end of onboarding rather than early, on the 3rd, 5th and 10th app opens, and the first time the user achieves something, with the prompt firing about 10 seconds after the app opens. He says this tripled his reviews in one week, a self-reported result, and tells readers to check Apple’s guidelines before using the onboarding prompt [lino-rating].',
          'LingQ began its store work by fixing when and how often it asked for ratings. It reports about five times more reviews and an average above 4.8, up from about 4.5 to 4.6, which made its keyword work more effective [gg-aso]. Fix the prompt before you spend time on keywords.',
        ],
        fig: { visual: '/research/podcast-visuals/hannah-onboarding-trust.webp' },
      },
      {
        h: 'Never fake proof',
        p: [
          'Apple’s developer agreement prohibits fake reviews, confusing app identities and misleading or dishonest practices, including bait-and-switch pricing [apple-agreement]. A page built on borrowed proof risks much more than a bad rating.',
          'David applies the same rule to the page: never say “free” when the app is paid, users when you mean downloads, or ratings you do not have [house-honest]. When you have little proof yet, show the product working instead: he suggests a concise product demonstration in the listing to make the paid value understandable [david-july].',
        ],
      },
      {
        h: 'Keep the page alive',
        p: [
          'Leaders ship often: Cal AI was last updated 2 days before the comparison, and the median top-grossing Health & Fitness app 2 days before too [store]. A recent update is part of what a credible page shows.',
          'Promotional content works the same way. Ekaterina Gamsriegler says Mimo’s Google Play featuring started with regularly publishing promotional content, and that Apple has added something similar; Mathias Gredal Nørvig says Apple and Google told him that performance outside the store, such as TikTok content, feeds featuring [gg-featuring]. The Thomas Petit playbook adds a practical reason: keep an in-app event live so existing users still see a rich result when they search for you [petit-brand].',
        ],
      },
    ],
    takeaway: 'Ask for ratings right after a moment of success, never fake proof, and keep shipping updates and events so the page shows a living app.',
    sources: {
      store,
      'house-ratings': house('ratings'),
      'gg-featuring': note('growth-gems-store-featuring-and-quality-signals'),
      'lino-rating': doc('lino-leighton', '62c6565503f4e170'),
      'gg-aso': note('growth-gems-aso-comprehension-ratings-and-custom-pages'),
      'apple-agreement': doc('apple-reviewer', 'apple-account-agreement'),
      'house-honest': house('honest'),
      'david-july': doc('david-attias', 'roast-2026-07-01-real-device-first-use'),
      'petit-brand': doc('thomas-petit', 'thomas-asa-brand-defense-screenshots'),
    },
    quiz: [
      { q: 'When does David recommend asking for a rating?', options: ['On the very first screen, before anything', 'In onboarding, right after the user got value', 'Only after a purchase', 'Never: ratings come by themselves'], answer: 1, why: 'A handful of ratings reads as “not successful yet”, so he asks for a rating in onboarding, right after the user got value [house-ratings].' },
      { q: 'Which trigger is part of Lino Leighton’s rating-prompt timing?', options: ['The moment the app opens', 'When the user tries to cancel', 'Every single app open', 'The first time the user achieves something in the app'], answer: 3, why: 'His triggers: the end of onboarding, the 3rd, 5th and 10th opens, and the first achievement in the app [lino-rating].' },
      { q: 'What did LingQ fix before its keyword work?', options: ['The timing and frequency of its rating prompt', 'Its app icon', 'Its price', 'Its preview video'], answer: 0, why: 'LingQ started with rating-prompt timing and frequency, got about five times more reviews and an average above 4.8, which made its keyword work more effective [gg-aso].' },
      { q: 'Which practice does Apple’s developer agreement prohibit?', options: ['Asking for a rating after value', 'Fake reviews', 'Updating the app every week', 'Running in-app events'], answer: 1, why: 'The agreement prohibits fake reviews, confusing app identities and misleading practices such as bait-and-switch pricing [apple-agreement].' },
      { q: 'What does Dmitry Gurski credit for Flo’s first million users?', options: ['A celebrity endorsement', 'TV ads', 'Store promotion that rewards retention and average rating', 'A free lifetime plan'], answer: 2, why: 'He credits store promotion that rewards good apps on retention and average rating, starting from generic searches [gg-featuring].' },
    ],
  },

  {
    id: 'localization-and-custom-pages',
    title: 'Localization and custom product pages',
    summary: 'Localize where buyers already are, adapt the offer and not just the words, and send each ad or keyword theme to a page that matches it.',
    minutes: 8,
    intro: 'Once the main page works, the same page can work better for specific people: those who speak another language, and those who arrive from a specific ad or search. Localization and custom product pages adapt the page to them without starting over.',
    sections: [
      {
        h: 'Localize where buyers already are',
        p: [
          'In 13 of his 20 roasts David asks you to localize the screenshots, the title, the price and the preview video for the markets you sell in, and to make the app available there [house-localize].',
          'The order matters more than translating everything at once. A 2026 synthesis of Thomas Petit’s Apple Ads work adds long-tail and second-language keywords before new countries, then adds countries where organic users already pay [petit-scaling]. Vitaly of Adapty cites an app that localized for Brazilian Portuguese and found Brazil its top LTV country, with ASO its top channel [gg-intl]. Start where people already pay you, then test one less crowded language market.',
          'AI translation makes the opposite entry point cheap enough to try: localize broadly, then read where it lands. David Razmadze localized his paper-trading app’s listing and screenshots into 30 languages with AI and reports going from 200-300 to 2,700 monthly users in about 8 weeks with $0 on ads, Germany, Italy and India each rising from about zero to 200-400 users; screenshot A/B tests, where a green background was his biggest conversion win, and keyword research did the rest. One small self-reported case in a searchable niche, so judge it per country on installs before spending there [razmadze].',
        ],
      },
      {
        h: 'Localize the offer, not just the words',
        p: [
          'Translation is the smallest part. David paid $320 for a Ukrainian influencer video that reached 1.2M views and brought few sales, and concluded that he had misunderstood the audience [david-offer]. The lesson is to test how the local audience buys, and at what price, before buying reach there.',
          'The same goes for screenshots: David localizes market examples and imagery, not just words [david-ppm]. Prices can follow tiers too: Nick Godwin describes fast-growing apps grouping countries into three price tiers rather than tuning each one, and Kirill Potekhin reports that localized paywalls convert 27% better on average than non-localized ones, a vendor average [gg-intl].',
          'AI has made the translation itself cheap. Pieter Levels long avoided internationalizing his sites because it made the code unreadable, and now shows Hotelist in several languages with AI doing the work. He cites no result, so count it as a lower cost, not a proven lift [pieter].',
        ],
        fig: { visual: '/research/growth-gems-talks/adapty-localization.webp' },
      },
      {
        h: 'One page per ad: custom product pages',
        p: [
          'Custom product pages on iOS, and custom store listings on Google Play, let you match a page to a campaign or a need. Lauren Park reports that Headspace’s sleep listing on Google Play lifted organic conversion 26%, and Ekaterina Gamsriegler reuses what Mimo learns on paid custom pages for its organic listing [gg-aso].',
          'Vahe Baghdasaryan pairs specific-intent keywords with matching custom product pages and follows them through onboarding and the paywall [vahe]. Thomas Petit’s scaling order ends with the same step: improve relevance with a better page and custom pages matched to intent, which raises the tap-through rate and lowers the cost per tap [petit-scaling].',
          'Adapty’s 2025 Apple Ads data puts a size on it: ad groups with a custom product page got about 23% more downloads per impression, from a higher tap-through and a higher conversion. It compares apps that built pages with apps that did not, so it is not a controlled test, and Nicole Weiss of Brass Finch warns that her first matching pages cut trials 20% until the paywall kept the page’s promise [asa-cpp].',
          'Creator traffic deserves the same care. Connor Burd describes link-in-bio, keyword-triggered messages and custom product pages for the traffic a creator sent; his estimate of roughly 35K website clicks counts clicks, not installs or subscribers [burd-superwall].',
        ],
        fig: { visual: '/research/podcast-visuals/andy-audacy-message-match.webp' },
      },
      {
        h: 'Match the page to what the visitor wanted',
        p: [
          'Max Crakanthorp picks the destination of an ad from the buyer’s intent: a direct offer for a ready buyer, a short finder for someone unsure what fits, an explainer for someone whose problem is still unresolved. His case is Google Ads and websites, and he judges the choice on downstream paid outcomes, not engagement [max]. Ask the same question of each custom page.',
          'Carl Weische, whose agency builds funnels for ecommerce brands, turns that into a scaling rule he calls funnel units: once an angle has 10-20 ads running, give it its own page whose headline and first image repeat that angle’s promise, with its own target cost per acquisition. An ad with a good hook rate and click-through but a bad cost per acquisition may have the wrong page behind it, so check the match before killing it. He sets this for brands past about $1K a day of spend; for an app the page is a custom product page or a web quiz [weische-units].',
          'For your own brand, the Thomas Petit playbook runs a low-bid brand campaign so a competitor’s ad does not sit above your organic result, puts a custom page on that brand ad and designs its screens 4 to 6 for the organic slot below. In one public case a brand page with a lower ad tap rate won, because its high-contrast screen 4 sent taps to the free organic listing; it is a single reported example [petit-brand].',
          'Daniel Kwon shows the risk of a mismatch: Meta Muse’s homepage, App Store page and partner videos sell productivity, while Meta says shopping is the most common use [muse]. A page that sells what people do not come for wastes the visit.',
        ],
        fig: { visual: '/research/daniel-kwon-story-market-fit/muse-marketing-vs-usage.webp' },
      },
    ],
    takeaway: 'Localize first where buyers already pay, adapt prices and examples to each market, and send each ad or keyword theme to a page that repeats its promise.',
    sources: {
      'weische-units': note('carl-weische-funnel-units-angle-avatar-awareness-2026-12-11'),
      'asa-cpp': note('adapty-apple-ads-2026-custom-product-pages'),
      'house-localize': house('localize'),
      razmadze: note('david-razmadze-aso-localization-2026-11-24'),
      'petit-scaling': doc('thomas-petit', 'thomas-asa-incrementality-scaling'),
      'gg-intl': note('growth-gems-international-pricing-and-localization'),
      'david-offer': doc('david-attias', 'x-archive-1950459346141213061'),
      'david-ppm': doc('david-attias', 'x-archive-2026334809199636960'),
      pieter: doc('pieter-levels', '06562310775047b4'),
      'gg-aso': note('growth-gems-aso-comprehension-ratings-and-custom-pages'),
      vahe: doc('vahe-baghdasaryan', 'search-ads-economics'),
      'burd-superwall': doc('connor-burd', 'burd-superwall'),
      max: d('max-crakanthorp', 'Should my Google Ads click go to'),
      'petit-brand': doc('thomas-petit', 'thomas-asa-brand-defense-screenshots'),
      muse: visual('/research/daniel-kwon-story-market-fit/muse-marketing-vs-usage.webp'),
    },
    quiz: [
      { q: 'In which order does the 2026 synthesis of Thomas Petit’s work expand to new markets?', options: ['Every country at once', 'Long-tail and second-language keywords first, then countries where organic users already pay', 'The countries with the cheapest installs first', 'Only English-speaking countries'], answer: 1, why: 'It goes deep on long-tail and second-language keywords before adding countries, then adds countries where organic users already pay [petit-scaling].' },
      { q: 'David spent $320 on an influencer video with 1.2M views and few sales. What lesson does it teach?', options: ['Pay for bigger influencers', 'Translate the screenshots only', 'Lower the price everywhere', 'Test how the local audience buys before buying reach'], answer: 3, why: 'He attributes the few sales to misunderstanding the audience; the lesson is to test purchasing behavior and pricing in the local cohort first [david-offer].' },
      { q: 'What does Kirill Potekhin report for localized paywalls?', options: ['They convert 27% better on average, a vendor average', 'They convert worse', 'They make no difference', 'They double revenue in every country'], answer: 0, why: 'Localized paywalls convert 27% better on average than non-localized ones, an Adapty aggregate [gg-intl].' },
      { q: 'What are custom product pages for?', options: ['Changing the price for each user', 'Hiding the app from search', 'Matching a store page to a campaign, a keyword theme or a need', 'Skipping App Review'], answer: 2, why: 'Custom product pages (iOS) and custom store listings (Google Play) match pages to campaigns or needs [gg-aso].' },
      { q: 'Why might a brand custom page with a lower ad tap rate still win?', options: ['Its screen 4 sent taps to the free organic listing below', 'Apple charges less for a low tap rate', 'It held more keywords', 'It removed the icon'], answer: 0, why: 'In one reported case its high-contrast screen 4 sent taps to the free organic listing, visible only when taps were compared with view-through installs [petit-brand].' },
    ],
  },

  {
    id: 'app-review',
    title: 'Pass App Review and stay listed',
    summary: 'Accurate metadata, a reviewer who can see everything, a demo video with each submission, and the practices that get apps removed.',
    minutes: 6,
    intro: 'None of the work on your page matters if the app is rejected or removed. App Review checks the listing as well as the app, and a removal costs far more than a delay. Plan for review the way you plan for the launch.',
    sections: [
      {
        h: 'What Apple checks',
        p: [
          'Apple’s App Review Guidelines cover safety, performance, business models, design, and legal and privacy obligations. For your page, two parts matter most: the metadata must be accurate, and reviewers must be able to access the app [guidelines]. Everything the title, screenshots and description claim has to be true of the app they review.',
          'Functionality has to be clear to users and reviewers: guideline 2.5.19 names attempts to conceal undocumented features as grounds for app removal and developer-account termination [hidden]. The metadata rules apply to keywords too: guideline 2.3.7 says not to pack metadata with trademarked terms or popular app names [slater-aso].',
        ],
      },
      {
        h: 'Make the reviewer’s job easy',
        p: [
          'Adam Lyttle now records a demo video every time he submits a new app or ships a major change, and says it has substantially reduced his rejections. He gives no counts, so treat it as his own report, but a short recording of the app in use costs little [lyttle-demo].',
          'Leave time for review. Lino Leighton reported an app submitted on September 16 that was still not available on October 28, the longest review he had experienced [lino-wait]. Submit well before a launch date or a creator campaign that depends on the app being live.',
        ],
      },
      {
        h: 'Avoid what gets apps removed',
        p: [
          'A removal is much worse than a rejection. Lino Leighton recalls his app being removed from the App Store for 18 days: every subscription was cancelled, and he lost his ad momentum and influencer deals. He does not say why, so it shows the cost of a removal, not which rule caused it [lino-removal].',
          'Burak, a growth developer advocate at Adapty, lists the paywall habits that can end an account: a discount against a price you never charged, a yearly plan shown only as a weekly price, near-identical apps built to rank for other keywords, countdown timers that reset on every open, an unclear trial end and a different paywall shown to the reviewer. Only some are named termination grounds in the guidelines, such as a false price under 2.3.1(a), hidden features under 2.5.19 and repeated manipulation under 5.6; the rest are rejection risks, and Burak works for a paywall vendor [burak].',
          'David Attias is candid about his own case. On October 28, 2026 he called Stoppr’s ban deserved, and in the same thread listed secondary and abandoned-cart paywalls and deliberately absent renewal reminders. This replaces his December 2025 defense of the app; it is his reflection, not Apple’s stated reason [stoppr]. The pattern to avoid is anything that surprises a paying user.',
          'Cal AI shows the opposite: its trial screens present the trial’s value, a reminder before it expires and the billing timeline [calai-reminder]. Apple’s agreement also forbids fake reviews, confusing app identities and bait-and-switch pricing [apple-agreement].',
        ],
        fig: { visual: '/research/app-case-visuals/cal-ai-trial-reminder-sequence.webp' },
      },
      {
        h: 'If you are rejected',
        p: [
          'Start with the exact message in App Store Connect and clarify the issue there. If it stays unresolved, Apple’s guidance is to appeal, addressing the exact terms cited with relevant evidence, with one appeal per rejected or removed app that covers all the cited issues [appeal].',
          'Do not judge your case by someone else’s. Another developer’s rejected appeal does not prove yours will be rejected for the same reason: separate a founder’s account from the actual correspondence and the official rules, and look at what your own notice cites [appeal-other].',
          'A 4.3(a) spam rejection rarely says what triggered it. Cihad Turhan, an Apple developer of more than 10 years, reports a call with an App Review reviewer: the cause can sit in the metadata, the concept or the code, the reviewer could not see which, and the advice was to change the next build for real, removing generic parts as well as adding features, rather than resubmit the same binary, and to appeal only once nothing reasonable is left to change. It is one reviewer’s informal view, not Apple’s position [cihad-43].',
        ],
      },
    ],
    takeaway: 'Keep every claim on the page true of the app, attach a demo video to each submission, submit early, and never build a flow that surprises a paying user.',
    sources: {
      guidelines: doc('apple-reviewer', 'apple-review-guidelines'),
      hidden: doc('apple-reviewer', 'e348873598338880'),
      'slater-aso': doc('alex-slater', 'slater-blueprint-aso-keywords'),
      'lyttle-demo': doc('adam-lyttle', '2aa778c592e59569'),
      'lino-wait': doc('lino-leighton', '0d76ad8a23382004'),
      'lino-removal': doc('lino-leighton', '144e6f96dbbbb749'),
      stoppr: doc('apple-reviewer', 'david-stoppr-reassessment-2026'),
      'calai-reminder': visual('/research/app-case-visuals/cal-ai-trial-reminder-sequence.webp'),
      'apple-agreement': doc('apple-reviewer', 'apple-account-agreement'),
      appeal: doc('apple-reviewer', 'apple-account-appeal'),
      'appeal-other': d('apple-reviewer', 'Does another developer’s rejected appeal'),
      burak: note('burak-apple-developer-account-termination-risks-2026-11-23'),
      'cihad-43': note('cihad-turhan-apple-4-3a-spam-rejection-reviewer-call-2026-12-11'),
    },
    quiz: [
      { q: 'What does Adam Lyttle attach to each new submission or major update?', options: ['A letter to the reviewer', 'A list of competitors', 'A demo video of the app in use', 'Extra screenshots'], answer: 2, why: 'He records a demo video with every new app or major change and says it has substantially reduced his rejections, a claim he does not quantify [lyttle-demo].' },
      { q: 'Under guideline 2.5.19, what can concealing undocumented features lead to?', options: ['App removal and developer-account termination', 'A warning only', 'A faster review', 'A featured placement'], answer: 0, why: 'Guideline 2.5.19 names attempts to conceal undocumented features as grounds for app removal and developer-account termination [hidden].' },
      { q: 'Your app is rejected. What is the first step in Apple’s guidance?', options: ['Resubmit the same build straight away', 'Open a new developer account', 'Post about it publicly', 'Clarify the issue through the App Store Connect message'], answer: 3, why: 'First clarify the issue through the App Store Connect message; if unresolved, appeal with the exact cited terms and evidence [appeal].' },
      { q: 'What did Lino Leighton lose during his 18-day removal?', options: ['One day of sales', 'Every subscription, plus ad momentum and influencer deals', 'Nothing: users kept access', 'Only his app name'], answer: 1, why: 'He says every subscription was cancelled and ad momentum and influencer deals were lost during the 18 days [lino-removal].' },
      { q: 'Which practices did David list when he called Stoppr’s ban deserved?', options: ['Too many screenshots', 'A price that was too low', 'Secondary and abandoned-cart paywalls and absent renewal reminders', 'A preview video'], answer: 2, why: 'In his October 2026 thread he listed secondary and abandoned-cart paywalls and deliberately absent renewal reminders [stoppr].' },
      { q: 'Your paywall crosses out a price you never charged to show a big discount. How does Apple treat it?', options: ['As a false price, grounds for removal and account termination', 'As normal marketing', 'As a metadata typo', 'It only matters on the web'], answer: 0, why: 'Burak lists fake discounts among the habits that can end an account, and guideline 2.3.1(a) names a false price as grounds for removal and termination [burak].' },
    ],
  },
];
