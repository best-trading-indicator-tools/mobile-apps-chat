export type HomeExample = {
  id: string;
  /** Tab label in the example panel. */
  label: string;
  /** Also what "Try an example" puts in the roast box. */
  question: string;
  mentors: { slug: string; line: string }[];
  verdict: string;
};

/**
 * The hero's example roasts. Each line is short sample advice written for the page from that persona's
 * sourced notes (retrieved through the Sauce research tools on 27 November 2026); the source behind each
 * line is named beside it. They are labeled as examples on the page and are not quotes from the real people.
 * Keep every line under about 100 characters, and change a line only together with its source.
 */
export const HOME_EXAMPLES: readonly HomeExample[] = [
  {
    id: 'idea',
    label: 'App idea',
    question: 'A calorie tracker that logs meals from a photo, for busy people who quit food diaries after a week.',
    mentors: [
      // newsletter.marclou.com/p/i-ve-made-3m-with-my-36-startups: unused products churned, annual billing did not fix it.
      { slug: 'marc-louvion', line: 'If logging feels like work they stop, then they cancel. A yearly plan won’t fix that.' },
      // x.com/levelsio/status/2120639603539374309: Interior AI ran for years on one photo in, one result out.
      { slug: 'pieter-levels', line: 'Photo in, calories out. Ship only that screen and skip the rest.' },
      // youtube.com/watch?v=bhnfZhJWCWY: latent demand in awkward tools; viral adoption is not durable engagement.
      { slug: 'nikita-bier', line: 'People quitting food diaries is real demand. A cool photo demo won’t prove they stay.' },
    ],
    verdict: 'Ship only photo-to-calories and count who still logs in week two.',
  },
  {
    id: 'paywall',
    label: 'Paywall',
    question: 'My paywall: $9.99/week after a 3-day trial. Most people close it. Too expensive, or the wrong moment?',
    mentors: [
      // Superwall Podcast show notes (buzzsprout.com/2522779/episodes/18216394): multi-step trial explanations, clear terms.
      { slug: 'vahe-baghdasaryan', line: 'Explain the trial step by step first. A confusing offer looks expensive at any price.' },
      // x.com/jakemor/status/2079763622449045923: teams test the paywall and leave the screens before it unchanged.
      { slug: 'jake-mor', line: 'Don’t only test the paywall. Test the screens before it too.' },
      // x.com/Mauro_Botanes/status/1968924117241126945: show a useful free action before asking for payment.
      { slug: 'mauro-botanes', line: 'What did I get to try before you asked for $9.99? Let me do one useful thing first.' },
    ],
    verdict: 'Keep the price. Test the trial explanation and the screens before the paywall.',
  },
  {
    id: 'ugc-video',
    label: 'UGC video',
    question: 'A creator filmed a UGC video for my AI headshot app. It gets views but almost no installs. What should we change?',
    mentors: [
      // youtube.com/watch?v=5fQ-JyHggBI: subtle organic integrations did not carry over when reused as ads.
      { slug: 'zach-yadegari', line: 'A subtle product mention earns views, not installs. Make the app the point of the video.' },
      // x.com/juliapintar/status/2123197273995972693: SHOW framework (specific problem, how, outcome, where).
      { slug: 'julia-pintar', line: 'Views with no installs means you hid the product. Name one pain, show the app, say where to get it.' },
      // x.com/evodawson/status/2109805847391977578: a viral opening can attract people outside the buying audience.
      { slug: 'dawson-gibbs', line: 'Your hook pulls in people who want a laugh, not a headshot. Open on the problem your buyer has.' },
    ],
    verdict: 'Run one hook that names the buyer’s problem and judge it on installs.',
  },
  {
    id: 'retention',
    label: 'Retention',
    question: 'A language app for adult beginners. Only 9% are still here on day 7. Where do they drop?',
    mentors: [
      // x.com/theguiros/status/1605650237556543490: Hevy's first goal was 100 people logging more than two workouts.
      { slug: 'guillem-ros', line: 'Forget day 7 for now. Count how many beginners come back for a second lesson.' },
      // x.com/thefuturematt/status/1985763355190313407: strong retention sat in specific cohorts, not the average.
      { slug: 'matt-moss', line: 'Stop averaging everyone. Find the group that does come back and work out why they stay.' },
      // starterstory.com/stories/how-i-built-this-160k-month-gym-app: instrument each onboarding step, then talk to leavers.
      { slug: 'mauro-botanes', line: 'You are guessing. Track every onboarding step, then ask the people who left why.' },
    ],
    verdict: 'Track every step up to lesson two and find where beginners quit.',
  },
];
