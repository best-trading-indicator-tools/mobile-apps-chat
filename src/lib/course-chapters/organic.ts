import type { Chapter, DataId, LessonSource } from '../course-lessons';

// Step "organic": get your first users without ads. Nine chapters, each ending on a quiz.
// Every number in a paragraph, a right answer or a `why` appears in a source that the same text cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const visual = (url: string): LessonSource => ({ kind: 'visual', url });
const data = (id: DataId): LessonSource => ({ kind: 'data', id });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });

export const chapters: Chapter[] = [
  {
    id: 'viral-feature',
    title: 'Build a feature people want to show',
    summary: 'What a viral feature is, why people share, how to find yours before you code, how to wire sharing and referrals into the product, and how to measure it.',
    minutes: 10,
    intro: 'Before you write a single hook, give your videos something worth showing. A viral feature is a real part of your product whose payoff a stranger understands at a glance, and that your users are proud to show to the people around them. It makes every video easier to make, and it turns your users into a channel.',
    sections: [
      {
        h: 'What a viral feature is',
        p: [
          'David Attias defines it as a real feature whose distinctive payoff is visible in a short video and understood in under two seconds. The reaction he wants is surprise, then the urge to download the app and see whether it works on your own input. His examples: Cal AI turning a meal photo into a calorie estimate, Strava drawing a recorded run on a map, and RizzGPT reading a Tinder conversation to suggest a reply [aha].',
          'In his October 15, 2026 live he explains why it matters more than ever: building an app has become technically easy, so a good niche is no longer enough. The app needs a “magic” feature that a video shows so clearly that viewers react even if the creator says nothing. Text and chat features do not qualify: it must be visual and beautiful [magic].',
          'What does not qualify: a generic streak, community or panic-button screen is a weak opener for a cold audience [aha]. In his October 2026 live on viral design he adds that leaderboards, communities and AI chats are overdone now, and that the apps that broke through did it with a new, beautiful feature [identity].',
        ],
        fig: { visual: '/research/viral-feature-examples/strava-recorded-run-map.webp' },
      },
      {
        h: 'People share what says who they are',
        p: [
          'Nobody shares to help your app. David says people share because they identify with what the screen shows and want to show it off: a lifter shares a workout to tell friends he is someone who trains, and Spotify Wrapped spreads because people are proud of their taste. A viral screen is one a user wants to show parents, a partner or friends because it is beautiful or cool [identity].',
          'Hunter Isaacson adds a social test: people avoid sharing apps that make them look weird. He credits NGL’s more than 300 million downloads to letting users look socially accepted; that causal link is his assertion, not a measured result [ngl].',
          'Wins work the same way. CardPointers designs its wins, a premium redemption or a $100 saving, as screenshots users brag about in communities [moment]. For private niches, such as a religion app, David says not to make private information shareable: look at what the top-earning apps in that niche let people share instead, such as quotes or positive affirmations [identity].',
          'A streak shows the limit. David’s STOPPR streak counter, built in April 2025, gave friends a personal achievement to recognize [streak], but his later advice is not to lead a video for strangers with a streak [aha]. Between friends, pride travels; in a cold feed, only a payoff a stranger understands does.',
        ],
      },
      {
        h: 'Find yours before you write code',
        p: [
          'David’s method is a prompt: describe the app, who it is for, its current features, prices and technical stack, and ask the smartest AI model you have for three visual, shareable feature ideas. Not every idea is good, but he says some of the ones you try will be very good [identity]. His published sound-off version scores ten candidates on visual impact, silent clarity, personal appeal, monetization fit and feasibility, and cuts any candidate below 7/10 for silent clarity [soundoff].',
          'The same prompt sets timing targets: the opening should show a change in about two seconds, and the user’s action should give a result in under ten seconds. It asks for an 8–15-second storyboard and five prototype hooks to test before any code is written. These are design heuristics, not measured virality [soundoff].',
          'Borrow mechanics across niches. David suggests adapting a proven payoff to a new audience, such as a walking map for dogs [aha]. Joseph Choi gives the same advice: not every app has a ready viral idea, so reverse-engineer what makes a good TikTok moment and build it as a feature [moment].',
          'Keep the feature tied to what people pay for. The prompt checks the connection to the paid value, with a blurred preview or one free try as two ways to test it [soundoff], and Hevy’s Guillem Ros never put a paywall on a viral moment, because that is how new users arrive [hevy].',
        ],
      },
      {
        h: 'Wire the share into a loop',
        p: [
          'A share is only the first step of a loop. App Mafia’s viral design lesson separates explicit loops, where someone is asked to follow a link or accept an invite, from implicit loops, where an exported image or video is recognizable through its branding. NGL’s loop ran from a friend’s shared link to sending a message, getting your own link and sharing the replies [loops].',
          'Small details change how often people share. Alex Slater says adding text and a highlight above the share buttons raised his product’s K-factor, without giving numbers [slater]. Fitbod builds sharing on its core hook: a shared workout rescales for the person who receives it, and guest passes give three free workouts. In a 2021 survey, 83% of its active subscribers said they had referred someone, a self-reported figure [fitbod].',
          'Make the invitation survive the install. David built a Locket-inspired STOPPR widget that shares a no-sugar streak with accountability partners: a friend who has the app opens the link straight into the widget, while a new recipient goes to the store and a deferred link restores the invitation after install. He reported no invite or install counts [widget].',
        ],
        fig: { visual: '/research/app-case-visuals/robinhood-referral-sharing.webp' },
      },
      {
        h: 'Referral programs: a helper, not the engine',
        p: [
          'A paid referral program rarely carries growth on its own. Alex Ross reports referrals at about 2% of his app’s growth against 10% from word of mouth, which comes from a product people want to share [referrals]. Jon Yongfook’s referral credit had no noticeable effect on his first 25 paying customers [yongfook].',
          'The reward depends on your price. Phil Carter says cash incentives work for high-priced subscriptions, while at Quizlet’s $10–20 a year there is too little margin, so lean on the good feeling of sharing or non-cash perks. Wise cares most about giving the invited friend free use, and The Way gives invited friends extra free sessions [referrals]. Alex Vech lists apps that reward invites with free Premium, extra credits or, at RIZZ, $5 cash when the referred friend pays [vech].',
          'Referrals follow a power law, so give your few super-referrers direct attention, and read referral rates by how long users have been around, since long-time users have already invited their networks [referrals]. Aaron Paul adds a 2026 twist: his app’s 3-friends referral barely moved conversion, but it got users commenting about it under the videos. He argues that the K-factor that matters in consumer apps is now the one of the video about your app [aaron].',
        ],
      },
      {
        h: 'Measure the moment and the habit separately',
        p: [
          'Joseph Choi’s Cal AI example separates two jobs: the photo scan creates the viral moment, but daily calorie tracking is what keeps people [moment]. The Sauce synthesis of David’s posts gives each its own number: installs per thousand views for the viral part, and D30 retention for what users build and keep [mix].',
          'Track every step of the loop, from the share to the recipient’s action, their activation and their own next share, rather than treating raw downloads as proof that a loop exists [loops]. And prepare for the spike: David says virality cannot be forced, but the onboarding and the product should be ready when a video suddenly sends downloads [ready].',
          'Price can serve the loop too. George Lampropoulos says he priced Wrestle AI for mindshare rather than the highest revenue per user, and reports an extra $20k a month in December and January, largely from K-factor and word of mouth [george].',
        ],
      },
    ],
    takeaway: 'Build one visual feature a stranger understands in two seconds and a user is proud to show, keep it outside the paywall, wire the share into a loop that survives the install, and measure installs per view separately from retention.',
    sources: {
      aha: doc('david-attias', 'x-2116883958969651638'),
      magic: doc('david-attias', 'live-2026-10-15-magic-feature-copy-stack'),
      identity: doc('david-attias', 'live-2026-10-22-identity-sharing'),
      ngl: doc('hunter-isaacson', '8c1f6a16deb93ff8'),
      moment: note('growth-gems-viral-hooks-and-core-retention'),
      streak: doc('david-attias', 'x-1912196983671971961'),
      soundoff: doc('david-attias', 'sound-off-feature'),
      hevy: doc('guillem-ros', 'd4488736b0420ab6'),
      loops: note('appmafia-2-x-viral-app-design'),
      slater: doc('alex-slater', 'dc293e7ac60a6aaa'),
      fitbod: doc('jesse-venticinque', '4ea2db5c6dbdb589'),
      widget: doc('david-attias', 'x-1925620652888740221'),
      referrals: note('growth-gems-referral-programs-realistic'),
      yongfook: doc('jon-yongfook', 'yongfook-first-customers'),
      vech: doc('alex-vech', '753ac366e64dce48'),
      aaron: doc('aaron-paul', 'e0203e05df3aaad2'),
      mix: note('feature-choice-viral-aha-or-build-it-yourself'),
      ready: doc('david-attias', 'x-archive-1918006513697701989'),
      george: doc('george-lampropoulos', '1e8f8a7b6d685f3e'),
    },
    quiz: [
      { q: 'What is David Attias’s definition of a viral feature?', options: ['A leaderboard where friends compete', 'A real feature whose payoff a stranger understands in a short video in under two seconds', 'A daily streak counter', 'An AI chat that can answer anything'], answer: 1, why: 'He defines it as a real feature whose distinctive payoff is visible in short-form video and understood in under two seconds; a generic streak or community screen is a weak opener [aha].' },
      { q: 'Why do people share a screen from an app, according to David?', options: ['To help the founder grow', 'Because it says something about who they are', 'Because the app asks them to', 'To earn a reward'], answer: 1, why: 'People share because they identify with the action shown and want to show it off, like a lifter sharing a workout [identity].' },
      { q: 'You build a religion app. What should your shareable feature avoid?', options: ['Being visual', 'Using quotes', 'Making private information shareable', 'Being free'], answer: 2, why: 'For private niches he says not to make private information shareable, and to look at what the top-earning apps in that niche let people share [identity].' },
      { q: 'Alex Ross compared referrals with word of mouth in his app. What did he find?', options: ['Referrals drove most of the growth', 'Referrals about 2% of growth, word of mouth about 10%', 'Both brought nothing', 'Word of mouth only started after a referral program'], answer: 1, why: 'Referrals were about 2% of growth against 10% from word of mouth, which comes from a product people want to share [referrals].' },
      { q: 'Your subscription is cheap. Which referral reward fits, according to Phil Carter?', options: ['Large cash payments', 'Non-cash perks or the good feeling of sharing', 'A lifetime plan for every referrer', 'No sharing at all'], answer: 1, why: 'Cash incentives work for high-priced subscriptions; at low prices there is too little margin, so lean on non-cash perks or the good feeling of sharing [referrals].' },
      { q: 'How do you judge a viral feature apart from what keeps users?', options: ['By total likes', 'By installs per thousand views, with D30 retention for what users build and keep', 'By the number of comments', 'By total downloads only'], answer: 1, why: 'The viral part is measured by installs per views, and what users build and keep by D30 retention [mix].' },
    ],
  },

  {
    id: 'hooks-first-seconds',
    title: 'Hooks: win the first seconds',
    summary: 'Why the opening decides a video’s fate, how to write a hook that is clear, surprising and true, and how to test hooks instead of guessing.',
    minutes: 9,
    intro: 'Every short video is judged twice: first by a stranger’s thumb in the feed, then by whether your app keeps the promise. This chapter is about the first judgment. The opening line, the first frame and the question you plant in the first seconds decide whether anyone ever sees your product [hook-curve][ernesto-hooks].',
    sections: [
      {
        h: 'Why the opening decides the rest',
        p: [
          'Matt Epstein draws two retention curves: a strong hook keeps most viewers past the opening, a weak one loses them almost at once, and the gap never closes afterwards. The curves are a concept, not measured data, but the lesson holds: the title, the thumbnail and the first visuals must quickly deliver the promise that made someone stop [hook-curve][epstein-hook].',
          'On TikTok, yanme argues that every new video gets a small cold-start test whatever the size of the account, which he estimates at up to about 300 views, and that only videos that hold this first audience are pushed further. The figure is his back-of-envelope estimate, not TikTok data, yet it explains why a slow opening wastes the post [yanme-cold].',
          'Ayo O’s reverse engineering of the TikTok app points the same way: he reports on-device predictions for skipping, finishing and liking, and fresh recommendations when a skip is predicted. Treat it as his claim, not as official ranking weights. The practical test stays the same: a clear opening, a video that makes sense on mute and a payoff that really arrives [ayo].',
        ],
        fig: { visual: '/research/founder-visuals/matt-strong-weak-hook.webp' },
      },
      {
        h: 'Name the subject, then add a surprise you can deliver',
        p: [
          'Ernesto Lopez’s writing skill lists four ways a hook fails: the introduction comes too late, the words need decoding, the topic has nothing to do with what the viewer needs, or the promise is clear but dull. His fix is to name the subject immediately, then add a truthful contrast, question or surprising detail, and to draft five openings before choosing one [ernesto-hooks].',
          'The first frame has to work with the sound off: open on a meaningful action or result, keep one focal point and use short hook text. His target of clarity in under two seconds and about eight words of on-screen text are production habits, not laws. David Attias holds the feature you show to the same bar: one real interaction whose payoff a stranger understands in under two seconds [ernesto-hooks][attias-aha].',
          'Briar Cochran explains why words like “disgustingly” or “lethal” stop people: they are unexpected in a category where most titles are plain, and they signal an extreme. His condition is the part most creators skip: you have to deliver. Promise “insanely lethal tactics” for a morning routine, then say drink water, and you have spent the viewer’s trust [briar-words].',
          'Look at how the most-viewed app videos of recent weeks open: a reaction (“WHAT is my Husband’s alarm”), a call-out to one group (“All medical students, ATTENTION”), a bare list of names. None of them opens on the app’s name. Read them before you write your own [hooks].',
        ],
        fig: { chart: 'hook-wall' },
      },
      {
        h: 'Hook the right viewer, not every viewer',
        p: [
          'Victor Guo’s rule: a hook that pulls the wrong audience produces views that mean nothing. For a video meant to convert, he calls out only qualified users in the first line (“if you’ve used ChatGPT in the past seven days, you need to watch this”) and adds a low-risk promise, such as how fast it is to set up. Broad awareness videos get contrast, a twist and stakes instead [victor-hook].',
          'Julia Pintar asks the same of app UGC: make the intended viewer and their situation recognizable in the opening words, so the right person feels the video was made for them, then tie that sense of belonging to a benefit the product really delivers [julia-belong].',
          'Personal-brand accounts show how strong a recognizable type of person can be. In Martin Wang’s log of one creator’s 100 Reels, 21 opened with “There’s a rare breed of person who is both…” followed by a virtue and a lovable flaw, and they took 60.3% of all views. It is one account, and the hook is tangled with a series, so test the idea on your own audience instead of trusting the number [martin-rare].',
        ],
        fig: { visual: '/research/martin-wang-creative-mode/hook-patterns-share-of-views.webp' },
      },
      {
        h: 'Keep them after the hook',
        p: [
          'For every hook, Briar Cochran wants two answers written down: what is the viewer asking themselves after the first three seconds, and when do you answer it? Curiosity is a withheld payoff, but forced curiosity (“wait to the end for the best one”) burns trust, and the detour between question and answer has to be real context, not filler [briar-loop].',
          'He also says many videos lose viewers around the 40% mark and puts a re-hook there, such as “But here’s the part that took me too long to figure out”. Ernesto Lopez’s pack suggests a fresh reason to keep watching every 5–8 seconds. Both are style targets: open your own retention graph, find where it bends, and place a new question there that the next part really answers [briar-rehook][ernesto-retention].',
          'A better hook rate is not automatically a better business. In Adapty’s Q3 2026 Meta data, apps in the middle third for hook rate (about 28%) had the cheapest day-7 payers at $45, while the top third (about 34%) paid $58. Paid ads are another channel, but the lesson carries over: judge a hook by who it brings in, not only by how many people stop [meta-hooks].',
        ],
        fig: { visual: '/research/adapty-meta-q3-2026/hooks.webp' },
      },
      {
        h: 'Test hooks instead of guessing',
        p: [
          'Jonny UGC’s system takes luck out of the comparison: every creator films the same small set of hooks for a week, so ten creators produce 60 videos and each hook gets about ten data points. A hook that flops for ten different creators is dead. Then he freezes the winning hook and tests new bodies, demos and calls to action behind it [jonny].',
          'Alexis Hedley starts from App Store reviews: find the top three problems in “I downloaded this because…” reviews, break down five winning videos in that space (the opening line, the first three seconds, when the product appears) and film three versions of the best format with new hooks, judged on downloads rather than views [alexis-research].',
          'With fewer creators, change one thing at a time. When posts stall, Dawson Gibbs keeps the creator, the offer and the demo fixed and changes only the first two seconds, then compares where viewers leave and what they do in the app. Zach Rance borrows the audience’s own words: the most-liked comment under an outlier video in your niche often makes your next hook [dawson-stall][zach-comment].',
          'Experts disagree on how tightly to script hooks. Hector Serrano, who runs creators for paid ads at Wispr Flow, says mandated hooks demotivate creators and that look-alike ads tire faster; Jonny’s fixed hook set is a method for organic hook discovery. Fix the hooks while you are still learning what works, and give experienced creators more room once you know [hector-briefs][jonny].',
        ],
      },
    ],
    takeaway: 'Name the subject in the first frame, hook the viewer you want rather than everyone, deliver what the hook promises, and test several hooks on the same body before you decide.',
    sources: {
      'hook-curve': visual('/research/founder-visuals/matt-strong-weak-hook.webp'), 'epstein-hook': note('matt-epstein-video-hook-visuals'),
      'yanme-cold': note('yanme-tiktok-cold-start-more-posts'), ayo: note('ayo-tiktok-reverse-engineering-2026-11-03'),
      'ernesto-hooks': note('ernesto-viral-video-skills-hooks'), 'ernesto-retention': note('ernesto-viral-video-skills-retention'),
      'attias-aha': d('david-attias', 'What makes a feature worth showing'), 'briar-words': note('briar-cochran-unexpected-extreme-words-in-hooks-deliver-on-them'),
      hooks: data('hooks'), 'victor-hook': note('victor-guo-content-goals-hook-structure-execution-2026-11-17'),
      'julia-belong': d('julia-pintar', 'How can our UGC opening make'), 'martin-rare': note('martin-wang-rare-breed-hook-virtue-plus-flaw'),
      'briar-loop': note('briar-cochran-curiosity-open-loops-and-bridging-to-an-offer'), 'briar-rehook': note('briar-cochran-rehook-at-the-40-percent-mark'),
      'meta-hooks': note('adapty-meta-q3-hooks'), jonny: note('jonny-scales-ugc-hook-testing-system-2026-11-17'),
      'alexis-research': note('alexis-hedley-ugc-research-process-parrot-2026-11-20'), 'dawson-stall': d('dawson-gibbs', 'My creators’ videos keep stalling'),
      'zach-comment': note('zach-rance-outlier-top-comment-as-hook'), 'hector-briefs': note('hector-serrano-open-briefs-creative-diversity'),
    },
    quiz: [
      { q: 'According to Victor Guo, what is wrong with a hook that pulls in everyone for a video meant to convert?', options: ['It is too expensive to film', 'Its views mean little, because most viewers are not potential users', 'Platforms penalize broad hooks', 'It makes the video too long'], answer: 1, why: 'A hook that pulls the wrong audience produces views that mean nothing; for conversion, call out qualified users in the first line [victor-hook].' },
      { q: 'What condition does Briar Cochran set for using an unexpected, extreme word in a hook?', options: ['It must be a trending word', 'It must only appear in the caption', 'The video has to deliver on it', 'It must come after the first re-hook'], answer: 2, why: 'The wording interrupts the scroll, but you have to deliver: ordinary tips behind an extreme promise spend the viewer’s trust [briar-words].' },
      { q: 'Your reel loses viewers about halfway through. What do Briar Cochran and Ernesto Lopez suggest?', options: ['Cut the video at the halfway point', 'Repeat the opening hook at the end', 'Add louder music', 'Place a re-hook where the curve bends, with a question the next part answers'], answer: 3, why: 'Briar puts a re-hook where retention drops, often near the 40% mark; Ernesto treats the middle as a series of fresh reasons to keep watching [briar-rehook][ernesto-retention].' },
      { q: 'In Adapty’s Q3 2026 Meta data, which hook-rate third had the cheapest day-7 payers?', options: ['The middle third', 'The top third', 'The bottom third', 'All three cost the same'], answer: 0, why: 'The middle third (about 28% hook rate) paid $45 per day-7 payer, against $58 for the top third: hook rate alone does not predict payer cost [meta-hooks].' },
      { q: 'Why does Jonny UGC have every creator film every hook during the first week?', options: ['Platforms reward identical videos', 'Each hook gets several data points, so creator differences stop deciding the result', 'It saves filming time', 'Creators prefer not to write hooks'], answer: 1, why: 'With ten creators on the same hooks, each hook gets about ten data points, so a hook that flops for all of them is dead whoever filmed it [jonny].' },
      { q: 'What should the first frame of an app video do, according to Ernesto Lopez?', options: ['Show the app logo', 'Show the App Store page', 'Communicate on mute, opening on a meaningful action or result', 'Stay dark to build suspense'], answer: 2, why: 'The visual opening should work on mute: a meaningful action or result, one focal point and short readable hook text [ernesto-hooks].' },
    ],
  },

  {
    id: 'formats-that-work',
    title: 'Video formats that work for apps',
    summary: 'Talking heads, slideshows, product demos, founder-led and AI story videos: what each is good for, and how to borrow a format without copying it.',
    minutes: 10,
    intro: 'You do not need to invent a format. A handful of them carry most app videos: a person with a problem talking to camera, a cheap slideshow, a demo where the product is the show, and the founder speaking for themselves. Pick the one that fits your product and budget, then make it yours [kwon-screen][victor-formats].',
    sections: [
      {
        h: 'A person with a problem: talking head and UGC',
        p: [
          'Daniel Kwon, who reports three viral app exits, still calls the talking head the highest-expected-value format and says to start there. In an earlier video he cited a third-party study of 4.5M TikToks in which talking-head videos converted best and the type of creator mattered about twice as much as the format [kwon-screen][kwon-smf].',
          'Julia Pintar describes the same shift at Playkit: away from very high volume, long text and vague product reveals, toward stronger creators, tighter briefs and lightly edited talking videos with a clear next action. Lower reach, she says, can still convert better. Andrew Shin’s food-brand campaign was 99% talking head with a spoken product mention; he says text-on-screen videos can go bigger, but conversion drops once a video stops being about the product [julia-state][andrew-paleo].',
          'Julia’s SHOW structure gives every talking video a spine: a specific problem in the first 3 seconds, how the product answers it, the outcome in the creator’s life, and where to get it [julia-show].',
          'The silent variant drops the talking entirely: a real creator reacts to camera without a word, a text hook sits on screen from frame 1, and the app demo comes around second 3 or not at all, in 8 to 12 seconds. Daniel Hangan, who sells the reaction clips he describes, reports client cases such as 6.7M views in 6 weeks from 16 clips and 5M views with 50k installs for a gym app, and says three clients tried AI-generated faces (about $0.83 a video versus $5 to $13 for a real clip) and went back to real ones after flat reactions and falling click-through: the believable face is what earns the view. All figures are his own case-studies page, so treat them as a vendor’s self-reported evidence [hangan-silent].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/state-of-ugc.webp' },
      },
      {
        h: 'Slideshows and carousels: cheap, fast, testable',
        p: [
          'Photo slideshows cost almost nothing to make, which is why solo founders post them in volume. Matheus Gobbi reports 100M+ organic TikTok views from carousels and 150K mostly organic downloads for his fitness app (self-reported). His hook template is a list of 5–7 things that lead to a result, written in the first person, about a real situation rather than a feature, with a second line in parentheses [matheus].',
          'Inside his carousels the app appears around slide 4 as a real screenshot in use, the turning point of the story, never as an App Store page, and the last slide carries no pitch. yanme’s cheapest winner cost $0.12: a remixed image, a staged chat that sets up the problem, another image, then the punchline. Label a staged chat as a dramatization: it must never pass for a real customer message [matheus][yanme-slides].',
          'Where to show the app is contested. endy, a solo golf-app founder, keeps it on the last slide as part of the story and reports that two mid-carousel calls to action dropped one post from about 2K to 500 views; Matheus places it mid-story; Julia Pintar’s Where step tells talking UGC to say exactly where to get the app. Test the placement on your own posts instead of picking a side [endy][matheus][julia-where].',
          'Carousels earn views cheaply but convert at low rates: Matheus cites practitioners who estimate about one download for every two thousand views. So he optimizes each post for views and judges a format by its total downloads, not post by post [matheus].',
        ],
        fig: { visual: '/research/matheus-gobbi-carousel-distribution/tiktok-results-two-accounts.webp' },
      },
      {
        h: 'Make the product the content',
        p: [
          'The strongest app videos show the product doing something a stranger wants to try. David Attias looks for a visible input-to-result transformation that feels personal and takes little effort, and he prototypes that demonstration and tests hooks on it before building the full feature [attias-silent].',
          'Daniel Kwon puts it as a rule of thumb: the more visual the product’s mechanism, the more the product becomes the content. Short Form Savages points to a creator whose product itself supplied the entertainment and the payoff: film one distinctive action in your own app with a visible outcome [kwon-smf][ninaroamy].',
          'Matt Gittleson’s check works the other way: could you remove the product without changing the story? If yes, the video can go viral and still bring no business. And do not over-polish: Hector Serrano says some of the ugliest long vertical screen recordings were among Wispr Flow’s best-performing paid ads [gittleson][hector-briefs].',
        ],
        fig: { visual: '/research/viral-feature-examples/brickit-bricks-to-build.webp' },
      },
      {
        h: 'A feature that sells without a word',
        p: [
          'David Attias sets the bar in his October 15, 2026 live: now that building an app is easy, a good niche is not enough. The app needs one “magic” visual feature that a short video shows so clearly that viewers react even if the creator says nothing. Text and chat features don’t qualify [david-magic].',
          'His examples are the ones that launched categories: Cal AI’s meal-photo scan, Umax’s face rating, Strava’s route map and Locket’s partner widget. The first app with such a feature gains most, and copiers can still do well early in a trend. He also calls slideshows the most scalable format, because an AI agent can make and post them across many accounts [david-magic].',
        ],
      },
      {
        h: 'Founder-led: you, a phone and an opinion',
        p: [
          'If you have no creators yet, start with yourself. Zach Rance’s low-effort format: talk to the front camera for about 45 seconds, put a text hook above your head and auto captions below your chin, and post. The low effort is in production, not in the idea: the topic must be one people care about, the script simple and the opinion clear [zach-yap].',
          'What you talk about matters more than polish. Martin Wang logged one creator’s 100 most recent Reels: the 48 that described a recognizable type of person took 95.4% of the views, while tips and pep talks barely registered. He says the format suits a person talking to camera, not product, shop or faceless accounts [martin-mirror].',
          'Max Hirsch made his first creatives himself because he could not afford an agency, studied how people watched them, then scaled the winners. Filming the first videos yourself teaches you what to brief creators on later [max].',
          'Make it something only you could post. Jack Hopkins’ test: if someone else could read your script and it still made sense, it is too generic. Tell each video as a story (why the viewer should care, what you want, what stands in the way, what changed), say how you learned each lesson before giving it, state your real opinion and turn three or four recurring things from your work into segments people come back for. His method comes from a coaching business and his view counts are self-reported, so treat it as a way to write, not a reach forecast [jack-story].',
          'Sam Gaudet, creative director of Dan Martell’s channels, structures every talking-head video the same way: a hook (say what it is about, give a contrarian take, open a loop), explain why it matters to the viewer, illustrate with one story, example or analogy, and teach one simple thing rather than seven steps. He keeps one or two lines of text on screen, about five to ten words, speaks from an outline instead of reading a script and keeps a calm tone. His follower numbers are self-reported [sam-heit].',
        ],
        fig: { visual: '/research/martin-wang-creative-mode/pillars-share-of-reels-vs-views.webp' },
      },
      {
        h: 'AI story videos: a character, five beats, the app inside the story',
        p: [
          'Some apps grow through a story account instead of a person: a recurring cartoon, stickman or AI character in short episodes. Avery studied the 500 most-viewed animated YouTube Shorts he could find: the median ran 24 seconds and the scripts shared five beats. Open mid-conflict, show one setting and one rule, repeat the same action three times bigger each time, break the pattern with a snap, and end on a frame that loops back to the first second, with 40 to 70 spoken words. It is a pattern among winners, not a test, and it says nothing about installs [avery-500].',
          'To promote an app that way, Ross suggests running the character for a week or two without the app, remaking proven formats daily with the same look, then showing the app on a phone mid-video with one campaign link per account. He reports no installs from it, so judge it on tracked installs, not followers. Swap the character only into footage you own, and on Instagram turn on the AI-generated profile label when the person on screen is AI, or the account can lose recommendations [ross-character][ig-ai-label].',
        ],
        fig: { visual: '/research/avery-500-animated-shorts/five-beat-script.webp' },
      },
      {
        h: 'Borrow why a format works, not its surface',
        p: [
          'Victor Guo describes three routes: execute an existing format better for its audience, bring a proven structure into a new niche (his $1 versus $1 million engineer video), or scale a working format through many creators. Formats decay as others copy them, so keep discovering new ones and retire those that fade [victor-formats].',
          'Martin Wang warns that most people flop when they copy a viral format, because they copy its text and clips. Write one sentence on why it held attention and why people sent it, keep only that, and tell your own story with your own footage, crediting the creator who inspired you [martin-copy].',
          'Platforms enforce originality. Instagram recommends the original instead of identical copies, and accounts that repeatedly repost without material changes drop out of recommendations; borders, watermarks or a caption credit alone do not make a post original [ig-original].',
          'AI does not change this. David Attias’s September 2026 guidance qualifies his older volume-first enthusiasm: build distribution around a distinctive angle, real expertise or charisma, not hundreds of generic AI videos. Hector Serrano uses AI for research and variants but keeps a human on the final asset viewers see [attias-generic][hector-ai].',
        ],
        fig: { visual: '/research/victor-guo-viral-formats/format-saturation.webp' },
      },
    ],
    takeaway: 'Start with a person talking or a cheap slideshow, make the product’s visible result the payoff, and copy the reason a format works, never its footage.',
    sources: {
      'sam-heit': doc('sam-gaudet', 'sam-gaudet-yap-method-heit-2026'),
      'david-magic': { kind: 'doc', mentor: 'david-attias', id: 'live-2026-10-15-magic-feature-copy-stack' },
      'kwon-screen': note('daniel-kwon-first-screen-story-hunt-2026-11-20'), 'kwon-smf': note('daniel-kwon-story-market-fit-kaleidoscoping-2026-11-18'),
      'victor-formats': note('victor-guo-viral-formats-2026-11-03'), 'julia-state': note('julia-ugc-101-state-of-ugc-source'),
      'andrew-paleo': note('andrew-shin-santa-cruz-paleo-ugc-campaign-2026-11-17'), 'julia-show': d('julia-pintar', 'What structure should every UGC video'),
      matheus: note('matheus-gobbi-carousel-distribution-system-2026-11-18'), 'yanme-slides': note('yanme-twelve-cent-ai-slideshow-format'),
      endy: note('endy-golf-app-organic-funnel-2026-11-19'), 'julia-where': d('julia-pintar', 'Should my UGC video tell people where'),
      'attias-silent': d('david-attias', 'How do I choose a feature that can sell'), ninaroamy: note('shortformsavage-2011649363446239448'),
      'hangan-silent': note('daniel-hangan-silent-ugc-2026-11-24'),
      gittleson: d('matt-gittleson', 'Our video is entertaining'), 'hector-briefs': note('hector-serrano-open-briefs-creative-diversity'),
      'zach-yap': note('zach-rance-low-effort-yap-format-text-hook-captions'), 'martin-mirror': note('martin-wang-videos-about-a-type-of-person-mirror-content'),
      max: d('max-hirsch', 'I cannot afford a creator agency'), 'martin-copy': note('martin-wang-copy-the-reason-a-format-went-viral'),
      'ig-original': note('instagram-originality-recommendations-visuals-2024-2026'), 'attias-generic': d('david-attias', 'Should I produce hundreds of cheap generic AI'),
      'hector-ai': note('hector-serrano-ai-final-creative'), 'jack-story': d('jack-hopkins', 'My founder content feels generic'),
      'avery-500': note('avery-500-animated-shorts-five-beat-script-2026-11-10'), 'ross-character': doc('mini-drama-director', 'mini-drama-ross-ai-character-app-promo'),
      'ig-ai-label': doc('adam-mosseri', 'adam-mosseri-instagram-ai-generated-profile-label-2026-08'),
    },
    quiz: [
      { q: 'What is Matt Gittleson’s test of whether a video can bring business?', options: ['Could the product be removed without changing the story?', 'Did it pass 100K views?', 'Was it filmed by a paid creator?', 'Did it use a trending sound?'], answer: 0, why: 'If the product could be removed without changing the story, the video can go viral and still produce no business result [gittleson].' },
      { q: 'In Matheus Gobbi’s carousels, where does the app appear?', options: ['On the first slide, as the hook', 'On the last slide, as an App Store page', 'Only in the bio', 'Around slide 4, as a real screenshot in use'], answer: 3, why: 'The app enters around slide 4 as a real in-use screenshot, the turning point of the story, never as the App Store page [matheus].' },
      { q: 'Why, according to Martin Wang, do most people flop when they copy a viral format?', options: ['They post at the wrong time', 'They copy its surface text and clips instead of why it worked', 'They use a different platform', 'Their accounts are too new'], answer: 1, why: 'Copying the surface does not carry the reason it went viral; keep the reason and tell your own story [martin-copy].' },
      { q: 'What does Julia Pintar’s SHOW structure open with?', options: ['The app’s name', 'A discount code', 'A specific problem in the first 3 seconds', 'A question about the viewer’s day'], answer: 2, why: 'SHOW starts with a specific problem in the first 3 seconds, then how the product answers it, the outcome, and where to get it [julia-show].' },
      { q: 'In Avery’s study of viral animated Shorts, how does the script end?', options: ['With a call to download', 'On a frame that loops back to the first second', 'With a recap of the lesson', 'With the creator’s face'], answer: 1, why: 'The fifth beat ends on a reaction or frame that hands back to the first second, so replays feel seamless [avery-500].' },
      {
        q: 'Now that building an app is easy, what does David Attias say the app needs for short videos?',
        options: ['A visual feature viewers understand even if nobody talks', 'A longer onboarding', 'A chat feature', 'A lower price'],
        answer: 0,
        why: 'He says the app needs one visual “magic” feature a short video shows so clearly that viewers react even if the creator says nothing; text and chat features do not qualify [david-magic].',
      },
    ],
  },

  {
    id: 'creators',
    title: 'Find, brief and pay creators',
    summary: 'When to bring in creators, how to find ones who look like your buyer, what to say when you reach out, what to put in a brief and how to pay.',
    minutes: 10,
    intro: 'Creators multiply what you already know works. They cannot discover it for you, and a roster you cannot coach turns into a stream of weak videos. Learn the channel, start with a few creators who resemble your buyer, and write the rules down before the first post [slater-hire][julia-pilot].',
    sections: [
      {
        h: 'Make it work yourself, then start small',
        p: [
          'Alex Slater’s rule is not to hire for a role until you have cracked it yourself: do the work alongside the first hire until it produces results, then hand it over gradually. Joseph Choi gives zero-revenue founders the same warning about agencies: learn the channel first, and judge a format by conversion and repeatability as well as reach [slater-hire][joseph-agency].',
          'Julia Pintar suggests testing UGC for roughly three months with one or two closely supported creators before paying an agency: prepare and test in week one, find useful outliers in week two, tighten the product connection in weeks three and four, and check repeatability in month two. Her target is three to five repeatable formats that convert [julia-pilot].',
          'Nicole’s answer to a founder tempted to recruit twenty creators at once: learn a format you can demonstrate and teach it to a small first group, because a bigger roster only scales a process you already understand [nicole].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/ninety-day-plan.webp' },
      },
      {
        h: 'Find creators who look like your buyer',
        p: [
          'Julia Pintar checks three gates before recruiting: can a creator credibly resemble the target customer, will that customer recognize the problem immediately, and can the product show its value quickly? Fix the weakest gate first; more creators will not rescue a message nobody recognizes [julia-fit].',
          'Connor McLaren starts from what your customer watches and which communities they trust, then checks each creator’s audience and conversions. Dawson Gibbs searches with the words gym customers use, reviews the creators already talking to them, and gives finalists the same short brief to compare fit, execution and whether they can repeat the work [mclaren][dawson-audition].',
          'Hector Serrano recruited Wispr Flow’s first creators by hand: search Instagram for “UGC creator” plus niche terms, browse their follower and following lists, and send about 150–250 personal DMs over a week, expecting five or six strong creators. Praktika’s Adam Turaev looked for creators with small followings but views far above them, and reached them before they knew their value [hector-recruit][praktika].',
          'If your app has no audience yet, Aaron Paul’s playbook says to film a few posts yourself, then recruit a handful of people you can coach directly; each starts a dedicated niche account and discloses the partnership [aaron-recruit].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/creator-sourcing.webp' },
      },
      {
        h: 'Reach out with something concrete',
        p: [
          'Julia Pintar’s outreach message says who you are and what the program is, gives a specific reason the creator fits, states the pay and offers a short call. Promise development opportunities only if you can actually provide them [julia-outreach].',
          'Connor Burd emails one concrete idea tied to a question that keeps coming up in the creator’s comments, and with Casper he brought a few Figma concepts the creator could picture explaining. David Attias’s October 2026 advice, which replaces his older shame-based outreach, points the same way: create value for the creator before you pitch, then make the fit and the next step easy [burd][attias-outreach].',
          'Big numbers on a creator’s last video can mislead. Connor Burd paid for a sponsored post from a creator whose previous video had 8.3M views, and his post got a tiny fraction of that. Look at the usual range of their recent sponsored videos, ask what the audience did next, and give the first test a trackable path to the store [burd-big].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/creator-outreach.webp' },
      },
      {
        h: 'Brief clearly, then give room',
        p: [
          'Julia Pintar’s brief has five parts: on-screen text, the spoken hook, talking points, what must and must not appear, and visual references, which can come from outside your niche. When submissions miss, check the brief before blaming the creator: someone with no product context should understand what to make [julia-brief].',
          'Before committing to a creator, run a paid trial that tests natural delivery, how they respond to feedback and how well they work the product in. Choose on repeatable execution, not on one viral outlier [julia-trial].',
          'Experts disagree on how tight a brief should be. Hector Serrano leaves vetted creators, mostly fans of the product making paid ads, free to experiment, and says ten-page briefs with mandated hooks demotivate them; Julia’s five-part brief treats loose briefs as a risk for creators without product context. A middle path: firm guardrails (true claims, disclosure, the product shown) and more creative freedom once a creator knows the product [hector-briefs][julia-brief].',
          'Once videos flow, give one person the feedback loop: review the hook, text, demo and product claims before posting, celebrate useful work, explain the reason for each edit, and decide each week whether to coach, move or offboard a creator [julia-ops].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/creator-brief.webp' },
      },
      {
        h: 'Pay: a base, a bonus and rules in writing',
        p: [
          'Julia Pintar prefers a guaranteed flat amount plus bonuses, paid weekly; her dated slide shows a $175–275 weekly base. She has moved bonuses away from pure views toward engagement, downloads and exceptional creative work [julia-pay].',
          'Others gate pay on views. Andrew Shin pays $50 per video only above a view threshold within 14 days, and says strong creators now expect $50 plus $2-3 CPM, up from $25 plus $1 CPM a year earlier. Nick Lawton describes $30–$50 per approved video, often after a view minimum, and Aaron Paul budgets $30–40 per approved post with about $150 extra at 50K views [andrew-mgmt][nick][aaron-pay].',
          'For paid usage, Hector Serrano pays creators a share of the ad spend behind their videos with a monthly floor, his “smart retainer”, so new creators stay engaged until commissions carry them. Alex Slater keeps organic posting, sales attribution and paid-ad usage rights as separate terms. Whatever you choose, write down the rate, the measurement window, what happens on a shortfall and who may run the video as an ad [hector-pay][slater-rights].',
          'To tie bonuses to sales, Dawson Gibbs gives each creator a distinct code or link and agrees in advance how unattributed sales and refunds will be handled. A code cannot isolate a video’s incremental effect, but it is better evidence than views alone [dawson-pay].',
          'Large creators negotiate too. Lino Leighton says he got 4 videos, cross-posted on TikTok and Instagram, from a creator with 1.8M followers for fifteen hundred dollars upfront: the creator’s TikTok views were low, so he kept his offer, judged the first month on performance and left a bigger deal for month two. It is one self-reported deal [lino-deal].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/creator-pay.webp' },
      },
    ],
    takeaway: 'Learn the channel yourself, recruit a few creators who resemble your buyer, brief them clearly, and put pay, rights and targets in writing before the first post.',
    sources: {
      'slater-hire': d('alex-slater', 'Should I hire someone to run influencers'), 'joseph-agency': d('joseph-choi', 'Should a zero-revenue founder'),
      'julia-pilot': note('julia-ugc-101-ninety-day-plan-source'), nicole: d('nicole', 'Should I recruit twenty creators'),
      'julia-fit': note('julia-ugc-101-ugc-fit-source'), mclaren: d('connor-mclaren', 'How do I find creators'),
      'dawson-audition': d('dawson-gibbs', 'How would you recruit and audition'), 'hector-recruit': note('hector-serrano-creator-recruiting'),
      praktika: note('subscription-playbook-praktika-creator-program'), 'aaron-recruit': d('aaron-paul', 'How do I recruit my first UGC creators'),
      'julia-outreach': note('julia-ugc-101-creator-outreach-source'), burd: d('connor-burd', 'How did you pitch Casper'),
      'attias-outreach': d('david-attias', 'What should my influencer partnership outreach'), 'burd-big': d('connor-burd', 'An influencer'),
      'julia-brief': note('julia-ugc-101-creator-brief-source'), 'julia-trial': d('julia-pintar', 'What should a paid creator trial'),
      'hector-briefs': note('hector-serrano-open-briefs-creative-diversity'), 'julia-ops': note('julia-ugc-101-weekly-operations-source'),
      'julia-pay': note('julia-ugc-101-creator-pay-source'), 'lino-deal': doc('lino-leighton', 'lino-leighton-1-8m-creator-deal-negotiation-2026-11-25'), 'andrew-mgmt': note('andrew-shin-ugc-creator-management-2026-11-17'),
      nick: note('nick-lawton-sideshift-ugc-creator-pay'), 'aaron-pay': d('aaron-paul', 'What base pay and bonus'),
      'hector-pay': note('hector-serrano-creator-pay-smart-retainer'), 'slater-rights': d('alex-slater', 'Did QUITTR give influencers'),
      'dawson-pay': d('dawson-gibbs', 'One creator brought sales'),
    },
    quiz: [
      { q: 'Before hiring a large creator roster or an agency, what does Julia Pintar suggest?', options: ['Recruit twenty creators at once to find outliers', 'Validate with one or two closely supported creators', 'Hire an agency for the first month', 'Buy one post from a big influencer'], answer: 1, why: 'She validates the channel with one or two closely supported creators over roughly three months before scaling or hiring an agency [julia-pilot].' },
      { q: 'Which of these are Julia Pintar’s three gates for deciding whether UGC fits an app?', options: ['Follower count, engagement rate, posting frequency', 'Budget, agency, paid ads', 'The creator resembles the customer, the problem is recognized at once, the value shows quickly', 'Trending sound, hashtag, posting time'], answer: 2, why: 'She checks creator fit, an immediately recognizable problem and a product that demonstrates its value quickly, and fixes the weakest gate first [julia-fit].' },
      { q: 'A creator’s last video had 8.3M views. What does Connor Burd advise before paying for one sponsored post?', options: ['Check the usual range of their recent sponsored videos and make the test trackable', 'Pay immediately before the price rises', 'Ask for equity instead of paying', 'Pay per follower rather than per video'], answer: 0, why: 'His own sponsored post did far worse than the creator’s 8.3M-view video; look at recent sponsored results and give the test a trackable path to the store [burd-big].' },
      { q: 'Hector Serrano and Julia Pintar disagree about briefs. Which statement is accurate?', options: ['Both require mandated hooks', 'Both say briefs are unnecessary', 'Julia forbids visual references from other niches', 'Hector leaves experienced product-fan creators free for paid ads, while Julia’s structured brief protects creators without product context'], answer: 3, why: 'Hector says ten-page briefs with mandated hooks demotivate vetted creators; Julia’s five-part brief treats loose briefs as a risk for creators without product context [hector-briefs].' },
      { q: 'How does Dawson Gibbs connect creator bonuses to sales?', options: ['A distinct code or link per creator, with rules for unattributed sales agreed in advance', 'Bonuses on views only', 'A share of total company revenue for every creator', 'No bonuses at all'], answer: 0, why: 'Each creator gets a distinct code or link, and the handling of unattributed sales and refunds is agreed before the campaign [dawson-pay].' },
    ],
  },

  {
    id: 'volume-cadence-accounts',
    title: 'Volume, posting cadence and new accounts',
    summary: 'How much to post, why volume helps on TikTok and where it stops helping, how to warm up new accounts, how to run several accounts on phones, and what to do when a video hits.',
    minutes: 12,
    intro: 'Organic video is a numbers game, but not the one most people play. Volume buys you more tests; it does not make a weak video good or fix a leaky funnel. This chapter covers how often to post, how to start new accounts, how to read low views and how to repeat a winner [yanme-cold][yanme-volume].',
    sections: [
      {
        h: 'Why volume matters',
        p: [
          'TikTok gives every new video a cold-start test, whether the account has no followers or millions. yanme’s version: “every post is a free lottery ticket. a better hook is good, but 40 more tickets is better”. More distinct posts mean more chances that one finds its audience [yanme-cold].',
          'Victor Guo’s illustration makes the arithmetic plain: one video with a 90% hit rate gives 0.9 expected hits, while 100 videos at 10% give 10. The rates are made up to show the logic, not benchmarks; judge a content program by its whole portfolio and its cost, not by its hit rate [victor-formats].',
          'Real campaigns are that skewed. Holly Frick reports that at Playkit 209 videos, 0.3% of the total, made 64.6% of 755M views. The job is to find outliers fast, not to make every video a hit [holly].',
        ],
        fig: { visual: '/research/victor-guo-viral-formats/creator-scale.webp' },
      },
      {
        h: 'Volume does not fix a weak video or a weak funnel',
        p: [
          'yanme’s own numbers show the limit. Posting AI slideshows from five old iPhones took his app from 40 new users a day to thousands, yet he called his conversion “terrible” and added “not a recommendation btw!” about volume covering sins. Track new users, trial starts, payers and revenue side by side, and look at the paywall or onboarding when users grow much faster than payers [yanme-volume].',
          'Jonny UGC puts it bluntly: posting volume alone gives you 30 videos at 200 views. Julia Pintar checks community fit, creative time and coaching before raising output, and David Attias’s September 2026 guidance qualifies his older volume-first advice: build around a distinctive angle, and judge qualified reach and installs, not output count [jonny][julia-output][attias-generic].',
          'Practitioners also disagree on what organic can do. Desmond Ho treats organic video as a way to validate product-market fit, with paid ads taking over to scale; Hannah Parvaz cites a fitness app that passed a million installs from TikTok photo carousels before any ads. Keep both views, and let your own installs and payers per thousand organic views decide [organic-debate].',
        ],
      },
      {
        h: 'A cadence you can hold',
        p: [
          'yanme recommends no more than 3 posts per account per day, with diminishing returns after 3, and has never had success past 5 accounts on one phone. Matheus Gobbi runs 5 posts a day per account; nobody has compared the two head to head. For a first app, start well below either ceiling, with one or two original posts a day, and raise the cadence only while views and installs per post hold [yanme-cadence][matheus].',
          'On Instagram, Trial Reels show a reel to non-followers first. Zach Rance records about ten a day and shares the winners to his page. Instagram’s own help page says to create a new reel for each trial, and Adam Mosseri said in November 2026 that posting the same video with tiny tweaks many times is an abuse of the system. Creators who track trials post one a day at a fixed hour and decide at 48 hours [zach-trials][ig-trials][trial-spacing].',
          'Not everyone favors high cadence: Briar Cochran ranks posting three times a day “to out-volume the algorithm” in his lowest tier, because it tires your audience. The common ground is that every post must be a genuinely new video, not a variant of the last one [zach-trials].',
          'Jack Hopkins’ advice for YouTube applies anywhere: pick a cadence you can treat as non-negotiable and make each video slightly better than the last, leaning toward volume while you are small so you learn faster [jack-cadence].',
        ],
        fig: { visual: '/research/instagram-mosseri/trial-reels-posting-flow.webp' },
      },
      {
        h: 'New accounts and the shadowban myth',
        p: [
          'Most operators warm up a new account before posting. Alexis Hedley’s routine: no posts for the first days, scroll the niche, like, comment and follow a little, then one broad niche video, then one campaign video a day. Karol Zdebel checks readiness by sampling the For You feed: after three to five days, roughly 70–80% of it was about his viewer’s problem. yanme says three days has worked for him. No warm-up schedule is a platform rule [alexis-shadow][karol-warm][yanme-cadence].',
          'When a post dies, do not jump to “shadowban”. Alexis expects 200+ views per video in 24 hours and calls most suppression recoverable; she appeals only when all three signs appear: For You traffic near zero on every new video, no Add to Story button, and Promote rejected instantly. Karol says to look for an actual notice on the post in the app, and to appeal it if it is wrong [alexis-shadow][karol-notice].',
          'David Attias’s answer to a TikTok that dies at 200 views: check eligibility and traffic sources, then the opening and the payoff, and compare several original videos before blaming the account. Matheus Gobbi reads a carousel’s views the same way: under 300 points to the account, 300 to 1K to the content, and from 5K up the hook is working [attias-shadow][matheus].',
          'Plan around your median, not your best post. Karol Zdebel reports a TikTok first-post median of 574 views against a mean more than twenty times higher, pulled up by a few outliers. Budget around the middle of your own results [karol-median].',
          'An operator David Attias interviewed in November 2026, who runs a self-hosted iPhone farm, reads zero views as a ban and a plateau at 300 to 700 views as videos not eligible for the For You feed, which is common early and often broken by steady posting and good engagement. Posting too much can cause it: another operator got zero views at 10 videos a day per account, and 300 to 700 again after dropping to 5 [farm-shadow].',
        ],
        fig: { visual: '/research/matheus-gobbi-carousel-distribution/how-to-read-carousel-views.webp' },
      },
      {
        h: 'Several accounts: phones, accounts per phone and cost',
        p: [
          'Once a format works, more accounts buy more tests. In the same November 2026 call, the operator listed four ways to post at scale: automation software on your own phones, managed services that run the phones and accounts for you, robotic arms that tap real phones, and API schedulers. API posts kept views above zero but never gave that operator a viral outlier, and the advice relayed from Jack Friks was to post manually first and go back to manual when reach drops [farm-call].',
          'Cost usually decides between renting and building. Pamba’s cofounder Karol Zdebel prices its managed accounts at $100 per account per month in November 2026 [karol-price]. A self-hosted farm costs phones and setup time up front, but the operator calls it significantly cheaper per account over time, and after the call David recommended a self-hosted iPhone farm over a managed service to lower the cost per account [farm-call]. yanme, who grew his own app from a farm of old iPhones, launched a done-for-you service on 23 November 2026 at $60 per account per month with a minimum of 5 accounts; it is the $60 option quoted in that call. These are vendors’ prices for their own services, so compare all three routes on cost per install from the same content, counting your own hours [yanme-routes].',
          'How many accounts to put on one phone is disputed. The operator runs 5 TikTok accounts per phone: TikTok allows up to 8, and shadowbans appeared at 6. A ban stayed on its account instead of spreading to the phone unless automation was detected at the device level, so Pamba’s one account per phone is a safety choice, not a rule. yanme also caps at 5. Nobody has published ban rates by accounts per phone, so start low and add accounts only while reach holds [farm-phone][yanme-cadence].',
          'iPhone or Android: the operator finds Android easier to scale but more often shadowbanned, and warns that over-farming on Android can tie a brand name to reduced reach for good. yanme goes further: he calls phone simulators, Android cloud phones and scheduling tools the rookie mistakes behind quick shadowbans and very low reach, and runs second-hand iPhones he owns. Both are reports from people who sell a setup, not a measured comparison, and platform rules on inauthentic behaviour still apply [farm-phone][yanme-hardware].',
          'Used iPhones are cheap, but Apple limits how many new Apple accounts can be created on one device to 3, and second-hand phones often hit it. yanme’s fix is to create the Apple account on another phone and sign in, not to throw the phone away; the iOS error itself points to Apple Support. Never buy accounts to get around it [yanme-apple].',
        ],
      },
      {
        h: 'When something hits, repeat it the right way',
        p: [
          'When a video does about 10x your average, Briar Cochran says to space it out: return to the topic once a week with a new format or hook, rather than posting ten versions at once, which tires the audience and stops you learning what else works [briar-outlier].',
          'Aaron Paul films a second version within 24 hours with the same hook and a new situation, then tests the structure with another creator; he wants 2–3 breakouts across at least two creators before expanding. Daniel Kwon counts a piece as proven only once it has won twice, and in his 20 Nov 2026 update he locks two pieces of a video and swaps one, instead of making all 27 hook, body and payoff combinations he described two days earlier [aaron-scale][kwon-screen][kwon-smf].',
          'Victor In Public runs the same lock-and-swap idea before he knows a winner, using Instagram Trial Reels: he records one body and call to action once, films 5 very different hooks back to back and posts them as trials on different days. For one idea the hooks ranged from 30.3K to 435K views, so the opening, not the idea, decided reach. His stop rules: over 15K views on any hook, make more variations; under 3K on every hook, kill the idea. He reshoots the hook and its first shot rather than only changing the text, which keeps clear of the duplicate reading Mosseri describes. The views are his own self-reported numbers, with no install data [victor-hooks].',
          'Zach Rance’s spider-web method is the safer way to multiply a winner: list the subtopics of the winning topic and make a new video for each. Remaking the same video with only music or text changed is riskier: Instagram may read it as the same content [zach-remake].',
          'Sam Gaudet reposts his own winners about every 90 days, re-edits them or reshoots the same idea somewhere new (his 22 November 2026 advice). In October 2026 he also suggested speeding up, flipping or re-texting old videos so Instagram would not detect the duplicate; Adam Mosseri said on 17 November 2026 that a video differing only by its text overlay is read as the same video, so skip those edits and reshoot the idea instead [sam-repeat][sam-trials].',
          'Set stop rules in advance too. Holly Frick calls a format proven after 5 separate 100K+ videos and cuts the 3 lowest-view creators every week; Alexis Hedley judges a new account after 10–15 videos and drops it if none passed 1K. Aaron Paul’s three-month check: if the team posted consistently, nothing cleared 100K, formats did not improve and installs did not move, stop or reposition [holly][alexis-shadow][aaron-stop].',
        ],
        fig: { visual: '/research/daniel-kwon-story-market-fit/lock-two-swap-one.webp' },
      },
    ],
    takeaway: 'Post often enough to buy real tests at a cadence you can hold, read low views with checks rather than shadowban myths, and repeat winners with new videos, never copies.',
    sources: {
      'victor-hooks': note('victor-in-public-trial-reels-hook-lab-2026-11-25'),
      'sam-repeat': doc('sam-gaudet', 'sam-gaudet-more-followers-than-you-deserve-2026'), 'sam-trials': doc('sam-gaudet', 'sam-gaudet-trial-reels-double-post-repost-2026'),
      'yanme-cold': note('yanme-tiktok-cold-start-more-posts'), 'yanme-volume': note('yanme-slideshow-volume-new-users-vs-payers'),
      'victor-formats': note('victor-guo-viral-formats-2026-11-03'), holly: note('holly-frick-ugc-campaign-rules-2026-11-19'),
      jonny: note('jonny-scales-ugc-hook-testing-system-2026-11-17'), 'julia-output': d('julia-pintar', 'Our creators publish constantly'),
      'attias-generic': d('david-attias', 'Should I produce hundreds of cheap generic AI'), 'organic-debate': note('growth-gems-organic-validation-vs-organic-scale'),
      'yanme-cadence': note('yanme-tiktok-cadence-accounts-warmup'), 'yanme-routes': note('yanme-buy-accounts-vs-own-farm-vs-done-for-you'),
      'yanme-hardware': note('yanme-physical-iphones-vs-emulators-cloud-phones'), 'yanme-apple': note('yanme-apple-id-limit-used-iphones'), matheus: note('matheus-gobbi-carousel-distribution-system-2026-11-18'),
      'zach-trials': note('zach-rance-ten-trial-reels-a-day-move-winners'), 'ig-trials': note('instagram-trial-reels-help-2026-11-19'),
      'trial-spacing': note('instagram-trial-reels-spacing-judging-2026-11'), 'jack-cadence': d('jack-hopkins', 'Should I post one polished YouTube video'),
      'alexis-shadow': note('alexis-hedley-shadowban-check-kill-rules-2026-11-20'), 'karol-warm': d('karol-zdebel', 'How do I know when a fresh TikTok account'),
      'karol-notice': d('karol-zdebel', 'My TikTok post got zero views'), 'attias-shadow': d('david-attias', 'My TikTok dies at 200 views'),
      'karol-median': d('karol-zdebel', 'What is a typical first post on TikTok'),
      'farm-call': doc('david-attias', 'call-2026-11-23-farm-options'), 'farm-phone': doc('david-attias', 'call-2026-11-23-accounts-per-phone'),
      'farm-shadow': doc('david-attias', 'call-2026-11-23-shadowban-signals'), 'karol-price': doc('karol-zdebel', '95e3c136d43f5767'), 'briar-outlier': note('briar-cochran-space-out-an-outlier-and-vary-the-format'),
      'aaron-scale': d('aaron-paul', 'One of our UGC videos hit 50K views'), 'kwon-screen': note('daniel-kwon-first-screen-story-hunt-2026-11-20'),
      'kwon-smf': note('daniel-kwon-story-market-fit-kaleidoscoping-2026-11-18'), 'zach-remake': note('zach-rance-remake-winners-three-versions-spider-web'),
      'aaron-stop': d('aaron-paul', 'After three months of UGC'),
    },
    quiz: [
      { q: 'Why does yanme call every TikTok post “a free lottery ticket”?', options: ['TikTok pays creators per post', 'Every new video gets a cold-start test whatever the account size', 'Followers see every post', 'Old posts are pushed again every week'], answer: 1, why: 'TikTok gives every new video cold-start traffic whether the account has no followers or millions, so more distinct posts mean more chances [yanme-cold].' },
      { q: 'yanme’s new users grew fast while paid conversion stayed weak. What does that teach?', options: ['More posts always raise conversion', 'Slideshows never convert', 'Stop posting entirely', 'Volume buys tests, but the paywall and onboarding still decide who pays'], answer: 3, why: 'Treat volume as a way to buy more tests, not a fix for the funnel; when users grow much faster than payers, look at the paywall or onboarding [yanme-volume].' },
      { q: 'Your new TikTok account gets about 200 views per post. What should you do first?', options: ['Check eligibility, traffic sources and the opening before blaming a shadowban', 'Delete the account and buy a new phone', 'Post ten times a day', 'Buy views to restart it'], answer: 0, why: 'Low views alone do not establish a shadowban: check eligibility and traffic, then the hook and payoff, across several original videos [attias-shadow].' },
      { q: 'What does Instagram’s help page say about Trial Reels?', options: ['Post the same reel with different text overlays', 'Trials change how your standard reels rank', 'Create a new reel for each trial; reused content may get limited reach', 'Trials are shown only to followers'], answer: 2, why: 'Instagram says to create a new reel for each trial, and that a trial may get limited reach if it repeats content you already shared [ig-trials].' },
      { q: 'A video does about 10x your average. What does Briar Cochran recommend?', options: ['Post ten versions the same day', 'Return to the topic weekly with a new format or hook', 'Stop posting so it keeps spreading', 'Repost the same file on the same account'], answer: 1, why: 'Space the outlier out: hit the topic again about once a week with a new format or hook, so you do not tire the audience [briar-outlier].' },
      { q: 'When does Holly Frick call a format proven?', options: ['After one video above 1M views', 'After 30 days of posting', 'When the creator likes it', 'After 5 separate videos above 100K views'], answer: 3, why: 'A format is proven after 5 separate 100K+ videos; then she makes 3 versions of each [holly].' },
    ],
  },

  {
    id: 'reddit-x-launches',
    title: 'Build in public: Reddit, X, LinkedIn and launches',
    summary: 'How to post your app on Reddit without being banned, how to post as the founder on X and LinkedIn, how to write a launch post, and how to catch a traffic spike with a waitlist or preorder.',
    minutes: 9,
    intro: 'Communities and launch posts reach people short videos miss: people already discussing the problem, and builders who follow launches. Both punish anything that smells like a disguised ad, and both produce spikes that fade. Be open about what you built, show the real product and have somewhere to send the traffic [neves-disclose][touchgrass].',
    sections: [
      {
        h: 'Reddit: say you built it',
        p: [
          'Matt Neves tried hiding his app behind a question in a baseball community. The moderators removed it under the community’s self-promotion rule 9.00, and the top reply was “So this is an ad”. Pretending is worse than pitching: say “I built this” in the first line, and what it does [neves-disclose].',
          'The Reddit guide built from his experience adds: read each community’s rules and sidebar first, use its tester thread, flair or promotion day where one exists, and message the moderators when the rules don’t settle it. A missing self-promotion rule is not permission [reddit-rules].',
          'A brand-new account looks like spam to filters. Spend a couple of weeks commenting helpfully where your users are before your first post. Reddit does not disclose the karma or account age communities require, so treat any specific number you hear as unknown [reddit-karma].',
        ],
        fig: { visual: '/research/agenticmatt-reddit-app-users/removed-post.webp' },
      },
      {
        h: 'Ask for testers, show the app, talk one to one',
        p: [
          'After the removal, Matt asked a fantasy-baseball community for testers instead of customers: what he built, why, and one question, “what would make this genuinely useful?”. The first reply asked to test it. Keep access free for testers, with an extended trial or a code if you have a hard paywall, and answer every comment [neves-testers].',
          'His text-only post got 3 upvotes and 8 comments; a later post with a real screenshot of the app doing its job got 26 upvotes and 27 comments. Other things changed between the two, so it is not a clean test, but show the moment the app does its job, never a logo or a mockup [neves-screenshot].',
          'He then messaged people who had commented about the problem: one personal message each, no link, a few a day, and his own site link only after they said yes. Reddit treats unexpected mass messages as spam. When you do share a link, use one page on your own site with both store links, never a link shortener [neves-dm][reddit-links].',
          'Even a thread with few upvotes keeps working: answer every question fully, naming the problem in the words people search with, because modest threads can keep being found through Google and AI answers [reddit-answer].',
        ],
        fig: { visual: '/research/agenticmatt-reddit-app-users/text-vs-screenshot.webp' },
      },
      {
        h: 'Communities are research before they are a channel',
        p: [
          'The App Mafia course reads forums for the context behind a trend: what people struggle with, what they have already tried and what they ask for. Collect repeated problems and failed workarounds, then check them with real users, because a vocal community is not the whole market [appmafia].',
          'Alex Slater’s broad Product Hunt launch brought no customers; demand came from a niche community that had the problem, then from creator promotions. Nikita Bier makes the same point for social apps: test the core interaction inside one community where people already know each other, so an empty network does not hide the value [slater-launch][bier].',
          'Sometimes the community finds you. Box Box, a free F1 widget app, got its first wave from a fan’s TikTok of about 1M views, then shipped lock-screen widgets on iOS 16 launch day during a share-your-lock-screen trend, while fans asked what the unnamed widget was [boxbox].',
        ],
      },
      {
        h: 'Launch posts on X',
        p: [
          'Matt Epstein’s fix for a launch video that explains features and stops nobody: lead with a true, relevant claim and show its strongest proof early, connected to a conversation your audience already understands. A founder talking over static screenshots is weaker than a storyboard of the product’s actual transformation [epstein-concept][epstein-founder].',
          'Andrey, whose studio storyboards launch videos, opens on a controversial claim your buyer would fight for or on a bold product promise, then runs problem, solution, payoff and trust, and cuts the interface into single-element shots instead of a whole dashboard. He also warns against attacking an established competitor by name [andrey].',
          'Do not benchmark against funded launches’ view counts. Across the 100 most-viewed X launch videos of 2026 the median was 0.073% likes per view, and many top-ranked launches had like rates so low they read as mostly bought reach. Judge your launch by likes, reposts and bookmarks per view, and by signups [ayman].',
          'Small launches can still travel. Rhys Kentish’s one-sentence tweet over a screen recording of Touch Grass reached about 1.5M impressions while the app was still in preorder, and he posts in the European morning so the US wakes up to it. Victor Guo adds that on X the caption is the hook, so lead with credibility [touchgrass][victor-hook].',
        ],
        fig: { visual: '/research/andrey-chernyshuk-launch-storyboards/aside-storyboard-snippets.webp' },
      },
      {
        h: 'Post as the founder, on X and LinkedIn',
        p: [
          'A launch post travels further when people already know who is posting. Mubbu’s weekly mix for a small founder account is roughly a third authority posts (a specific result or proof), a third technical posts (step-by-step value) and a third story posts (the decisions and failures behind the product); he warns that technical posts alone are forgettable, because results are a commodity. Under 500 followers he spends much of his time replying and messaging people in his niche [mubbu-system].',
          'To become the founder people think of first, he picks eight to ten core ideas and repeats them until people associate them with him, opens each post with the payoff rather than the setup, and plans next week from the posts people bookmarked [mubbu-quoted]. He tests ideas on X, then reuses the winners on LinkedIn after about 30 days [mubbu-system].',
          'James Smith adds two rules from his own accounts. Post every video everywhere your buyers might be, LinkedIn included, and repost your proven ones about a month apart, because most followers never saw them [smith-everywhere]. And don’t expect followers to buy from promotional posts: only about 1-3% of an audience want to buy at any time, so solve problems in public and send people to a list you control, such as an email list or a waitlist [smith-email].',
        ],
      },
      {
        h: 'Catch the spike, then keep it',
        p: [
          'An Nayal argues that starting UGC on launch day means launching to an empty chart. Start weeks before and send viewers to a waitlist, an iOS pre-order or Google Play pre-registration; one of his agency’s edtech clients reports 3M views and 20K pre-registrations before launch [nayal].',
          'Rhys Kentish opened App Store preorders the same day his prototype took off on Reddit and Hacker News, with no paywall blocking sharing, so the launch notification reached the people who had come by. The host of his interview adds that a preorder page catches traffic that clones would otherwise take [touchgrass].',
          'A spike is not a business. Touch Grass was easy to delete, so Rhys is rebuilding for retention rather than chasing another spike. Roy Lee treats a viral launch whose users leave after one session as an activation problem, and David Im found that launches drawing attention and investors did not prove product-market fit [touchgrass][roy][david-im].',
        ],
      },
    ],
    takeaway: 'On Reddit, disclose, ask for testers and talk one to one; on X and LinkedIn, post as the founder and repeat a few ideas until they are yours; lead launch posts with a true claim and judge them by engagement per view; and have a waitlist or preorder page ready before the spike.',
    sources: {
      'neves-disclose': note('agenticmatt-reddit-disclose'), 'reddit-rules': d('reddit-app-marketer', 'This subreddit has no self-promotion rule'),
      'reddit-karma': d('reddit-app-marketer', 'My Reddit account is brand new'), 'neves-testers': note('agenticmatt-reddit-feedback-not-downloads'),
      'neves-screenshot': note('agenticmatt-reddit-screenshot'), 'neves-dm': note('agenticmatt-reddit-dm-commenters'),
      'reddit-links': d('reddit-app-marketer', 'Should I put my App Store link'), 'reddit-answer': d('reddit-app-marketer', 'My Reddit thread about my app only'),
      appmafia: note('appmafia-1-1-2-reddit-and-x'), 'slater-launch': d('alex-slater', 'Product Hunt brought no customers'),
      bier: d('nikita-bier', 'Should I launch my social app'), boxbox: note('subscription-playbook-box-box-widget-app'),
      'epstein-concept': d('matt-epstein', 'Our launch video explains features'), 'epstein-founder': d('matt-epstein', 'Should our launch video be a founder'),
      andrey: note('andrey-chernyshuk-launch-video-storyboards-2026-11-17'), ayman: note('x-launch-top100-2026-paid-views-like-rate'),
      touchgrass: note('subscription-playbook-touch-grass-launch'), 'victor-hook': note('victor-guo-content-goals-hook-structure-execution-2026-11-17'),
      nayal: note('an-nayal-pre-launch-ugc-waitlist-2026-11-20'), roy: d('roy-lee', 'Our launch went viral'),
      'david-im': d('david-im', 'Our launches get attention'),
      'mubbu-system': doc('mubbu', 'mubbu-150k-tiny-brand-2024'), 'mubbu-quoted': doc('mubbu', 'mubbu-most-quoted-founder-2026'),
      'smith-everywhere': doc('james-smith', 'james-smith-post-everywhere-repost-2026'), 'smith-email': doc('james-smith', 'james-smith-dont-sell-on-social-2026'),
    },
    quiz: [
      { q: 'Matt Neves hid his app behind a question in a Reddit community. What happened?', options: ['It went viral', 'The post was removed and the top reply called it an ad', 'It brought many testers', 'Nothing at all'], answer: 1, why: 'The post was removed under the community’s self-promotion rule and the top reply was “So this is an ad”; say you built it instead [neves-disclose].' },
      { q: 'Your app has no users yet. What should your first Reddit post ask for?', options: ['Downloads', 'Upvotes', 'App Store reviews', 'Testers and one concrete feedback question'], answer: 3, why: 'Ask the community that has the problem for testers, keep it free for them, end with one real question and reply to every comment [neves-testers].' },
      { q: 'Across the 100 most-viewed X launch videos of 2026, what was the median like rate?', options: ['0.073% likes per view', 'About 1% likes per view', 'About 5% likes per view', 'Exactly the same as on TikTok'], answer: 0, why: 'Sauce’s comparison found a median of 0.073% likes per view, with many top-ranked launches looking like bought reach; judge launches by engagement per view [ayman].' },
      { q: 'How should you contact Reddit users who discussed the problem your app solves?', options: ['A bulk message with your App Store link', 'A link shortener so you can track clicks', 'One personal message each, no link, and the link only after they ask', 'A daily follow-up until they reply'], answer: 2, why: 'Message only people who discussed the problem, one personal message each without a link, a few a day, and send the link only after they say yes [neves-dm].' },
      { q: 'Why does An Nayal start UGC before an app launches?', options: ['So viewers fill a waitlist or pre-registration and launch day is not empty', 'Because creators are cheaper before launch', 'To skip App Review', 'Because platforms boost unreleased apps'], answer: 0, why: 'Starting at launch means launching to an empty chart; videos before launch point viewers to a waitlist, pre-order or pre-registration [nayal].' },
      { q: 'How does Mubbu split the posts of a small founder account?', options: ['Only product announcements', 'Roughly equal thirds of authority, technical and story posts', 'Only step-by-step technical threads', 'Only memes and trends'], answer: 1, why: 'He sorts posts into authority, technical and story in roughly equal shares, and warns that technical posts alone are forgettable [mubbu-system].' },
    ],
  },

  {
    id: 'search-and-ai-answers',
    title: 'Get found on Google and in ChatGPT answers',
    summary: 'Why people now ask Google and ChatGPT which app to pick, the few pages that win those answers, what makes a page worth citing, and how a new app gets in before its website has any authority.',
    minutes: 10,
    intro: 'Someone about to choose an app types “best calorie tracker app” into Google, or asks ChatGPT. That traffic is small next to TikTok, but it arrives at the moment of choice. Rob Hoffman, whose agency works on search for software companies, says buyers have moved to AI Overviews and assistants, which send less traffic that converts better. He quotes Ahrefs: AI search was about 0.5% of its traffic but 12.1% of its signups, a third-party figure he did not audit [hoffman-course]. His clients sell software and services, not consumer apps, so treat his method as a playbook to test, not a forecast for your app.',
    sections: [
      {
        h: 'Who answers the question now',
        p: [
          'When someone asks Google a buying question, the AI Overview at the top often answers before any link. Ilias Ism counted the sources it cited for one software search: of twelve, only one was a product’s own homepage. The rest, as his post lists them, were six “best tools” lists, three YouTube tutorials, one Reddit thread and one LinkedIn post [ilias-citations]. It is one query, so read it as an illustration, not a rule.',
          'The lesson for an app: your homepage alone is rarely the answer. You need to appear in the pages assistants already quote, and to publish pages good enough to be quoted yourself. Ilias treats being mentioned by an assistant, and described correctly, as a separate outcome from ranking in Google, earned with clear explanations and legitimate citations rather than keyword stuffing [ilias-mentions].',
          'Reddit is part of this. A modest thread that answers every question fully, in the words people search with, can keep being found through Google and AI answers long after it stops getting upvotes [reddit-answer]. The previous chapter covers how to post there without being banned.',
        ],
        fig: { chart: 'ai-citations' },
      },
      {
        h: 'Build the pages buyers read just before they choose',
        p: [
          'Rob’s biggest warning is against informational posts, the “what is” and “how to” articles that students and researchers read. He builds 5–20 pages for people about to decide: alternatives to a competitor, one competitor against another with you added as a third option, an honest review of a competitor, “best” plus a category or use case, and how to switch from a competitor [hoffman-course]. For an app, that reads “MyFitnessPal alternatives”, “Cal AI vs MyFitnessPal” or “best calorie tracker for vegans”, each on its own page.',
          'Nobody searches for a new app’s name yet, so it borrows the demand of known competitors. Pick the ones whose users are frustrated by something you fix: the one- and two-star reviews you read in the idea step give you the angle [hoffman-rivals]. Rob’s rule for these pages is honesty: show real prices and limits, say where the competitor is the better choice, and state that the page is written by the app’s maker [hoffman-rivals][hoffman-teardown].',
          'Every page should end inside your product. Noam Auerbach’s SEO pages at Enhancv, a résumé builder, carried one call to action, “use this template”, which opened the product already filled with the page’s example and skipped much of the onboarding; he reports up to about 40% more revenue, a self-reported figure [indig]. Jon Yongfook’s free tools brought his product search traffic and links, but visitors who need one free result may never subscribe, so follow them through to payment before you build more [yongfook].',
        ],
      },
      {
        h: 'What makes a page worth citing',
        p: [
          'Rob’s checklist comes from pages he says rank in Google and get cited by ChatGPT: answer the question within the first 40 words, use the questions people ask as subheadings, add a comparison table with exact prices and a “best for” line per option, name a real author linked to their LinkedIn or X, and show when the page was published and last updated [hoffman-steps][hoffman-teardown]. Close with five to eight short FAQs phrased the way people ask ChatGPT, and refresh the page regularly [hoffman-teardown].',
          'The part AI cannot fake is information gain: something no other page has. Rob lists screenshots from actually using the products, your own anonymised usage data, quoted reviews with links and short studies with a stated method, and says a page that only summarises what already ranks gives Google no reason to rank it [hoffman-gain]. Ilias Ism lets AI draft, but only after a person picks the search intent and outlines the page, then adds real experience, screenshots and references and checks the facts [ilias-drafts].',
          'Find out which questions to answer by asking your users. Tally asks every new user how they found it; those who pick an AI assistant are asked for the prompt they typed. In October 2026, 43.1% of new users who answered named an AI assistant, and their prompts became the questions Tally tracks and writes pages for [tally]. That is a mature product with years of word of mouth and a self-reported survey, so expect a much smaller share at launch, but the question costs nothing to add.',
          'eric, the solo founder of the gratitude app GraceUp, shows what happens otherwise. His AI blog published one article a day in 6 languages, about 150 on a new domain; after November 8 its daily Google impressions fell from 100-150 to 0-10, and three months brought 53 clicks [graceup]. These are one small app’s self-reported numbers, but they match Rob’s warning.',
          'Last, make the page readable by machines. Keep prices, reviews and what the app does in the page’s text rather than loaded by a script, say plainly what the app is and who it is for, and check that your robots.txt lets in the assistants you want [hoffman-agents]. Ilias separates search crawlers from the ones that collect training data: a blanket block can stop assistants from fetching your page for a user and break link previews [ilias-bots].',
        ],
        fig: { chart: 'search-page' },
      },
      {
        h: 'No authority yet: publish where answers already look',
        p: [
          'A new website takes weeks or months to rank for anything competitive [hoffman-buyers]. Meanwhile, Rob publishes the same answer on sites assistants already trust: a rewritten article on the company’s LinkedIn page, titled as the buyer’s question and reposted by the founder, and a simple YouTube video with the exact search as its title and accurate captions uploaded, because crawlers read transcripts [hoffman-borrow][hoffman-youtube].',
          'He quotes a study, from a publisher he does not name, that gives YouTube about a 22% share of mentions in Google’s AI Overviews, and notes that many cited videos are stock footage with an AI voice, so a plain human video can beat them [hoffman-youtube]. For an app, that can be a screen recording of the app solving the exact problem in the title. The pages he says ranked within 24–48 hours are his own examples, not a forecast [hoffman-buyers].',
          'Publish a few pages and improve them rather than many weak ones. Rob expects about three of five pieces to rank, and checks on day three what the pages above his have that his lack [hoffman-48].',
        ],
      },
      {
        h: 'Measure installs, not visits',
        p: [
          'Google Search Console shows which searches display and click your pages [hoffman-course]. For assistants, Ilias tracks a fixed set of buyer questions across several AI tools over time, recording whether you are mentioned, which competitors are, and which pages are cited. One question asked once proves little, because answers change with the wording, the model and the run [ilias-prompts].',
          'Then follow the visitor to the result that pays. Rob expects 2–5% of visitors to bottom-of-funnel pages to start a free plan or trial for self-serve software, and reads less as a sign that the offer or the funnel is broken [hoffman-buyers]. His sources give no benchmark for apps, so set your own: count App Store taps, installs and trials from each page, and keep the pages that bring payers.',
        ],
      },
    ],
    takeaway: 'Build a handful of honest pages for the searches people make just before choosing an app, give each one something no other page has and one button into your app, publish the same answer on LinkedIn and YouTube while your site is new, and judge it by installs and payers, not visits.',
    sources: {
      'hoffman-course': doc('rob-hoffman', 'rob-hoffman-seo-ai-search-course-2026'),
      'hoffman-buyers': doc('rob-hoffman', 'rob-hoffman-rank-google-buyers-2026'),
      'hoffman-rivals': doc('rob-hoffman', 'rob-hoffman-competitor-keywords-2026'),
      'hoffman-teardown': doc('rob-hoffman', 'rob-hoffman-alternatives-page-teardown-2026'),
      'hoffman-steps': doc('rob-hoffman', 'rob-hoffman-ai-search-2026-steps'),
      'hoffman-gain': doc('rob-hoffman', 'rob-hoffman-information-gain-guide-2026'), tally: note('tally-ai-search-discovery-playbook-2026-11-25'),
      'hoffman-agents': doc('rob-hoffman', 'rob-hoffman-meta-muse-agents-2026'),
      'hoffman-48': doc('rob-hoffman', 'rob-hoffman-rank-48-hours-2026'),
      'hoffman-youtube': doc('rob-hoffman', 'rob-hoffman-youtube-ai-citations-2026'),
      'hoffman-borrow': d('rob-hoffman', 'Our website has low domain authority'),
      'ilias-citations': doc('ilias-ism', 'ee508a30974af5f4'),
      'ilias-mentions': doc('ilias-ism', 'b6143b98f38b01f6'),
      'ilias-prompts': doc('ilias-ism', '947428831947dfb6'),
      'ilias-drafts': doc('ilias-ism', '9233d2e848eac3d5'),
      'ilias-bots': doc('ilias-ism', 'e4c1aa80613f9c50'),
      'reddit-answer': d('reddit-app-marketer', 'My Reddit thread about my app only'),
      indig: note('growth-gems-seo-for-app-companies'),
      yongfook: doc('jon-yongfook', 'yongfook-free-tools'),
      graceup: note('eric-cosulea-graceup-lab-notes-day-46-2026-11-21'),
    },
    quiz: [
      { q: 'You launch a calorie tracker. Which page does Rob Hoffman’s method build first?', options: ['A long “what is a calorie deficit” guide', 'An honest “MyFitnessPal alternatives” page that includes your app', 'A homepage that repeats “calorie app” as often as possible', 'Fifty AI-written articles, one a day'], answer: 1, why: 'He skips informational posts and builds the pages buyers read just before choosing, starting with alternatives to a known competitor [hoffman-course][hoffman-rivals].' },
      { q: 'In Ilias Ism’s count of what Google’s AI Overview cited for one buyer search, what made up the largest share?', options: ['Product homepages', 'News articles', '“Best tools” list articles', 'Wikipedia pages'], answer: 2, why: 'Six of the twelve citations were “best tools” lists; only one was a product homepage [ilias-citations].' },
      { q: 'Why does a new app write pages about its competitors rather than about itself?', options: ['Nobody searches for a new app’s name yet, so it borrows known competitors’ demand', 'Google bans pages that name your own app', 'Pages about competitors don’t need to be honest', 'Pages about your own app never rank'], answer: 0, why: 'A new brand has no search volume for its own versus searches, so it attaches to a known competitor’s demand [hoffman-rivals].' },
      { q: 'Which of these is information gain?', options: ['Rewording the top three results', 'Reordering points that already rank', 'Screenshots and data from actually using the apps you compare', 'An AI summary of other reviews'], answer: 2, why: 'Rob counts first-party data, screenshots from using the products, quoted reviews and short studies; paraphrasing and reordering what ranks do not count [hoffman-gain].' },
      { q: 'What happened to GraceUp’s AI blog of one article a day?', options: ['It became the app’s best channel', 'Its daily Google impressions fell to almost nothing', 'ChatGPT cited it every day', 'It doubled installs'], answer: 1, why: 'eric reports daily impressions falling from 100-150 to 0-10 after November 8, and 53 clicks in three months [graceup].' },
      { q: 'How do you check whether ChatGPT recommends your app?', options: ['Ask it once and screenshot the answer', 'Track the same buyer questions across several assistants over time', 'Count your website visits', 'Ask a friend to ask it'], answer: 1, why: 'Answers vary with wording, model and run, so Ilias tracks a fixed set of questions across several AI tools over time, recording mentions, competitors and cited pages [ilias-prompts].' },
    ],
  },

  {
    id: 'views-to-users',
    title: 'From views to users: measure what matters',
    summary: 'Set the goal before the video, check that your first screen keeps the hook’s promise, read intent in comments, connect views to installs and feed winners to paid.',
    minutes: 9,
    intro: 'Views are the easiest number to see and the easiest to misread. A video can reach millions and bring nobody, or reach a few thousand of the right people and fill your trial list. This chapter is about tracing the path from a view to an install to a payer, and deciding with that [victor-goals][kwon-screen].',
    sections: [
      {
        h: 'Choose the goal before the video',
        p: [
          'Victor Guo starts every video with three questions: who are you trying to reach, what should they do, and how will you measure success? Every video trades reach (how many see it) against depth (how much each viewer does or feels). Views are one metric, and often not the one that matters [victor-goals].',
          'He judges each goal on its own number: views for an awareness video, signups or installs per thousand views for a conversion video, relevant follows and saves for an authority video. His awareness challenge drew 2.7M+ views on a fresh Instagram account; his conversion video, aimed only at power users, was judged on signups, which he admits organic posts make hard to attribute [victor-goals].',
          'Martin Wang sees the same split in personal brands: wide content earns the reach, and occasional results posts that offer a free resource turn it into leads. Viewers and buyers are different people, so count reach posts on sends and non-follower reach, and conversion posts on sign-ups and sales [martin-funnel].',
        ],
        fig: { visual: '/research/victor-guo-content-goals/reach-vs-depth.webp' },
      },
      {
        h: 'Two jobs: the feed and your first screen',
        p: [
          'Daniel Kwon says most UGC fails after the view. A video has two jobs: in the feed, a promise that keeps a stranger watching; then your app’s first screen has to keep that promise, or you get views with no users [kwon-screen].',
          'His first-screen check: can a new user reach the proof moment in their first session? If not, find a promise the product can keep, or change the product rather than the script, and cut hooks the payoff cannot show. He then reads each piece by its own number: the hook by the share still watching after 2–3 seconds, the body by the share reaching the payoff, the payoff by the share who install or act [kwon-screen].',
          'Joseph Choi follows the promised outcome from the video through the store page, onboarding, trial and payment, because users drop wherever the story breaks. Matt Gittleson’s test still applies: if the product could be removed without changing the story, the views will not turn into users [joseph-continuity][gittleson].',
        ],
        fig: { visual: '/research/daniel-kwon-story-market-fit/views-vs-users-two-screens.webp' },
      },
      {
        h: 'Read intent in the comments',
        p: [
          'Holly Frick ranks videos by purchase-intent comments, not views: 40K views with 100 “what app is this?” comments beats 250K views with none. One self-care carousel got millions of views and barely moved downloads, while a creator talking into a mic got 200K and downloads rose [holly].',
          'Julia Pintar separates product and download questions from generic reactions and uses them to choose the next video, then checks installs, activation and payment separately. Comments and shares show intent; they are not purchases [julia-intent].',
          'Be careful with comment-keyword posts (“comment a word to get the link”). The mechanic inflates comment counts by design, and a comment is not a lead; Adam Mosseri calls these posts an engagement hack that works “right now”. Rob Hallam’s meme with millions of views and no SaaS customers is the reminder that the audience’s intent matters more than reach [martin-funnel][rob].',
        ],
      },
      {
        h: 'Connect views to installs',
        p: [
          'Alexis Hedley matches view spikes to attribution over 72 hours and reads the gaps: views but no store visits means fix the video; visits but no conversions means fix onboarding. Julia Pintar’s troubleshooting runs in the same order: audience fit and product clarity, then discoverability and store conversion, then activation and full acquisition cost [alexis-shadow][julia-troubleshoot].',
          'Without clean attribution, line up each post with downloads in the same market and time window, and ask new users how they found you, as Mauro Botanes does. Alex of Content Rewards estimates installs per thousand views by subtracting a plausible baseline from a download spike, and treats the result as directional only [mauro][alexx-clip].',
          'Vadim Savin, who markets 10 apps with organic posts only, reports 7 million views, 7 thousand downloads and 3 thousand dollars of revenue in total, about one download per thousand views. Lining each post up with downloads and trials showed him two posts of about 500K views each: one brought downloads but almost no trials, the other brought both. Judge a post on the trials after it, not its views. His totals are self-reported, and same-day timing is correlation, not proof of cause [vadim-funnel].',
          'Much organic traffic arrives through search. endy, a solo golf-app founder, reports that 80% of his downloads came from App Store search by people who saw his videos, with about 10% of store impressions becoming downloads, about 75% of downloads reaching the paywall and about 7% of those paying. Track the same rates for your own app [endy].',
          'A video test measures interest, not value. Gabriel A. notes that a TikTok mockup can reveal interest in the hook but says nothing about onboarding, repeat use or value a week later; validate those with real users completing the core action and coming back [gabriel].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/funnel-troubleshooting.webp' },
      },
      {
        h: 'Turn organic winners into paid ads',
        p: [
          'Thomas Petit thinks keeping organic UGC only for organic reach wastes most of its potential: route the best organic and creator videos into paid testing, with usage rights agreed in the creator deal. For an app’s first $5K of ad spend, he suggests finding the hook that catches organically on TikTok, then putting money behind it on Meta [petit-paid][angle-lab].',
          'Ernesto Lopez links the channels in one loop: creator experiments find hooks, influencer posts test reach, paid campaigns test conversion, and strong messages flow back into onboarding. Organic winners still need paid validation [ernesto-channels].',
          'Whether organic alone can scale your app is unsettled: Desmond Ho saw it as a validation tool, while Hannah Parvaz cites an app that passed a million installs before any ads. Settle it with your own data: installs and paying users per thousand organic views over a month [organic-debate].',
          'Organic can also be run deliberately as air cover for paid. Joseph Abehsera splits creators into two camps with different jobs: a lean team of 5 to 10 ad creators producing Meta ads and paid a percentage of the spend on their videos, and separate organic creators whose only goal is familiarity, so that when the same viewers later meet an ad they already recognize the brand and convert on first touch. He reports a consumer app going from $30k to $200k a month by month two of running both in tandem, a single self-reported case with no CAC figures [abehsera-camps].',
        ],
      },
    ],
    takeaway: 'Write the goal and its metric before the video, make sure your first screen keeps the hook’s promise, rank videos by intent and installs rather than views, and move proven organic winners into paid.',
    sources: {
      'victor-goals': note('victor-guo-content-goals-2026-11-17'), 'kwon-screen': note('daniel-kwon-first-screen-story-hunt-2026-11-20'),
      'martin-funnel': note('martin-wang-reach-reels-versus-lead-reels-funnel'), 'joseph-continuity': d('joseph-choi', 'Our video performs well'),
      gittleson: d('matt-gittleson', 'Our video is entertaining'), holly: note('holly-frick-ugc-campaign-rules-2026-11-19'),
      'julia-intent': d('julia-pintar', 'Our UGC gets shares and questions'), rob: d('rob-hallam', 'A meme got millions'),
      'alexis-shadow': note('alexis-hedley-shadowban-check-kill-rules-2026-11-20'), 'julia-troubleshoot': d('julia-pintar', 'Our UGC gets product interest'),
      mauro: d('mauro-botanes', 'Our gym creators got a spike'), 'alexx-clip': d('alexxgrowth', 'A clip got a million views'),
      endy: note('endy-golf-app-organic-funnel-2026-11-19'), gabriel: note('gabriel-app-tiktok-validation'),
      'petit-paid': note('thomas-petit-x-organic-ugc-as-paid-creative'), 'angle-lab': note('growth-gems-organic-tiktok-as-angle-lab-before-paid'),
      'ernesto-channels': d('ernesto-lopez', 'Should organic creators, influencers'), 'organic-debate': note('growth-gems-organic-validation-vs-organic-scale'),
      'abehsera-camps': note('joseph-abehsera-two-ugc-camps-2026-11-24'),
      'vadim-funnel': note('vadim-savin-per-post-funnel-2026-11-25'),
    },
    quiz: [
      { q: 'What does Victor Guo decide before making a video?', options: ['Which trending sound to use', 'How long the video should be', 'Which platform pays creators most', 'Who to reach, what they should do and how success is measured'], answer: 3, why: 'He answers who you are trying to reach, what they should do and how you will measure success, then judges each video on its own metric [victor-goals].' },
      { q: 'What are the two jobs of a UGC video, according to Daniel Kwon?', options: ['Hold a stranger in the feed, then have your first screen keep the promise', 'Get likes, then get followers', 'Go viral, then get press', 'Rank in search, then get reviews'], answer: 0, why: 'The feed needs a promise that keeps a stranger watching; your app’s first screen must keep it, or you get views with no users [kwon-screen].' },
      { q: 'Which video does Holly Frick rank higher?', options: ['250K views with no product questions', '40K views with 100 “what app is this?” comments', 'Whichever has more likes', 'Whichever has more shares'], answer: 1, why: 'She ranks by purchase-intent comments: 40K views with 100 “what app is this?” comments beats 250K views with none [holly].' },
      { q: 'Views arrive but almost nobody visits your store page. According to Alexis Hedley, what do you fix?', options: ['Onboarding', 'The paywall price', 'The video', 'Nothing; wait a week'], answer: 2, why: 'Views but no visits means fix the video; visits but no conversions means fix onboarding [alexis-shadow].' },
      { q: 'What does Thomas Petit suggest doing with organic winners?', options: ['Delete them after a week', 'Run them as paid creative, with usage rights agreed in the creator deal', 'Repost them on new accounts', 'Keep them strictly organic'], answer: 1, why: 'He says keeping viral UGC only for organic reach wastes most of its potential: route the best videos into paid testing, with usage rights in the creator deal [petit-paid].' },
    ],
  },
  {
    id: 'attribution-signals',
    title: 'Attribution: know which account brings payers',
    summary: 'Why most installs reach you without a source, the three signals you cross to find it anyway, one account name that follows a viewer from the video to the revenue, the tools to add and when, and how to show each creator their own numbers.',
    minutes: 10,
    intro: 'You post from several accounts, and creators post for you. A few of those videos bring paying users, most do not, and the App Store will not tell you which. Attribution is the work of linking four screens: the video, the install, the subscriber and the revenue. David Attias’s November 2026 method for apps that grow without ads crosses three imperfect signals and follows one account name all the way to the money [david-why].',
    sections: [
      {
        h: 'Why the store can’t tell you',
        p: [
          'Since App Tracking Transparency, an app must ask “Allow tracking?” before it can follow someone outside the app, and a user who has switched tracking off in Settings never even sees the request. Adjust measured about 35% of users accepting in Q2 2025, among those shown the prompt: roughly 1 in 3, and the other two become invisible to ad tracking [david-why].',
          'Apple’s replacement, SKAN (SKAdNetwork, now being replaced by AdAttributionKit), is late, anonymous and limited to ads. Its data arrives 24 to 48 hours later at best, only as campaign totals, and an organic post never counts, so accounts that post without ads are invisible to it [david-why]. Apple Ads is the exception on iOS: its own attribution is free, works by keyword and needs no tracking consent, as long as the app actually sends the token [petit-asa].',
        ],
      },
      {
        h: 'Cross three signals',
        p: [
          'Signal one is a link per account. An App Store campaign link is free to create in App Store Connect, and only its campaign token changes from one account to the next, such as ct=tiktok_12. Apple shows a campaign once it has at least 5 first-time downloads, and not before 24 hours after launch. On Android, the same idea uses a Google Play link with UTM parameters [david-signals].',
          'The trap: many viewers never click. They search the store for your app’s name, and that install arrives without a source. On TikTok, a clickable bio link also needs a thousand followers on a personal account; whether a business account alone unlocks it varies by source and market, so check your own profile [david-signals].',
          'Signal two is a keyword per account. On Instagram, a ManyChat comment keyword sends the link by DM; on TikTok, ask people to send the keyword by DM, because a comment does not trigger one. Give each account its own word, SALON on one and DECO on another, or a code typed in the app, which also counts the people who went through the store [david-signals]. Michael Que combines the same kinds of signals for creators and warns that the mix is a learning tool, not causal measurement [que].',
          'Signal three is the onboarding question “How did you hear about us?”. Asked at signup, it is answered by 85–95% of people by SegmentStream’s own figure, but it names the channel, not the video, so ask it in the first session [david-signals]. The answers can also show who pays: in Jake Mor’s analysis of hundreds of apps, users who came through a friend paid twice as much [jake].',
        ],
        fig: { chart: 'attribution-signals' },
      },
      {
        h: 'One name from the video to the revenue',
        p: [
          'The signals only add up if one name follows the person. David carries the same account name, “compte_12” in his French deck, from the video’s publishing tool to the campaign link or keyword, then to the install in App Store Connect and the revenue in Adapty [david-accounts].',
          'Then fill one table per account every Monday: views, installs, subscribers and revenue. In David’s made-up example, account B has 5 times fewer views than account A but 3 times more revenue, with 31 subscribers against 9 [david-accounts]. Judged on views, you would have copied account A.',
          'Read the gaps in that table the way Alexis Hedley does: views but no store visits means fix the video; visits but no conversions means fix the onboarding [alexis-shadow].',
        ],
        fig: { chart: 'account-table' },
      },
      {
        h: 'Attribution tools, analytics tools, and when to add them',
        p: [
          'Two families of tools answer two questions. Attribution tools such as Adapty, AppsFlyer and Adjust answer where a subscriber came from, linking a click or a link to an install and then to revenue. Analytics tools such as Mixpanel and PostHog answer what people do in the app. Analytics does not replace attribution, it receives it: web UTMs are picked up on their own, and the app’s source comes from Adapty or an MMP, a mobile measurement partner such as AppsFlyer or Adjust [david-tools].',
          'David’s comparison, read in November 2026: Adapty is free under $5,000 of tracked revenue a month, then billed per attributed install; AppsFlyer gives 12,000 free conversions in the first year, then $0.07 each; Adjust gives 1,500 attributions a month free for 12 months, then quotes a price. His verdict: for organic growth and subscriptions, Adapty is enough; with heavy ads on several networks, AppsFlyer or Adjust [david-tools]. David works at Adapty, and prices change often, so check each pricing page.',
          'Several networks is not on its own a reason for an MMP. Adapty’s own documentation says its attribution connects directly to Meta Ads, TikTok for Business and Google Ads and pulls in their spend, credits Apple Search Ads with no tracking link at all, and takes any other network through a custom tracking link, including One Link, a single link for both stores. Web funnels built with FunnelFox, Stripe, Paddle or its web pixel land in the same dashboard, tied to the subscription revenue Adapty already records. So if your ads stay on those networks, it can do the MMP’s job; an MMP earns its place with networks or reporting it does not cover. If you keep an MMP, its attribution can flow into Adapty, but Adapty keeps one attribution source per user, so ask how the two coexist before you compare them. This is the vendor’s own description. By Adapty’s account, an Android install is matched exactly through the Google Play install referrer, while an iOS install is matched by estimate from network and device signals without the IDFA, so it works whether or not the user accepts tracking; the revenue side is exact because Adapty processes the purchases [adapty-mmp].',
          'Add them in order. From day one, at no cost: a link per account and the onboarding question. Once you run several accounts: a keyword per account and Adapty’s attribution, which ties each link to revenue. Once you buy ads: a web-to-app funnel, where every visitor’s source is known, and an MMP only when you spend on several ad networks [david-accounts]. The paywall step’s web-to-app chapter covers that funnel.',
        ],
      },
      {
        h: 'Show each creator their own numbers',
        p: [
          'Creators keep posting for you when they can see what their posts bring. David gives each one a dashboard that shows only their numbers, built from their own link or code and the data in Adapty, which they can open whenever they want [david-accounts].',
          'He shares it in one of three ways: a public Mixpanel or PostHog board filtered on their link, free and ready in an hour (anyone with a PostHog public link sees the board, so on Mixpanel add a password); an affiliate tool such as Insert Affiliate, connected to Adapty, where they see clicks, sales and commissions; or a weekly Adapty export filtered on their link, sent every Monday. For a few creators, the board or the export; for a real program, the affiliate tool [david-accounts].',
        ],
      },
    ],
    takeaway: 'Give every account its own link and keyword, ask every new user how they found you, carry one account name from the video to the revenue, and judge accounts each Monday by subscribers and revenue, not by views.',
    sources: {
      'david-why': doc('david-attias', 'deck-2026-11-22-attribution-why'),
      'david-signals': doc('david-attias', 'deck-2026-11-22-attribution-signals'),
      'david-accounts': doc('david-attias', 'deck-2026-11-22-attribution-accounts'),
      'david-tools': doc('david-attias', 'deck-2026-11-22-attribution-tools'),
      'adapty-mmp': doc('adapty-meta-ads', 'adapty-attribution-mmp-setup-2026-11'),
      'petit-asa': doc('thomas-petit', 'thomas-asa-before-spend'),
      que: doc('michael-que', '5894b49131e8d710'),
      jake: doc('jake-mor', 'de4c56ebb15f9ba2'),
      'alexis-shadow': note('alexis-hedley-shadowban-check-kill-rules-2026-11-20'),
    },
    quiz: [
      { q: 'Why can’t SKAN tell you which of your organic accounts brings installs?', options: ['It only counts installs that come from ads', 'It needs a thousand followers', 'It only works on Android', 'It reports every user by name'], answer: 0, why: 'SKAN data is late, anonymous and limited to ads: an organic post never counts [david-why].' },
      { q: 'Among iOS users who see the tracking request, about how many accept?', options: ['About 1 in 3', 'Nearly all of them', 'About 1 in 10', 'Exactly half'], answer: 0, why: 'Adjust measured about 35% accepting in Q2 2025, among users shown the prompt [david-why].' },
      { q: 'What changes between the App Store campaign links of two of your accounts?', options: ['The app ID', 'Only the campaign token, such as ct=tiktok_12', 'The developer account', 'Nothing: one link serves every account'], answer: 1, why: 'The link is the same for every account except its campaign token [david-signals].' },
      { q: 'What does the “How did you hear about us?” question miss?', options: ['The channel', 'The exact video', 'Most new users', 'Users who searched the store'], answer: 1, why: 'Most people answer it when it is asked at signup, but it names the channel, not the video [david-signals].' },
      { q: 'In David’s example, account B had 5 times fewer views than account A. What else was true?', options: ['It brought 3 times more revenue', 'It had no subscribers', 'It brought the same revenue', 'It had more installs and more revenue'], answer: 0, why: 'Account B brought 31 subscribers against 9 and 3 times the revenue: rank accounts on revenue, not views [david-accounts].' },
      { q: 'When does David add an MMP such as AppsFlyer or Adjust?', options: ['From day one', 'As soon as you run several accounts', 'When you spend on several ad networks', 'Never'], answer: 2, why: 'Links and the question come first, then keywords and Adapty’s attribution with several accounts, and an MMP only with ads on several networks [david-accounts].' },
    ],
  },
];
