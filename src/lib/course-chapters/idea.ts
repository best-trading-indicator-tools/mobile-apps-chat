import type { Chapter, LessonSource } from '../course-lessons';

// Step "idea": pick an idea people already pay for. Six chapters, each closed by a quiz.
// Every number in a paragraph, a right answer or an explanation appears in a source that text cites.

const d = (mentor: string, q: string): LessonSource => ({ kind: 'decision', mentor, q });
const note = (id: string): LessonSource => ({ kind: 'note', id });
const doc = (mentor: string, id: string): LessonSource => ({ kind: 'doc', mentor, id });

export const chapters: Chapter[] = [
  {
    id: 'money-already-flows',
    title: 'Find a problem people already pay to fix',
    summary: 'Start from a painful problem, check that several apps earn from it, and read revenue estimates for what they are.',
    minutes: 8,
    intro: 'Most first apps fail for a reason that has nothing to do with code: nobody was paying to solve that problem before, and nobody starts because a new app appears. This chapter shows you how to pick a problem first, then check that money already changes hands around it, and how to read the revenue figures you find without fooling yourself.',
    sections: [
      {
        h: 'Start from a problem, not a feature',
        p: [
          'EP’s advice is to start from problems you understand through your own work or your own spending, then look for signs that others share them: communities that discuss them, money already spent on them, costly workflows. A busy forum or an exciting trend on its own is not proof that anyone will buy [ep-market].',
          'Alex Slater looks for problems people are a little ashamed to talk about but would pay to make go away. His quick test: would you pay about $30 a year to make this problem disappear? He also prefers problems the founder knows personally, because the messaging then rings true to the people who have them [slater-doc].',
          'So before you open a code editor, write the problem in one sentence, in the words of the person who has it. “An app for habits” is a category. “I relapse every weekend and nothing I have tried keeps me accountable” is a problem you can check.',
        ],
      },
      {
        h: 'The shape of a niche worth entering',
        p: [
          'Once you have the problem, search its keyword in a revenue tool and look at who earns. Alex Slater’s rule of thumb: if every app in the niche shows under about $5K a month, he would avoid it. If one heavily advertised leader dominates, entry is hard because the users ready to pay already have that app. His best opening is an incumbent that earns but stays invisible: Brainbuddy at roughly $100K a month, whose onboarding he adapted for a younger audience [slater-doc][slater].',
          'Lino Leighton sets a similar bar in his July 2026 playbook: a painful, emotional daily problem in a niche where several apps already earn $10K+ a month [lino]. Jacob Rodri starts from apps estimated above $50K a month and launched within the past year, then looks for a better version to build [rodri-demand]. Their thresholds differ, but the logic is the same: several apps earning is a better sign than one giant or none.',
          'Free giants are a separate trap. Alex Slater cites Google Translate: when a free product already does the job well, a paid substitute is hard to sell [slater-doc].',
          'The wider market explains why those bars matter. In a large cross-app benchmark, 66% of revenue-earning apps make under $500 a month and that bottom tier’s median proceeds fell 40% last year, while apps at $500K+ a month take about half of all proceeds. The climbers move fast: among the 1 in 4 apps that climbed a tier within the year, the median run from $500 to $10K a month took 3 months [ml-tiers].',
        ],
        fig: { chart: 'ideas-receipts' },
      },
      {
        h: 'Read revenue estimates for what they are',
        p: [
          'The revenue numbers in tracking tools are models, not bank statements. Jacob Rodri treats them as the start of a hypothesis, to be checked against the audience, the ads those apps run, their reviews and the product itself, before you commit resources [rodri]. Even his own research tool describes its revenue figures as modeled from rankings and other signals [rodri-method].',
          'Ad-spend estimates deserve the same caution. Rodri’s point: before you assume an app grew on viral videos alone, ask whether it also buys distribution. An estimate can suggest a paid budget, but it proves neither the spend, the profit nor the return [rodri-ads].',
          'Estimates can also miss money. Adam Lyttle notes that a competitor’s App Store revenue estimate may not include web sales [lyttle]. The receipts on Sauce say the same about themselves: revenue figures are estimates for the whole app, and chart ranks come from one day, in the US store only, top 100 per chart [ideas]. Use the numbers to choose which apps to study closely, not to forecast your income.',
        ],
      },
      {
        h: 'Crowded does not always mean closed',
        p: [
          'A crowded category can still hide a narrow job nobody serves well. In February 2026 Adam Lyttle started from search demand and found Bible commentary as a narrower job inside the crowded Bible category, with tool scores of 33 popularity and 63 difficulty that day. His product idea was easier access to real scholarly commentaries, not generated answers [lyttle][lyttle-crowded].',
          'His more recent posts temper that optimism. In November 2026 he wrote that an app strategy that worked before AI is harder now, because categories are saturated and simple apps are harder to get approved, and that the next step is to treat apps as real products [lyttle-sat]. He also wrote that utility apps relying on App Store search are not as viable anymore [lyttle-aso]. Read his earlier example as a method, and his latest view as the current warning: a narrow job still needs a real product difference and a way to reach people beyond search.',
          'The same move works after launch, when bigger rivals start to outspend you. Max Hirsch says Maxed AI had a $15K month, then his paid ads fell below 1 ROAS as CPMs rose and fitness apps such as Hevy paid creators nearly 3x what he could. In December 2026 he niched down to couples and friend groups who lift together, rebuilt the app around shared commitments and renamed the store page. He reports download-to-paid up significantly on new ads, at only about $3K over 28 days but more profitable, a self-reported early result [maxed-niche].',
        ],
      },
    ],
    takeaway: 'Write the problem in your user’s words, check that several apps already earn from it without one giant owning it, and treat every revenue estimate as a lead to investigate, not a forecast.',
    sources: {
      'ep-market': note('ep-signal-business-strategy--how-do-i-pick-a-market-and-problem-to-solve'),
      'ml-tiers': note('monetization-ladder-2026-revenue-tiers'),
      'slater-doc': doc('alex-slater', 'slater-blueprint-idea-validation'),
      'maxed-niche': doc('max-hirsch', 'max-hirsch-maxed-ai-niche-down-couples-after-paid-roas-fell-2026-12-12'),
      slater: d('alex-slater', 'How do I check on Sensor Tower'),
      lino: doc('lino-leighton', 'f96b78ae6d456203'),
      'rodri-demand': doc('jacob-rodri', 'demand-before-build'),
      rodri: d('jacob-rodri', 'A competitor tool says'),
      'rodri-method': doc('jacob-rodri', 'appkittie-public-method'),
      'rodri-ads': doc('jacob-rodri', 'ad-spend-estimates'),
      lyttle: doc('adam-lyttle', '3f823a96088584ac'),
      'lyttle-crowded': d('adam-lyttle', 'Can I build a useful app in a crowded'),
      'lyttle-sat': doc('adam-lyttle', '40ca6055c3aeb168'),
      'lyttle-aso': doc('adam-lyttle', '0e59c03acfcfbdaa'),
      ideas: { kind: 'data', id: 'ideas' },
    },
    quiz: [
      {
        q: 'You search your problem keyword and find one heavily advertised leader that everyone knows. What does Alex Slater conclude?',
        options: ['Entry is hard, because the users ready to pay already have that app', 'It is the best possible niche, because the demand is proven', 'Copy the leader’s ads and outspend it', 'Lower your price below the leader’s'],
        answer: 0,
        why: 'He avoids niches where one heavily advertised leader owns the high-intent users and prefers an incumbent that earns but does not dominate attention [slater].',
      },
      {
        q: 'Every app in a niche shows under about $5K a month. What does Alex Slater do?',
        options: ['He enters it, because competition is weak', 'He avoids the niche', 'He raises the price to stand out', 'He waits a year for the niche to grow'],
        answer: 1,
        why: 'If every app shows under about $5K a month, he would avoid the niche [slater-doc].',
      },
      {
        q: 'A revenue tool says a competitor earns a lot. How should you use that figure?',
        options: ['As proof that your version will earn the same', 'As the competitor’s audited income', 'As the start of a hypothesis, checked against audience, ads, reviews and product', 'As a reason to skip talking to users'],
        answer: 2,
        why: 'Jacob Rodri uses estimated revenue with audience, creative, review and product research to form a testable hypothesis, and explains the uncertainty before committing resources [rodri].',
      },
      {
        q: 'What is the safer sign in a niche, according to the founders in this chapter?',
        options: ['No app earns anything yet, so you will be first', 'One free product already does the job', 'One giant earns everything', 'Several apps already earn from the problem'],
        answer: 3,
        why: 'Lino Leighton looks for a niche where several apps already earn $10K+ a month [lino].',
      },
      {
        q: 'Adam Lyttle found an opening in a crowded category in February 2026. What did he say more recently, in November 2026?',
        options: ['That simple apps are harder now because categories are saturated, so treat apps as real products', 'That crowded categories are always the easiest to enter', 'That App Store search is the only channel a utility app needs', 'That AI-generated answers are the best way to stand out'],
        answer: 0,
        why: 'His November 2026 post says the earlier simple-app strategy is harder because categories are saturated and approval is stricter, and recommends treating apps as products [lyttle-sat].',
      },
    ],
  },

  {
    id: 'complaints-angle',
    title: 'Read the complaints to find your angle',
    summary: 'Low ratings, reviews and comments tell you what the apps that earn get wrong, in the words your users will use.',
    minutes: 8,
    intro: 'An app that already earns has users who are already unhappy about something. Their complaints are the cheapest market research you will ever get: they name the problem, the failed workaround and the exact words you will later put on your store page. This chapter shows where to collect them, how to sort them and how to turn one into the difference that makes people switch.',
    sections: [
      {
        h: 'Demand plus dissatisfaction',
        p: [
          'Jacob Rodri’s search combines money and unhappiness: filter for apps above an estimated $50K a month, sort them by rating from lowest to highest, and look at how the weakest-rated ones could be improved [rodri-ratings].',
          'A low average alone proves nothing, though. Read the recent reviews and check that they are about the current version: a complaint the developer has since fixed is not your opening. What you are looking for is one repeated, fixable problem [rodri-ratings]. Remember too that the reviews Apple shows on a store page are a small selection, not a sample of all reviews [ideas].',
        ],
      },
      {
        h: 'Collect the words, not just the stars',
        p: [
          'Marcus Burke combines six research pools: Reddit, app-store reviews, social comments, competitor reviews, support tickets and reviews of relevant books. He sorts what he finds into triggers, pains, desired outcomes, objections, failed alternatives and emotional language [marcus].',
          'Alexis Hedley starts from App Store reviews that begin with “I downloaded this because…” and pulls out the top 3 problems people mention [alexis]. Marcus Burke warns about the limit: people who write reviews and comments choose to, so they are not a representative sample. Use them to form hypotheses, then check those against real user research [marcus].',
          'Keep the exact phrases in a document. Hannah Parvaz records customer conversations to build banks of the words people use, and notes that the real competitor is often doing nothing at all [psych]. If your future users currently “do nothing”, your angle has to beat inertia, not just the leading app.',
        ],
      },
      {
        h: 'Go where people talk about the problem',
        p: [
          'Short videos show you a trend; longer forum posts show you the context behind it. The App Mafia course suggests reading the communities around an audience for what people struggle with, what they have already tried and which solutions they ask for, directly or indirectly [am-reddit].',
          'Connor Burd reads social comments for questions that keep coming back, then finds the creator who already reaches the people asking them [burd]. Julia Pintar adds a search tip: look up the outcome your customer wants, not your software category. For a note-taking app, that means better grades or understanding a manager’s meeting [julia].',
          'All of this is a signal, not proof. A vocal community is not a representative market, and comments show interest, not purchases [am-reddit][burd].',
        ],
        fig: { visual: '/research/julia-pintar-ugc-101/content-research.webp' },
      },
      {
        h: 'Turn the complaint into one real difference',
        p: [
          'David Attias, maker of STOPPR, recommends studying a viral app with reported revenue above $100K a month as a signal worth investigating. His November 7 clarification, which builds on his July correction, is the current version of his advice: in a new niche, validate the need, write original copy, colors, imagery and flows, and design one distinctive feature that solves a problem specific to those users [stoppr][david-clone].',
          'A renamed clone with cosmetic changes gives people little reason to switch, and by his own account his earlier one-to-one copy of an onboarding was a mistake [stoppr][david-clone]. The App Mafia course draws the same line: learn from comparable apps, but do not ship an unchanged copy [am-comp].',
          'So finish this step with one sentence: “Unlike the apps that earn today, mine does X for Y people.” X should come from a complaint you saw repeated, and Y should be people you can name and reach.',
        ],
      },
    ],
    takeaway: 'Pick an app that earns and still disappoints, collect its users’ complaints in their own words, and build one difference that answers the most repeated one.',
    sources: {
      'rodri-ratings': doc('jacob-rodri', 'ratings-opportunity'),
      ideas: { kind: 'data', id: 'ideas' },
      marcus: note('marcus-meta-workflows-2026-audience-research'),
      alexis: note('alexis-hedley-ugc-research-process-parrot-2026-11-20'),
      psych: note('growth-gems-customer-psychology-conversations'),
      'am-reddit': note('appmafia-1-1-2-reddit-and-x'),
      burd: d('connor-burd', 'People already ask about the problem'),
      julia: note('julia-ugc-101-content-research-source'),
      stoppr: note('david-attias-stoppr-adapting-a-proven-app'),
      'david-clone': d('david-attias', 'I want to clone a successful app'),
      'am-comp': note('appmafia-1-2-0-competitive-analysis'),
    },
    quiz: [
      {
        q: 'An app that earns well has a low average rating. What should you check before calling it an opening?',
        options: ['Whether its icon looks dated', 'Whether recent reviews describe a repeated, fixable problem in the current version', 'Whether its price is above the category median', 'Whether it has fewer than ten screenshots'],
        answer: 1,
        why: 'Jacob Rodri’s angle is demand alongside dissatisfaction, but a low average rating alone does not establish an opportunity: read recent reviews for a repeated, fixable problem in the current version [rodri-ratings].',
      },
      {
        q: 'Why are reviews and comments not enough to prove a need on their own?',
        options: ['They are always fake', 'Apple hides all negative reviews', 'The people who write them choose to, so they are not a representative sample', 'They only appear after an app is a year old'],
        answer: 2,
        why: 'Marcus Burke notes that self-selected comments and reviews are not a representative audience sample; use them for hypotheses and check against real user research [marcus].',
      },
      {
        q: 'Julia Pintar researches a note-taking app. What does she search for?',
        options: ['“Note-taking app”', 'The names of competing apps', 'The most expensive keywords', 'The outcome the customer wants, such as better grades'],
        answer: 3,
        why: 'She searches the customer’s desired outcome instead of the software category: better grades or understanding a manager’s meeting [julia].',
      },
      {
        q: 'According to David Attias’s November 7 clarification, what turns a copy of a successful app into something worth launching?',
        options: ['Original copy, colors, imagery and flows plus one distinctive feature for that niche', 'A new name and a new mascot', 'Building it in public while copying the original', 'A lower price than the original'],
        answer: 0,
        why: 'He says to validate the need, create original language, colors, imagery and flows, and design one distinctive feature; a renamed clone with cosmetic changes gives users little reason to choose it [stoppr].',
      },
      {
        q: 'Hannah Parvaz says your real competitor is often…',
        options: ['The app with the most downloads', 'Doing nothing at all', 'The cheapest app in the category', 'A big tech company'],
        answer: 1,
        why: 'In her customer psychology conversations she notes the real competitor is often doing nothing [psych].',
      },
    ],
  },

  {
    id: 'audience-first',
    title: 'Start from people you can reach',
    summary: 'An idea includes its first users: how an audience, a creator or a community can be your distribution from day one.',
    minutes: 7,
    intro: 'Two founders can build the same app and get opposite results, because one of them already knew where the first thousand users would come from. Distribution is not a step you add after the build; it is part of the idea. This chapter covers ideas that start from an audience, what to do if you have none, and how to check that the people you can reach are people who pay.',
    sections: [
      {
        h: 'If you already have an audience',
        p: [
          'Sarah Perl’s route starts from the audience, not the app: look for a practice your audience already values and make it easier or more personal. Her Stella account began with a storytelling practice and an audience built before launch, an advantage a new founder may not have [perl].',
          'Jacob Rodri uses the same lens to judge apps: an Irish-learning app built by a teacher with an Instagram following, an astrology app built by an astrology creator. His hypothesis is that an audience already interested in the subject gives a new app its first distribution [rodri-dist].',
          'Jack Hopkins’s path to first sales is simple: share most of what you learned solving your own problem for free, offer one simple paid version on a plain page linked from your content, talk to the people who reply, and only build something bigger once they buy [hopkins].',
        ],
      },
      {
        h: 'If you don’t: borrow the audience’s questions',
        p: [
          'The App Mafia course’s first exercise uses other people’s audiences: read comments to propose up to ten app ideas, then keep three, each with its problem, basic function and intended audience. It is a shortlist of hypotheses, not validation [am-assign].',
          'Connor Burd’s version is more direct: when people already ask about a problem under TikTok videos, find the creator who reaches them, and if you can build the utility quickly, prototype the one thing that answers their question and put it in front of that audience [burd].',
          'If you can build but cannot sell, Connor McLaren’s advice is to look for a cofounder with complementary distribution skills. He contrasts weak demand for an earlier app with building QUITTR alongside partners [mclaren].',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-content-market-fit.webp' },
      },
      {
        h: 'Or start building your own audience now',
        p: [
          'Borrowing an audience is faster; building your own as the founder compounds, but slowly. James Smith started posting daily on Facebook in April 2014 and, two years later, had about three thousand followers and no online clients; the growth came after that, and he says nobody skips the years of repetitions. His rule is to pay in a little every day, about 45 minutes, and to start an email list early, because email is a channel you control [smith-slow].',
          'Mubbu treats X as the place to test ideas, then moves the winners to LinkedIn after about 30 days, and on to YouTube and email [mubbu-system]. For an app founder, that means posting what you learn while you build, so the people who share the problem already know you on launch day. The organic step shows how to write those posts.',
        ],
      },
      {
        h: 'Plan the channel with the product',
        p: [
          'Practitioners collected by Growth Gems agree that you prove the product before you spend, and add that the channel must be planned from the start. Gabe Kwakyi warns that pushing marketing money into a weak product kills it faster. Jack Shukman says The Way focused on product first and only started growth work after three or four months of strong feedback and retention. Another speaker adds that finding cheap, scalable installs is part of product-market fit and should be thought through from the start [gems-product].',
          'Your business model shapes that channel. Jay Raavi runs a social app with very low revenue per user and estimates a hard-paywall app could earn the same with roughly 10 to 20 percent of his users [raavi-arpu]. The App Mafia course makes a related point: a single-user utility gets feedback fast, while a social product must solve adoption again in each new community, as a campus marketplace did at every university [am-idea].',
        ],
      },
      {
        h: 'Make sure your audience is a buying audience',
        p: [
          'Reach is not the same as buyers. EP notes that large audiences with weak commercial results often have an audience-offer mismatch rather than a reach problem [ep-niche].',
          'Anada Lakra chose who not to serve: BoldVoice deliberately ignores beginners and charges intermediate and advanced speakers, unlike Duolingo’s free model for every level. She also saw that a humorous viral side project could win attention from people who may have no intent to pay [anada-int].',
          'Before you commit, write down who your first hundred users are, where they already spend their attention and why they would pay. If you cannot fill in all three, the idea is not finished yet.',
        ],
      },
    ],
    takeaway: 'Treat distribution as part of the idea: know who your first users are, where you will reach them and why those people, not just any viewers, will pay.',
    sources: {
      perl: d('sarah-perl', 'I have an audience'),
      'rodri-dist': doc('jacob-rodri', '5cb2fe7322927c10'),
      hopkins: d('jack-hopkins', 'How do I turn a small audience'),
      'am-assign': note('appmafia-1-1-assignment'),
      burd: d('connor-burd', 'People already ask about the problem'),
      mclaren: d('connor-mclaren', 'I can build an app but struggle'),
      'gems-product': note('growth-gems-product-before-paid-and-channel-fit'),
      'raavi-arpu': doc('jay-raavi', 'aea748e309ab5efb'),
      'am-idea': note('appmafia-1-0-1-idea-vs-execution'),
      'ep-niche': note('ep-signal-monetization-offers--which-niche-should-i-pick-to-actually-make-money-in-2026'),
      'anada-int': doc('anada-lakra', '2b2ee8bd0826d679'),
      'smith-slow': doc('james-smith', 'james-smith-first-2k-month-2026'),
      'mubbu-system': doc('mubbu', 'mubbu-150k-tiny-brand-2024'),
    },
    quiz: [
      {
        q: 'You have an audience but no app idea. What does Sarah Perl suggest?',
        options: ['Build whatever is trending this month', 'Look for a practice your audience already values and make it easier or more personal', 'Copy the top-grossing app in your category', 'Ask your audience to vote on random features'],
        answer: 1,
        why: 'Her route is to look for a practice the audience already values and make it easier or more personal [perl].',
      },
      {
        q: 'Jay Raavi runs a social app with low revenue per user. How many users does he estimate a hard-paywall app would need to earn the same?',
        options: ['About twice as many', 'About the same number', 'Roughly 10 to 20 percent of his user count', 'About half'],
        answer: 2,
        why: 'He estimates a hard-paywall app could earn the same with roughly 10 to 20 percent of his user count [raavi-arpu].',
      },
      {
        q: 'What does the first App Mafia exercise produce?',
        options: ['A validated business plan', 'A finished prototype', 'Proof that people will pay', 'A shortlist of three idea hypotheses taken from audience comments'],
        answer: 3,
        why: 'It uses audience comments to propose up to ten ideas, then selects three, as a hypothesis shortlist rather than validation [am-assign].',
      },
      {
        q: 'A creator with a big audience is weak at selling anything. What does EP say this usually reveals?',
        options: ['An audience-offer mismatch rather than a reach problem', 'A need for more followers', 'That the niche has no money', 'That the creator should post more often'],
        answer: 0,
        why: 'EP notes that large audiences with weak commercial results may have an audience-offer mismatch rather than a reach problem [ep-niche].',
      },
      {
        q: 'Gabe Kwakyi warns about pushing marketing money into a weak product. What happens, in his words?',
        options: ['It fixes the product through feedback', 'It kills the product faster', 'It always pays back within a year', 'It has no effect either way'],
        answer: 1,
        why: 'He warns that pushing marketing money into a weak product kills it faster, while a product with good conversion, retention and ratings scales [gems-product].',
      },
      {
        q: 'James Smith posted daily on Facebook from April 2014. Where was he two years later?',
        options: ['A full-time online business', 'About three thousand followers and no online clients', 'A million followers', 'A book deal'],
        answer: 1,
        why: 'He shows about three thousand followers and zero online clients two years after he started; the growth came later, so start early and keep posting [smith-slow].',
      },
    ],
  },

  {
    id: 'validate-before-code',
    title: 'Validate demand before you write code',
    summary: 'Conversations about past behavior, a manual paid version and an honest video test, what each one can and cannot prove, and a grid for choosing between ideas.',
    minutes: 8,
    intro: 'Validation is not asking friends whether they like your idea. It is collecting evidence that strangers will spend time or money on it, as cheaply as possible, before you spend months building. Each method in this chapter proves something different, so the point is to know which question each test answers.',
    sections: [
      {
        h: 'Ask about what people did, not what they would do',
        p: [
          'Jay Raavi validated NomadTable before writing code by asking about 20 people he had met on past solo trips what they had actually done, not what they would like. He then ran roughly two weeks of very low-budget Meta ads and judged them on cost per click and conversion, not on users acquired [raavi-doc].',
          'He also admits he probably should have validated a bit more, and went through three MVPs aimed at the same problem [raavi-doc]. His guidance in the Sauce library adds a limit: clicks are not proof of a viable product, and a test must never claim something exists that does not [raavi].',
          'Hannah Parvaz frames these talks as customer psychology conversations: what was in people’s minds when they first heard of a product, what they felt when they downloaded it, and how their expectations compared with reality [psych].',
        ],
      },
      {
        h: 'Ask for money, even by hand',
        p: [
          'The strongest early signal is a payment. Before she could afford app development, Anada Lakra delivered the outcome manually, with emailed videos and worksheets, and got her first paying users that way. Her advice: define the next milestone and find a low-cost way to prove it [anada][anada-d].',
          'Speed matters as much as rigor. EP’s rule is to shorten the time from idea to a meaningful test, define in advance what progress would look like and when you will reconsider, instead of repeating a test that does not work [ep-speed].',
          'Arnaud Labossière applies the same logic once a product is half built: do not park interested people on a waitlist. Onboard them, take payment for the unfinished version, say plainly that it is unfinished, write to each buyer yourself and offer a refund or a few free months in exchange for blunt feedback [arnaud-wait]. The rule comes from one consulting call he describes, with no result shown, so keep the honesty conditions that go with it: buyers know what they are paying for and can get their money back [arnaud-wait-d].',
          'Benny, who runs the affiliate platform Glitchy, tests one step earlier, before anything is built: an ad that shows exactly what you plan to sell, sent to an early-access page with a form that takes an email and asks what the person wants from the product. He reads two numbers, the share of viewers who click the ad and the number who fill in the form, then tries a presale and builds only if that comes close to paying for itself [benny-sell-d]. He gives no thresholds and no results, and his own example ad quotes a survey that does not exist: say plainly that it is early access, invent nothing, and promise a refund on any presale [benny-sell][benny-sell-d].',
        ],
      },
      {
        h: 'Test the message with a video, and know its limit',
        p: [
          'A short video of a prototype can test whether a hook interests anyone. Short Form Savages reports a prototype video by bitterbuilds that reached 4.6 million views, with commenters asking for a product that did not exist yet [sfs]. Lino Leighton uses the same signal later on: comments asking for the app’s name [lino].',
          'Gabriel A. explains what such a test cannot show. A mockup’s TikTok response measures interest in the hook, and reach depends on the niche and distribution. It says nothing about onboarding quality, repeated use or value after seven days [gabriel-tt].',
          'Practitioners also disagree about what organic video is for. Desmond Ho and curator Sylvain Gauchet treat it as a validation tool that paid ads must take over to scale; Hannah Parvaz cites a fitness app that reached over a million installs from TikTok carousels before any paid ads. Given the disagreement, the Sauce note on it suggests measuring installs and paying users per thousand organic views over a month before you decide which camp your app is in [gems-organic].',
        ],
        fig: { visual: '/research/daniel-kwon-story-market-fit/muse-feed-already-proved.webp' },
      },
      {
        h: 'David Attias’s checklist before any code',
        p: [
          'In his October 15, 2026 live for app makers, David Attias runs his checks before writing a line. Search first: a Google Trends curve that keeps rising for the words people really type, which he asks an AI to list for the target country. Then video: many recent TikTok, Instagram or YouTube videos on the subject above 100K views, several million being a very good sign. And money: does this audience have it and spend it [david-demand]?',
          'Then the competitors. He wants two to four apps in the niche each earning around $100K a month, estimated with a revenue tool, and he reads their recent one-star reviews: bugs, an ugly design or a broken promise in an app that still earns is the opening he looks for, while complaints that it is not free don’t count [david-rivals]. His Hyrox example shows why the order matters: rising searches and big videos, but every app he found earned under $5K a month, so he dropped the niche [david-demand].',
          'Read these as his heuristics, not measured cut-offs: Google Trends alone shows relative interest, and revenue tools give estimates [david-check]. The checklist tells you where to look; the conversations and paid tests in this chapter remain the proof.',
        ],
      },
      {
        h: 'Several ideas: score them on one grid',
        p: [
          'When you hold several ideas, Arnaud Labossière scores each one on the same grid before choosing: size and growth of the market, how much the problem hurts, whether the timing is right, whether the technical barrier works for or against you, how fast a first version can ship, how hard distribution will be, whether it needs outside money, whether revenue recurs, the margin, and personal or legal risk. He prefers ideas with few competitors, then cuts the first version down to something he can sell quickly, even if he delivers it by hand [arnaud-grid-d].',
          'It is his own checklist, presented while pitching his idea product, with no evidence that ideas scored this way succeed more often [arnaud-grid-d]. It also pulls against David Attias’s check above: David wants proof that money already flows in the niche, Arnaud looks for a place the copycats have not reached yet [david-rivals][arnaud-grid]. The two meet at the same test, a first sale.',
        ],
      },
      {
        h: 'Keep every test honest',
        p: [
          'Fake doors and mockups are useful only if they stay truthful. Jay Raavi’s boundary is explicit: do not repeat fake availability claims [raavi]. On Reddit, say in the first line that you built the app and what it does; disguised promotion gets removed and flamed [reddit].',
          'Short Form Savages’ note on bitterbuilds gives the right shape for a video test: show a working prototype honestly, say when it will be available, offer a signup, and measure qualified visits and payments separately from views [sfs].',
        ],
        fig: { visual: '/research/agenticmatt-reddit-app-users/tester-post.webp' },
      },
    ],
    takeaway: 'Ask people what they did, try to get paid by hand before you build, and use video tests for what they measure: interest in the message, not proof of a product.',
    sources: {
      'david-demand': doc('david-attias', 'live-2026-10-15-demand-signals'),
      'david-rivals': doc('david-attias', 'live-2026-10-15-competitors-reviews'),
      'david-check': d('david-attias', 'How do I check that my app niche is worth building'),
      'raavi-doc': doc('jay-raavi', 'b7d4a237933b0aa3'),
      raavi: d('jay-raavi', 'How can I validate a meetup'),
      psych: note('growth-gems-customer-psychology-conversations'),
      anada: doc('anada-lakra', 'ba6e4d90642bbcb0'),
      'anada-d': d('anada-lakra', 'How can I test willingness to pay'),
      'ep-speed': note('ep-signal-mindset-execution--how-fast-should-you-test-a-business-idea'),
      sfs: note('shortformsavage-2081854329011445954'),
      lino: doc('lino-leighton', 'f96b78ae6d456203'),
      'gabriel-tt': note('gabriel-app-tiktok-validation'),
      'arnaud-wait': doc('arnaud-labossiere', 'arnaud-labossiere-kill-what-works-stop-waiting-minimum-viable-guru-2026'),
      'arnaud-wait-d': d('arnaud-labossiere', 'We\'ve spent months building'),
      'benny-sell': doc('benny-glitchy', 'benny-sell-before-you-build-ad-test-2022-12-22'),
      'benny-sell-d': d('benny-glitchy', 'I have an app idea'),
      'arnaud-grid': doc('arnaud-labossiere', 'arnaud-labossiere-idea-over-execution-three-ideas-screening-checklist-2026'),
      'arnaud-grid-d': d('arnaud-labossiere', 'I have three or four business ideas'),
      'gems-organic': note('growth-gems-organic-validation-vs-organic-scale'),
      reddit: d('reddit-app-marketer', 'Should I post a question about the problem on Reddit'),
    },
    quiz: [
      {
        q: 'How did Jay Raavi judge his early fake-door Meta ads?',
        options: ['On the number of users acquired', 'On cost per click and conversion', 'On app downloads', 'On revenue'],
        answer: 1,
        why: 'He ran roughly two weeks of very low-budget Meta ads judged on cost per click and conversion rather than user acquisition [raavi-doc].',
      },
      {
        q: 'Anada Lakra could not yet afford to build an app. How did she test willingness to pay?',
        options: ['She ran a survey', 'She launched a waitlist page', 'She delivered the outcome by hand with emailed videos and worksheets, and charged for it', 'She asked investors'],
        answer: 2,
        why: 'She tested the problem manually with emailed videos and worksheets before app development, which produced her first paying users [anada].',
      },
      {
        q: 'Your prototype video gets millions of views. What has it proven, according to Gabriel A.?',
        options: ['That users will return after a week', 'That your onboarding works', 'That people will pay', 'Interest in the hook, not retention or product value'],
        answer: 3,
        why: 'A mockup’s TikTok response can reveal interest in the hook; it cannot establish onboarding quality, repeated use or value after seven days [gabriel-tt].',
      },
      {
        q: 'Practitioners disagree on whether organic video can scale an app. What does the Sauce note on this disagreement suggest measuring to decide?',
        options: ['Installs and paying users per thousand organic views', 'Follower count', 'Likes per video', 'Number of videos posted'],
        answer: 0,
        why: 'The note suggests tracking installs and paying users per thousand organic views over a month, and deciding from that whether organic scales for this app [gems-organic].',
      },
      {
        q: 'You want feedback from a subreddit about your new app. What is the honest way to post?',
        options: ['Ask a question about the problem without naming the app', 'Pose as a happy user', 'Say in the first line that you built it and what it does', 'Post the link in many communities at once'],
        answer: 2,
        why: 'Say you built it in the first line and what it does; disguised promotion gets removed and flamed [reddit].',
      },
      {
        q: 'Which one-star reviews of a competitor does David Attias read as an opening?',
        options: ['Reviews complaining that the app is not free', 'Recent reviews about bugs, ugliness or a broken promise in an app that still earns', 'Any review older than two years', 'Reviews praising the design'],
        answer: 1,
        why: 'He reads recent one-star reviews: bugs, an ugly design or a broken promise in an app that still earns well mean an opening, while complaints that it is not free do not count [david-rivals].',
      },
    ],
  },

  {
    id: 'first-version',
    title: 'Scope a first version you can ship in days',
    summary: 'One painful job, one feature that carries your marketing, the measurements to ship with it, a structure borrowed from apps that earn, and a finish people will pay for.',
    minutes: 7,
    intro: 'Your first version has one job: to put the core promise in front of real users fast enough that you learn before your motivation or money runs out. Founders in the Sauce library disagree on details, but they converge on the same shape: one feature, built in days, that actually works and looks worth paying for.',
    sections: [
      {
        h: 'One painful job, one feature',
        p: [
          'Lino Leighton chooses a narrow, painful job with one feature he can demonstrate, then tests creators and product-interest signals before scaling [lino-d]. In his July 2026 playbook he ships a one-feature MVP in about 7 days and makes sure that one standout feature can carry every creative [lino].',
          'That last point is a scoping rule in disguise. If your main feature cannot be shown in a short video, your marketing will have nothing to show either. Pick the feature that makes the outcome visible.',
        ],
        fig: { visual: '/research/podcast-visuals/joseph-mvp-scope.webp' },
      },
      {
        h: 'Ship in days, but ship something that works',
        p: [
          'Alex Slater builds the bare core feature in two or three days, adds a simple onboarding and launches, instead of polishing for months without users. He sets early goals by downloads (1, 10, 100) rather than revenue [slater-mvp].',
          'He also draws a line: do not release something that does not actually work, or paying users feel scammed and leave bad reviews [slater-mvp]. Luis von Ahn’s version of the same balance: pick one small user outcome, make that path work well, and ship a test with a clear success measure before adding scope [luis].',
          'Anada Lakra adds that launching an imperfect first version is how you learn from real users, and that product-market fit is gradual, shown by both revenue and usage, not by your own familiarity with the problem [anada-pmf].',
        ],
      },
      {
        h: 'Ship it with its measurements',
        p: [
          'Tracking belongs in the first version, not in a later project: every step after this one, from your first downloads to the paywall and retention, asks you to read numbers. David Attias tracked each screen of STOPPR’s roughly 40-screen onboarding in Mixpanel, so he could see where people left, and added a referral-code screen to tell which influencer brought each sale [david-stoppr].',
          'Product analytics tells you where people go and where they stop. Alex Slater uses PostHog to chart campaign views against signups, and daily signup cohorts against the revenue they bring later, because a cohort that loses money today can turn profitable as it keeps paying [slater-cohorts]. Mixpanel and PostHog do the same core job: pick one, and from day one send the same few events: install, each onboarding screen, the first real result, paywall shown, trial started and purchase.',
          'Subscriptions need their own source of truth, because trials, renewals, refunds and cancellations happen in the store, not in your app. David uses Adapty for this. In his October 30, 2026 live he described it as free up to $5K of monthly revenue, then 1%, with web attribution, analytics, refund handling and A/B tests, useful once you have a few hundred trials a day [david-flow]. Prices change, so check its current pricing before you plan around that figure.',
        ],
      },
      {
        h: 'Borrow structure, not content',
        p: [
          'You don’t have to invent every screen. Connor Burd lines up onboarding screens from around twenty niche or design-reference apps in Figma, defines his data model with example JSON, and only then builds the core functionality [burd-ss]. Lino Leighton copies the structure, not the content, of top competitors’ onboarding, because they already paid to test it [lino-copy].',
          'Not everyone trusts copied winners. Mike Charniatsou of Flo reports that a trial-reminder paywall and a trial toggle failed at both Loóna and Flo, and sums it up: borrow the idea, not the solution [flo]. Use competitor structure to form hypotheses about how value is explained, then write original content and test it with your own audience [lino-copy-d].',
        ],
      },
      {
        h: 'A first version in an afternoon: David Attias’s scope',
        p: [
          'David Attias pushes the timeline further. In his October 30, 2026 live he says a first version can be built and submitted to App Store Connect in under four hours with a $100-a-month Claude or ChatGPT plan: one project per app, parallel threads for the onboarding, the paywall and the viral feature, fed with a reference app’s screenshots and a screen recording of its animations [david-mvp].',
          'His scope is tight: onboarding, paywall, one viral feature and the profile page Apple requires. No AI coach, no chat, no community, no streaks at this stage. He expects the AI to get about 80% to 90% right and tests every button on the simulator [david-mvp]. The four hours are his target for that scope; a native permission, a harder feature or a review round changes the estimate.',
          'On how close to copy, his own advice moved. His October lives told first-time makers to copy a proven app as closely as possible [david-flow]. His newer November 7 position is the current one: use the reference app’s revenue as a demand signal, but make the copy, colors, imagery and flows original, and don’t build a close copy in public [david-copy]. That is the structure-not-content rule above.',
        ],
      },
      {
        h: 'Make it look worth paying for',
        p: [
          'If you charge from day one, looks are part of the scope. Alex Slater argues that spelling mistakes, default icons, small default text and an obviously vibe-coded look reduce willingness to pay. He positioned QUITTR as a modern self-improvement product for Gen Z, against incumbents that looked like stock-photo therapy apps [slater-design].',
          'That is positioning judgment, not a measured test [slater-design]. But it matches Adam Lyttle’s November 2026 warning that simple apps now face crowded categories and stricter approval, so the next step is to treat apps as real products [lyttle-sat].',
        ],
      },
    ],
    takeaway: 'Scope one feature that shows the outcome, build it in days, make sure it truly works and looks paid-for, and borrow structure from apps that earn without copying their content.',
    sources: {
      'david-mvp': doc('david-attias', 'live-2026-10-30-four-hour-mvp'),
      'david-flow': doc('david-attias', 'live-2026-10-30-copy-flowbuilder-asc'),
      'david-stoppr': doc('david-attias', 'f5e5ce6768e5782c'),
      'slater-cohorts': doc('alex-slater', 'slater-blueprint-ops-finance'),
      'david-copy': d('david-attias', 'I want to clone a successful app'),
      'lino-d': d('lino-leighton', 'How should I choose the first feature'),
      lino: doc('lino-leighton', 'f96b78ae6d456203'),
      'slater-mvp': doc('alex-slater', 'slater-blueprint-mvp-scope'),
      luis: d('luis-von-ahn', 'How can my small team experiment quickly'),
      'anada-pmf': doc('anada-lakra', '290831f6c700951c'),
      'burd-ss': doc('connor-burd', 'burd-starter-story'),
      'lino-copy': doc('lino-leighton', '865d614b71a17462'),
      'lino-copy-d': d('lino-leighton', 'Should I copy a successful'),
      flo: note('subscription-playbook-flo-monetization-experiments'),
      'slater-design': doc('alex-slater', 'slater-blueprint-design-positioning'),
      'lyttle-sat': doc('adam-lyttle', '40ca6055c3aeb168'),
    },
    quiz: [
      {
        q: 'How long does Alex Slater spend building the core feature of a first version?',
        options: ['Two or three days', 'Two or three months', 'Until every screen is polished', 'A full year'],
        answer: 0,
        why: 'He builds the bare core feature in two or three days, adds a simple onboarding and launches [slater-mvp].',
      },
      {
        q: 'What is Alex Slater’s line on shipping fast?',
        options: ['Ship anything, even if it is broken', 'Never ship without a full feature set', 'Do not release something that does not actually work', 'Only ship on Android first'],
        answer: 2,
        why: 'He says not to release something that does not actually work, or paying users feel scammed and leave bad reviews [slater-mvp].',
      },
      {
        q: 'Why does Lino Leighton want one standout feature in his MVP?',
        options: ['It keeps the App Store review shorter', 'It must be able to carry every creative', 'It lets him charge more', 'It avoids needing an onboarding'],
        answer: 1,
        why: 'His playbook says to make sure one standout feature can carry every creative [lino].',
      },
      {
        q: 'Lino copies competitors’ onboarding structure. What does Mike Charniatsou warn?',
        options: ['That copying structure is illegal', 'That onboarding never matters', 'That copied winners always work better', 'That copied winners often fail: borrow the idea, not the solution'],
        answer: 3,
        why: 'He reports copied winners such as a trial-reminder paywall and a trial toggle did not work at Loóna or Flo: borrow the idea, not the solution [flo].',
      },
      {
        q: 'What should a first version already send to your analytics?',
        options: ['Nothing until the app has real traction', 'Only the number of downloads', 'A few events from day one: each onboarding screen, the first result, paywall shown, trial and purchase', 'Every tap, without deciding what to read'],
        answer: 2,
        why: 'David tracked each onboarding screen of STOPPR in Mixpanel, and Alex Slater follows signup cohorts to the revenue they bring in PostHog: decide a few events and send them from day one [david-stoppr][slater-cohorts].',
      },
      {
        q: 'What does David Attias leave out of a first version?',
        options: ['The paywall', 'The onboarding', 'AI coaches, chat, community and streaks', 'The profile page Apple requires'],
        answer: 2,
        why: 'His first version is onboarding, paywall, one viral feature and the required profile page, with no AI coach, chat, community or streaks yet [david-mvp].',
      },
    ],
  },

  {
    id: 'continue-or-stop',
    title: 'Know when to keep going, change course or stop',
    summary: 'Set the checkpoint before you start, separate a weak channel from a weak product, and pivot within the problem.',
    minutes: 7,
    intro: 'Every idea goes through a stretch where nothing seems to work. Some founders quit too early on a good idea after one bad test; many more keep polishing an idea that the evidence already rejected. This chapter gives you the decision rules to tell the two apart, set before your feelings get involved.',
    sections: [
      {
        h: 'Set the checkpoint before you start',
        p: [
          'The App Mafia course treats choosing an idea as a reversible commitment to the next learning step. Name in advance the conditions under which you would continue, revise or stop, and remember that sunk effort alone is not a reason to finish a project [am-final].',
          'Slow progress is not by itself evidence that growth is about to arrive. The course suggests writing the first-user value, the distribution mechanism, your runway and a dated checkpoint before committing, and reassessing when the adoption you need does not appear [am-idea].',
        ],
        fig: { visual: '/research/founder-visuals/tibo-founder-journey.webp' },
      },
      {
        h: 'Separate a weak channel from a weak product',
        p: [
          'One failed test is rarely a verdict on the idea. When two creator promotions fail, Blake Anderson’s advice is to separate the weak promotion from the product opportunity, learn the niche’s content and run affordable variations with a clear return threshold [blake].',
          'The opposite mistake is blaming marketing for a product problem. When ads get attention but nobody subscribes, Alex Slater checks product quality, price and trust before buying more traffic [slater-mkt].',
          'Gabriel A. suggests one way to tell the two apart: leave about 10% of launch users fully free and see whether they come back without a payment barrier. If even free users don’t return, the core loop is weak; if they do, the problem may sit in onboarding or the paywall. Free users coming back still does not prove anyone will pay [gabriel-free].',
        ],
      },
      {
        h: 'Attention is not product-market fit',
        p: [
          'Launch buzz can hide a weak product. David Im describes attention and investor interest arriving before his team found a narrower product focus; what tells you there is fit is repeat use and retention within a focused job [im].',
          'Persistence is not a strategy either. For a social app with little traction, Hunter Isaacson tests whether users reach the core value and whether sharing is even possible, rather than assuming more posting will work [hunter].',
        ],
      },
      {
        h: 'Change course within the problem',
        p: [
          'Changing course does not always mean a new idea. Jay Raavi went through three MVPs aimed at the same problem, and ended up positioning NomadTable around spontaneous meetups after people arrive rather than trip planning [raavi-doc].',
          'Anada Lakra’s earlier recruiting startup over-focused on its solution before understanding customers and was eventually closed; BoldVoice started from a problem she had lived herself, being understood as a non-native English speaker [anada-int][anada]. Mike Charniatsou’s rule for every iteration: change course on new evidence, not new explanations [flo].',
        ],
      },
    ],
    takeaway: 'Write your continue, change or stop conditions before you start, test the product separately from the channel, and change course when the evidence changes, not when the excuses do.',
    sources: {
      'am-final': note('appmafia-1-2-1-finalizing-your-idea'),
      'am-idea': note('appmafia-1-0-1-idea-vs-execution'),
      blake: d('blake-anderson', 'My first two creator promotions failed'),
      'slater-mkt': d('alex-slater', 'Our ads get attention but nobody subscribes'),
      'gabriel-free': note('gabriel-app-free-cohort'),
      im: d('david-im', 'Our launches get attention'),
      hunter: d('hunter-isaacson', 'Our social app has little traction'),
      'raavi-doc': doc('jay-raavi', 'b7d4a237933b0aa3'),
      'anada-int': doc('anada-lakra', '2b2ee8bd0826d679'),
      anada: doc('anada-lakra', 'ba6e4d90642bbcb0'),
      flo: note('subscription-playbook-flo-monetization-experiments'),
    },
    quiz: [
      {
        q: 'You have spent four months on an idea and the evidence says stop. What does the App Mafia course say about the time already spent?',
        options: ['Finish it, so the time is not wasted', 'Sunk effort alone is not a reason to finish it', 'Spend the same time again before deciding', 'Ask friends whether to continue'],
        answer: 1,
        why: 'Stopping one unsuitable project is different from abandoning building, and sunk effort alone is not a reason to finish it [am-final].',
      },
      {
        q: 'Your first two creator promotions failed. What does Blake Anderson advise?',
        options: ['Abandon the app', 'Hire much bigger creators', 'Separate the weak promotion from the product and run affordable variations with a return threshold', 'Switch to paid ads only'],
        answer: 2,
        why: 'He separates one weak promotion from the product opportunity and runs affordable variations with a clear return threshold [blake].',
      },
      {
        q: 'Your ads get attention but nobody subscribes. What does Alex Slater check first?',
        options: ['The ad budget', 'The number of ad creatives', 'The posting schedule', 'Product quality, price and trust'],
        answer: 3,
        why: 'He checks product quality, price and trust before buying more traffic [slater-mkt].',
      },
      {
        q: 'What share of launch users does Gabriel A. suggest leaving fully free, to test whether the core loop works?',
        options: ['About 10% of launch users', 'About half of launch users', 'All launch users', 'No launch users at all'],
        answer: 0,
        why: 'He suggests leaving 10% of launch users fully free and checking whether they return without a payment barrier [gabriel-free].',
      },
      {
        q: 'Your launch went viral and investors are calling. What does David Im say actually shows product-market fit?',
        options: ['The number of investor meetings', 'Repeat use and retention within a focused job', 'Press coverage', 'Launch-day downloads'],
        answer: 1,
        why: 'He examines repeat use and retention within a focused job; attention and fundraising preceded a narrower product focus rather than establishing durable demand [im].',
      },
    ],
  },
];
