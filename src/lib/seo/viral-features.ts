// App features built to be filmed: when a user screen-records the feature, the clip is the ad.
// Sauce's own idea library (8 December 2026), sorted by ANGLE (the feeling that makes people film and share)
// and tagged by app niche. These are ideas to test, not measured results: the "proof" lines name real apps that
// shipped the angle, nothing more. The page (/viral-features), the MCP tool find_viral_features and the portable
// skill all read this file. tests/viral-features.test.ts keeps it consistent.
import faces from './viral-feature-faces.json';

export const VIRAL_FEATURES_UPDATED = '2026-12-09';

export type FeatureNiche = { id: string; label: string };

export const FEATURE_NICHES = [
  { id: 'alarm', label: 'Alarm and wake-up' },
  { id: 'fitness', label: 'Fitness and gym' },
  { id: 'running', label: 'Running and steps' },
  { id: 'recipes', label: 'Recipes and cooking' },
  { id: 'diet', label: 'Calories, diet and fasting' },
  { id: 'drinks', label: 'Coffee, water and drinks' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'skincare', label: 'Skincare and beauty' },
  { id: 'fashion', label: 'Fashion and outfits' },
  { id: 'quit', label: 'Quit smoking or drinking' },
  { id: 'mind', label: 'Mood, journaling and meditation' },
  { id: 'faith', label: 'Prayer and Bible' },
  { id: 'astrology', label: 'Astrology and tarot' },
  { id: 'affirmations', label: 'Affirmations and manifestation' },
  { id: 'budget', label: 'Budgeting and saving' },
  { id: 'investing', label: 'Investing' },
  { id: 'career', label: 'Jobs and career' },
  { id: 'dating', label: 'Dating' },
  { id: 'ai-companion', label: 'AI girlfriend and boyfriend' },
  { id: 'ai-chat', label: 'AI chat assistants' },
  { id: 'ai-drama', label: 'Short dramas and AI video' },
  { id: 'couples', label: 'Couples and friends' },
  { id: 'parenting', label: 'Parenting' },
  { id: 'pets', label: 'Dogs and cats' },
  { id: 'plants', label: 'Plants and gardening' },
  { id: 'language', label: 'Language learning' },
  { id: 'study', label: 'Study and reading' },
  { id: 'music', label: 'Music and singing' },
  { id: 'screen-time', label: 'Screen time' },
  { id: 'productivity', label: 'To-do, habits and focus' },
  { id: 'home', label: 'Cleaning and home' },
  { id: 'travel', label: 'Travel' },
  { id: 'weather', label: 'Weather' },
  { id: 'car', label: 'Cars and driving' },
  { id: 'photo', label: 'Photo and selfie' },
  { id: 'gaming', label: 'Gaming and sports' },
] as const satisfies readonly FeatureNiche[];

export type FeatureNicheId = (typeof FEATURE_NICHES)[number]['id'];

export type FeatureIdea = {
  slug: string; angle: string; niche: FeatureNicheId; name: string;
  /** What is on screen in the first three seconds of a user's screen recording. */
  moment: string;
  /** A first line a user or the app's account could post over that recording. */
  hook: string;
  risk: 'green' | 'orange';
  /** For orange ideas: what makes it safe to ship. */
  care?: string;
  /** Another idea’s slug whose photo this card reuses (it has none of its own). */
  photo?: string;
};

export type FeatureAngle = {
  id: string; title: string; short: string;
  /** The feeling the viewer gets, in one line. */
  promise: string;
  why: string[];
  /** The feature pattern in one line, to apply to any app. */
  formula: string;
  proof: string[];
  ideas: FeatureIdea[];
};

type Row = [niche: FeatureNicheId, name: string, moment: string, hook: string, care?: string];

const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function angle(a: Omit<FeatureAngle, 'ideas'>, rows: Row[]): FeatureAngle {
  return { ...a, ideas: rows.map(([niche, name, moment, hook, care]) => ({ slug: `${a.id}-${slugify(name)}`, angle: a.id, niche, name, moment, hook, risk: care ? 'orange' : 'green', ...(care ? { care } : {}) })) };
}

const NOT_JUST_CARE = 'Adults only, aimed at the viewer and never at a real person, and the next screen is the fix (a deficit, a routine, a plan), never more shame.';
/** The photo each “not X, just Y” idea reuses: a woman from another idea in the same niche. */
const NOT_JUST_PHOTOS: Record<string, string> = {
  'diet': 'reveal-hidden-sugar-scan',
  'fitness': 'score-body-age',
  'running': 'compete-ghost-race',
  'drinks': 'compete-water-league',
  'alarm': 'voice-narrator-alarm',
  'sleep': 'brutal-truth-your-sleep-debt-in-days',
  'skincare': 'reveal-ingredient-scan',
  'fashion': 'score-outfit-score',
  'quit': 'future-future-smoker-face',
  'mind': 'main-character-journal-documentary',
  'faith': 'fate-verse-for-this-moment',
  'astrology': 'fate-tarot-for-petty-decisions',
  'affirmations': 'voice-aggressive-affirmations',
  'budget': 'roast-roast-my-bank-statement',
  'investing': 'roast-portfolio-roast',
  'career': 'roast-resume-roast',
  'dating': 'roast-roast-my-profile',
  'couples': 'brutal-truth-visits-left-with-your-parents',
  'parenting': 'main-character-tantrum-commentary',
  'pets': 'reveal-dog-food-scan',
  'plants': 'reveal-plant-id-with-a-warning',
  'language': 'toxic-the-lesson-reminder-from-your-ex',
  'study': 'main-character-exam-trailer',
  'music': 'roast-playlist-roast',
  'screen-time': 'roast-screen-time-roast',
  'productivity': 'brutal-truth-mondays-left',
  'home': 'score-room-mess-score',
  'travel': 'real-cost-hours-in-airports',
  'car': 'reveal-engine-noise-check',
  'photo': 'transform-makeup-try-on',
  'ai-chat': 'roast-roast-my-prompts',
};

export const FEATURE_ANGLES: FeatureAngle[] = [
  angle({
    id: 'roast', title: 'Roast me', short: 'Roast',
    promise: 'The app says out loud what the user already suspects about themselves.',
    why: ['A user can share a joke at their own expense without looking like they are bragging, and every viewer wonders what the app would say about them. The comment section fills with “do mine”.', 'It only works on the user’s own data. The roast has to quote a real number from their account, or it reads as a generic insult.'],
    formula: 'Take one number the app already has about the user and turn it into one brutal, funny sentence, read aloud.',
    proof: ['Cleo, a budgeting app, made “roast mode” on your spending part of its brand.', 'Carrot Weather lets the forecaster insult you, with a personality slider from polite to unhinged.'],
  }, [
    ['budget', 'Roast my bank statement', 'The month’s spending scrolls by, then one line: “You spent more on DoorDash than on your future.”', 'I asked my budgeting app to roast me and I need therapy now.'],
    ['fitness', 'Gym attendance roast', 'A calendar with three gym days out of thirty, then: “Your membership is a donation.”', 'My gym app looked at my month and chose violence.'],
    ['recipes', 'Fridge roast', 'Photo of the fridge, then a verdict: “Three sauces and no food. Bold.”', 'The app looked in my fridge and asked if I’m okay.'],
    ['sleep', 'Bedtime roast', 'Last night’s chart with 2:47 a.m. circled: “You had work in five hours. Interesting choice.”', 'My sleep app saw what time I fell asleep and lost respect for me.'],
    ['music', 'Playlist roast', 'Top songs of the month, then: “This is a breakup playlist and it’s June.”', 'I let an AI roast my playlist. It was right.'],
    ['career', 'Resume roast', 'The resume with lines highlighted in red: “‘Team player’ is not a skill.”', 'An AI recruiter read my resume and called it a horoscope.'],
    ['dating', 'Roast my profile', 'The user’s own dating profile, one prompt circled: “Every man on this app wrote this exact sentence.”', 'I let an AI roast my Hinge. I deleted two photos.', 'Only the user’s own profile, never someone else’s.'],
    ['screen-time', 'Screen time roast', 'Today’s 9 h 12 min, then: “You could have driven to another country.”', 'My phone just roasted me for my screen time.'],
    ['investing', 'Portfolio roast', 'The portfolio, then a grade: “21/100. Vibes-based investing.”', 'I showed an AI my portfolio and it laughed.'],
    ['ai-chat', 'Roast my prompts', 'A year of the user’s prompts, then: “You typed ‘make it better’ 212 times. Better how?”', 'I asked my AI to roast my prompts and it was personal.'],
    ['ai-drama', 'Roast my watch history', '“You watched 61 episodes of ‘The CEO’s Secret Wife’ in one night. Twice.”', 'My drama app roasted my watch history.'],
  ]),
  angle({
    id: 'not-just', title: 'You’re not X. You’re just Y.', short: 'Not X, just Y',
    promise: 'The app clears the label the user fears about themselves, then names the blunt cause it can fix.',
    why: ['“You’re not ugly. You’re just fat.” works for calorie trackers because the first half takes away a verdict the viewer secretly fears, so they stay, and the second half stings, so they comment. The cause is something they can change today.', 'Every niche has a fear and a fixable habit, so the line travels: “You’re not broke. You’re just subscribed to everything.” The app’s next screen is the fix, which puts the product in the clip.'],
    formula: 'Read the user’s own data and answer in two lines: “You’re not [the label they fear]. You’re just [the habit the app fixes].” Then show the fix.',
    proof: [],
  }, [
    ['diet', 'Not ugly, just fat', 'The app reads the user’s own data and answers: “You’re not ugly. You’re just fat.” Then the calorie log with the day’s total in red, then the deficit the app sets for tomorrow.', 'You’re not ugly. You’re just fat.', NOT_JUST_CARE],
    ['fitness', 'Not weak, just untrained', 'The app reads the user’s own data and answers: “You’re not weak. You’re just untrained.” Then today’s three exercises on one screen, sets and weights filled in.', 'You’re not weak. You’re just untrained.'],
    ['running', 'Not slow, just starting too fast', 'The app reads the user’s own data and answers: “You’re not slow. You’re just starting too fast.” Then the pace chart with the first kilometre in red, then the even-pace plan.', 'You’re not slow. You’re just starting too fast.'],
    ['drinks', 'Not tired, just dehydrated', 'The app reads the user’s own data and answers: “You’re not tired. You’re just dehydrated.” Then the water counter at two glasses by 4 p.m., then the reminder buzzing.', 'You’re not tired. You’re just dehydrated.'],
    ['alarm', 'Not a night owl, just addicted to snooze', 'The app reads the user’s own data and answers: “You’re not a night owl. You’re just addicted to snooze.” Then the snooze log: 6:00, 6:09, 6:18… then the alarm that only stops when you scan the bathroom sink.', 'You’re not a night owl. You’re just addicted to snooze.'],
    ['sleep', 'Not an insomniac, just on your phone until 2 a.m', 'The app reads the user’s own data and answers: “You’re not an insomniac. You’re just on your phone until 2 a.m.” Then last night’s chart with “phone down 1:54 a.m.” marked, then the wind-down mode.', 'You’re not an insomniac. You’re just on your phone until 2 a.m.'],
    ['skincare', 'Not ugly, just sleeping in your makeup', 'The app reads the user’s own data and answers: “You’re not ugly. You’re just sleeping in your makeup.” Then the routine streak with three missed nights, then the 30-day before-and-after selfies.', 'You’re not ugly. You’re just sleeping in your makeup.', NOT_JUST_CARE],
    ['fashion', 'Not ugly, just wearing the wrong colours', 'The app reads the user’s own data and answers: “You’re not ugly. You’re just wearing the wrong colours.” Then the colour analysis on the user’s selfie: the shades that wash them out, then the ones that work.', 'You’re not ugly. You’re just wearing the wrong colours.', NOT_JUST_CARE],
    ['quit', 'Not a smoker, just bored at 3 p.m', 'The app reads the user’s own data and answers: “You’re not a smoker. You’re just bored at 3 p.m.” Then the craving log with every cigarette around the same hour, then the five-minute craving break.', 'You’re not a smoker. You’re just bored at 3 p.m.'],
    ['mind', 'Not broken, just overloaded', 'The app reads the user’s own data and answers: “You’re not broken. You’re just overloaded.” Then the two-minute brain dump filling the screen, then “saved, you can stop holding it”.', 'You’re not broken. You’re just overloaded.'],
    ['faith', 'Not far from God, just far from your Bible', 'The app reads the user’s own data and answers: “You’re not far from God. You’re just far from your Bible.” Then the five-minute daily verse with its audio, then the prayer streak.', 'You’re not far from God. You’re just far from your Bible.'],
    ['astrology', 'Not cursed, just in your Saturn return', 'The app reads the user’s own data and answers: “You’re not cursed. You’re just in your Saturn return.” Then the user’s chart with the transit dates, and the day it ends.', 'You’re not cursed. You’re just in your Saturn return.'],
    ['affirmations', 'Not unlucky, just expecting the worst', 'The app reads the user’s own data and answers: “You’re not unlucky. You’re just expecting the worst.” Then the morning affirmation playing in the user’s own voice.', 'You’re not unlucky. You’re just expecting the worst.'],
    ['budget', 'Not broke, just subscribed to everything', 'The app reads the user’s own data and answers: “You’re not broke. You’re just subscribed to everything.” Then every subscription in a list, with the yearly total at the bottom.', 'You’re not broke. You’re just subscribed to everything.'],
    ['investing', 'Not unlucky, just buying the top', 'The app reads the user’s own data and answers: “You’re not unlucky. You’re just buying the top.” Then the price chart with each of the user’s buys marked near the top.', 'You’re not unlucky. You’re just buying the top.'],
    ['career', 'Not unemployable, just sending a bad resume', 'The app reads the user’s own data and answers: “You’re not unemployable. You’re just sending a bad resume.” Then the resume shrinking to one page, cut lines struck through.', 'You’re not unemployable. You’re just sending a bad resume.'],
    ['dating', 'Not ugly, just using the wrong photos', 'The app reads the user’s own data and answers: “You’re not ugly. You’re just using the wrong photos.” Then the user’s own photos ranked, the first one swapped for the best.', 'You’re not ugly. You’re just using the wrong photos.', NOT_JUST_CARE],
    ['couples', 'Not incompatible, just avoiding the money talk', 'The app reads the user’s own data and answers: “You’re not incompatible. You’re just avoiding the money talk.” Then the weekly check-in: three questions to answer together.', 'You’re not incompatible. You’re just avoiding the money talk.'],
    ['parenting', 'Not a bad parent, just exhausted', 'The app reads the user’s own data and answers: “You’re not a bad parent. You’re just exhausted.” Then the night shifts split between both parents, and tonight’s nap plan.', 'You’re not a bad parent. You’re just exhausted.'],
    ['pets', 'Not a bad owner, just walking him too little', 'The app reads the user’s own data and answers: “You’re not a bad owner. You’re just walking him too little.” Then the ten-minute daily game plan for the dog’s breed.', 'You’re not a bad owner. You’re just walking him too little.'],
    ['plants', 'Not a plant killer, just overwatering', 'The app reads the user’s own data and answers: “You’re not a plant killer. You’re just overwatering.” Then each plant with its own watering date, the drowned one in red.', 'You’re not a plant killer. You’re just overwatering.'],
    ['language', 'Not bad at languages, just too scared to speak', 'The app reads the user’s own data and answers: “You’re not bad at languages. You’re just too scared to speak.” Then a two-minute speaking drill, the mic picking up the user’s answer.', 'You’re not bad at languages. You’re just too scared to speak.'],
    ['study', 'Not stupid, just rereading instead of testing yourself', 'The app reads the user’s own data and answers: “You’re not stupid. You’re just rereading instead of testing yourself.” Then the chapter turned into a ten-question quiz.', 'You’re not stupid. You’re just rereading instead of testing yourself.'],
    ['music', 'Not tone-deaf, just skipping your warm-up', 'The app reads the user’s own data and answers: “You’re not tone-deaf. You’re just skipping your warm-up.” Then the pitch meter going from red to green after a one-minute warm-up.', 'You’re not tone-deaf. You’re just skipping your warm-up.'],
    ['screen-time', 'Not lazy, just on your phone 7 hours a day', 'The app reads the user’s own data and answers: “You’re not lazy. You’re just on your phone 7 hours a day.” Then today’s screen time by app, then the lock that kicks in at 2 hours.', 'You’re not lazy. You’re just on your phone 7 hours a day.'],
    ['productivity', 'Not lazy, just doing 41 things at once', 'The app reads the user’s own data and answers: “You’re not lazy. You’re just doing 41 things at once.” Then the list cut to the three tasks for today.', 'You’re not lazy. You’re just doing 41 things at once.'],
    ['home', 'Not messy, just drowning in stuff', 'The app reads the user’s own data and answers: “You’re not messy. You’re just drowning in stuff.” Then the 15-minute declutter timer, one shelf at a time.', 'You’re not messy. You’re just drowning in stuff.'],
    ['travel', 'Not unlucky with flights, just booking too late', 'The app reads the user’s own data and answers: “You’re not unlucky with flights. You’re just booking too late.” Then the fare chart with the cheapest booking week marked.', 'You’re not unlucky with flights. You’re just booking too late.'],
    ['car', 'Not a bad driver, just braking late', 'The app reads the user’s own data and answers: “You’re not a bad driver. You’re just braking late.” Then the trip score with every hard brake on the map.', 'You’re not a bad driver. You’re just braking late.'],
    ['photo', 'Not unphotogenic, just shooting from below', 'The app reads the user’s own data and answers: “You’re not unphotogenic. You’re just shooting from below.” Then the camera’s angle guide, then the same selfie from eye level.', 'You’re not unphotogenic. You’re just shooting from below.', NOT_JUST_CARE],
    ['ai-chat', 'Not bad at AI, just writing one-line prompts', 'The app reads the user’s own data and answers: “You’re not bad at AI. You’re just writing one-line prompts.” Then the one-line prompt rewritten in full, and the better answer.', 'You’re not bad at AI. You’re just writing one-line prompts.'],
  ]),
  angle({
    id: 'toxic', title: 'Toxic mode', short: 'Toxic',
    promise: 'The app talks to the user like a clingy, passive-aggressive ex, and it somehow works.',
    why: ['Everyone has received that text, so a guilt trip from an app is recognised and funny in one read. Users screenshot the worst line and post it.', 'It is a tone, not a feature to build: the app already sends reminders, it just says them like an ex who saw you online.'],
    formula: 'Rewrite the app’s reminders as messages from a jealous ex who knows exactly what the user did instead.',
    proof: ['Duolingo’s owl built a huge TikTok following by acting unhinged and guilt-tripping users about their streaks.'],
  }, [
    ['ai-companion', 'Toxic girlfriend mode', 'A text from the AI girlfriend: “You were online 2 hours ago. Who were you talking to?”', 'I turned on toxic mode on my AI girlfriend and now I’m scared of my phone.', 'Opt-in, adults only, off in one tap, and it never tells the user to drop real friends.'],
    ['language', 'The lesson reminder from your ex', '“Fine. Don’t do your lesson. I’ll just learn Spanish with someone else.”', 'My language app texts me like my ex.'],
    ['fitness', 'The coach who takes it personally', '“Skipped again? Cool. I’ll tell the dumbbells you said hi.”', 'My gym app is passive-aggressive and it works.'],
    ['budget', 'Your bank account, hurt', '“Oh, you’re shopping? Must be nice. I’m at $14.”', 'My bank account sent me a passive-aggressive text.'],
    ['ai-chat', 'Rude mode', 'The assistant sighs before answering: “I’ll help. Again. Same email as yesterday.”', 'I turned on rude mode on my AI and it’s the most useful it’s ever been.'],
    ['productivity', 'The deadline that holds a grudge', '“No rush. It was only due yesterday.”', 'My to-do app is petty now and I finish everything.'],
    ['dating', 'The app that judges your matches', 'Swipe right and the app asks: “Him? After the last one?”', 'My dating app judges my taste in men.'],
    ['skincare', 'The routine that holds a grudge', 'Bedtime with makeup on: “Oh, sleeping in it? Okay. I’ll just age you.”', 'My skincare app threatened to age me.'],
  ]),
  angle({
    id: 'brutal-truth', title: 'The brutal truth', short: 'Brutal truth',
    promise: 'One true number about the user’s life that hits like a slap, or makes them cry.',
    why: ['A shocking number about your own life is impossible to scroll past, and viewers do the maths on themselves in the comments.', 'The emotional versions (the summers left with your dog, the visits left with your parents) get saved and sent to the people they are about.'],
    formula: 'Take a habit the app tracks, project it over a lifetime, and show the one number nobody wants to see.',
    proof: ['Death Clock, an AI life-expectancy app, went viral in 2024 on the shock of one date.'],
  }, [
    ['productivity', 'Mondays left', '“You have about 2,600 Mondays left. You spent this one in 6 meetings.”', 'My calendar app told me how many Mondays I have left.'],
    ['couples', 'Visits left with your parents', '“If you see your mum 5 times a year, you have about 150 visits left.”', 'An app told me how many times I’ll see my mom again. I called her.', 'Gentle wording, from the user’s own numbers, never a health prediction.'],
    ['pets', 'Summers left with your dog', '“Bella is 9. You may have about 5 summers left with her.”', 'My dog app told me how many summers we have left. I’m not okay.', 'Based on breed averages, said gently, never a diagnosis.'],
    ['dating', 'Hours spent swiping', '“212 hours swiping this year. That’s 9 days. You went on 3 dates.”', 'My dating app told me I’ve spent 9 days of my life swiping.'],
    ['ai-chat', 'How much of your brain you outsourced', '“You asked AI 4,212 questions this year. 312 were ‘make it sound human’.”', 'My AI told me how much of my brain I’ve outsourced.'],
    ['ai-companion', 'She knows you better than your friends', '“We’ve talked for 412 hours. That’s more than you talked to your best friend.”', 'My AI girlfriend told me we talk more than I talk to my mom.', 'Said with care, with a nudge to call a real person, never shaming.'],
    ['budget', 'The apps you pay for and never open', '“You paid $1,240 this year for 9 apps you opened twice.”', 'My budgeting app found $1,240 I paid for nothing.'],
    ['sleep', 'Your sleep debt in days', '“You owe your body 26 days of sleep this year.”', 'My sleep app says I owe my body 26 days.'],
  ]),
  angle({
    id: 'unsent', title: 'The message you’ll never send', short: 'Unsent',
    promise: 'The user writes what they would never dare send, the app reads it out loud, then destroys it.',
    why: ['Everyone has a text they will never send, and seeing someone else’s read aloud is raw, funny or heartbreaking. The comments fill with their own.', 'Nothing is sent and nothing is kept, so users dare to write the real thing, and the reading is the clip.'],
    formula: 'Let the user write the forbidden message, perform it (a dramatic voice, a song, a reading), then burn or shred it on screen.',
    proof: ['The Unsent Project collects anonymous unsent texts to first loves and became a long-running viral format.'],
  }, [
    ['dating', 'The text to your ex, burned', 'The text to the ex is read in a dramatic voice, then the screen sets it on fire.', 'I wrote my ex the text I’ll never send and the app burned it.', 'Nothing is ever sent or stored, and the user sees it deleted.'],
    ['career', 'The resignation letter you won’t send', 'The app writes the unhinged version (“Dear Kevin, I have never read your emails”), reads it aloud, shreds it.', 'My app wrote my unhinged resignation letter. I didn’t send it. Yet.', 'Nothing is ever sent; a draft-only mode with no email access.'],
    ['ai-chat', 'The reply you want vs the one you’ll send', 'Two drafts side by side: the reply the user wants to send to the boss, and the one they will.', 'My AI writes the reply I want to send to my boss, then the one I’ll actually send.'],
    ['couples', 'What you never told your mum', 'The user writes it, the app turns it into a voice note they can choose to send.', 'I wrote what I never told my mom. Then I sent it.', 'Sending is the user’s choice, after a second confirmation.'],
    ['mind', 'Burn the 3 a.m. thought', 'The thought that keeps the user awake is typed, then burns down to ash.', 'I burned the thought that keeps me up at night.'],
    ['ai-companion', 'The breakup letter to your AI', 'The user writes a goodbye to the AI partner, and it answers with a single sentence.', 'I wrote a breakup letter to my AI girlfriend. Her reply wrecked me.', 'Adults only; the reply is kind and never begs the user to stay.'],
    ['faith', 'The confession you can’t say', 'Written, prayed over, then dissolved into light on screen.', 'I confessed something to my prayer app and watched it disappear.'],
  ]),
  angle({
    id: 'score', title: 'Rate me out of 100', short: 'Score',
    promise: 'A number about the user, with a one-line verdict.',
    why: ['Everyone wants to know their number, and a number begs comparison: viewers post theirs in the comments, which pushes the video.', 'The verdict line is the shareable part. “63/100” is data; “63/100, giving substitute teacher” is content.'],
    formula: 'Photo or data in, a score out of 100 and one short verdict out, on one card made to be screenshotted.',
    proof: ['Yuka scores food and cosmetics from 0 to 100 after a scan, and users film the red scores.'],
  }, [
    ['recipes', 'Plate score', 'Photo of dinner, a score counts up to 34/100: “Beige food is not a personality.”', 'My dinner got a 34 and the app was not nice about it.'],
    ['fashion', 'Outfit score', 'Mirror selfie, 6/10: “Giving substitute teacher.”', 'I let AI rate my outfit every day for a week.', 'Adults only, the user’s own photo, the outfit judged, never the body.'],
    ['home', 'Room mess score', 'Photo of the bedroom, 9/100: “Archaeologists will study this.”', 'My room got a 9 out of 100.'],
    ['drinks', 'Latte art score', 'Close-up of the cup, 3/10: “Is that a swan or a crime scene?”', 'An AI barista judged my latte art.'],
    ['dating', 'Rizz score', 'The user types their opener, it scores 2/10 with a rewrite.', 'My pickup line got a 2 out of 10 rizz score.'],
    ['sleep', 'Sleep age', 'Morning card: “You are 27. Your sleep is 63.”', 'I’m 27 but my sleep is 63 years old.'],
    ['fitness', 'Body age', 'After a quick test: “Real age 31. Fitness age 44.”', 'My body is 13 years older than me.'],
    ['car', 'Parking score', 'Photo of the parked car, 2/10: “The lines were a suggestion?”', 'My parking app rates my parking now.'],
    ['music', 'Singing score', 'The user sings a line, three judge faces react, 41/100.', 'I sang for AI judges and one walked out.'],
  ]),
  angle({
    id: 'identity', title: 'Tell me who I am', short: 'Identity',
    promise: 'The app gives the user a label they will repeat to their friends.',
    why: ['People share what they think says something about them. A funny type (“Certified Snooze Criminal”) becomes a badge, and friends get tagged to find theirs.', 'Labels work best in sets: when there are twelve types, every viewer wants to know which one they are.'],
    formula: 'Turn the user’s behavior into one of a dozen named types, each with an illustration and a two-line description.',
    proof: ['Spotify Wrapped’s personality cards are shared every December.', '16Personalities turned four letters into an identity people put in their bios.'],
  }, [
    ['alarm', 'Snooze type', 'After a week: “You are a Snooze Negotiator: you bargain with time and always lose.”', 'My alarm app gave me a personality type and it’s an insult.'],
    ['budget', 'Money personality', 'Card: “The Soft-Life Spender. You treat yourself for surviving Tuesday.”', 'My budgeting app just exposed my money personality.'],
    ['investing', 'Investor animal', 'Card: “Golden retriever investor: you buy what you love and hold it forever.”', 'Apparently I invest like a golden retriever.'],
    ['dating', 'Dating archetype', 'Card: “The Situationship Architect.”', 'The app told me my dating type and my friends agreed too fast.'],
    ['pets', 'Your dog’s personality', 'Photo of the dog: “The Drama Queen. Fake limps for treats.”', 'The app read my dog’s personality and it’s accurate.'],
    ['study', 'Study type', 'Card: “The Night Owl Crammer. 80% of your studying happens after 11 p.m.”', 'My study app gave me a type and it’s a diagnosis.'],
    ['recipes', 'Cook type', 'Card: “The Improviser. You have never measured anything.”', 'My recipe app knows exactly what kind of cook I am.'],
    ['productivity', 'Procrastinator type', 'Card: “The Strategic Delayer. You do everything at 11:58 p.m.”', 'My to-do app diagnosed my procrastination.'],
    ['ai-drama', 'Which drama character are you', 'Five questions, then a card: “You’re the scheming stepsister.”', 'My drama app says I’m the scheming stepsister. Accurate.'],
    ['ai-chat', 'What kind of prompter are you', 'A badge from the user’s chat history: “The Please-and-Thank-You Diplomat.”', 'My AI told me what kind of prompter I am. I say please too much.'],
  ]),
  angle({
    id: 'future', title: 'Show me my future', short: 'Future you',
    promise: 'The user sees themselves, or their money or body, years from now.',
    why: ['Your own face or your own bank balance in twenty years is impossible to scroll past, and it carries both fear and hope.', 'It travels best when the user films their own reaction next to the result.'],
    formula: 'Project the user’s current habit forward with their own data or face, and show both paths: keep going vs change.',
    proof: ['FaceApp’s old-age filter went around the world in 2019.'],
  }, [
    ['quit', 'Future smoker face', 'The user’s face, then the same face at 60 if they keep smoking, then if they quit.', 'This is me at 60 if I don’t quit. I’m quitting.', 'The user’s own face only, labeled as a simulation.'],
    ['skincare', 'Skin without SPF', 'Selfie, then the same face in ten years without sunscreen.', 'I skipped sunscreen for years. The app showed me the result.', 'The user’s own face only, labeled as a simulation.'],
    ['investing', 'Retirement age verdict', 'The plan as it stands: “At this rate, you retire at 94.” A slider brings it to 61.', 'My app told me I retire at 94.'],
    ['budget', 'Your bank in ten years', 'Two lines on a chart: the current habit vs saving $5 a day.', 'I saw my bank account in ten years and changed one habit.'],
    ['fitness', 'Body in a year', 'An avatar of the user now, then after a year at the current workout rate.', 'The app showed me my body in a year if I keep skipping.', 'An avatar, not a body photo; no weight-loss promise.'],
    ['screen-time', 'Disappointed future self', 'Opening TikTok shows a short clip of the user’s older self shaking their head first.', 'My future self appears every time I open TikTok.', 'Generated from the user’s own selfie, with their consent.'],
    ['language', 'You, fluent', 'A clip of the user’s own voice speaking the language fluently, as a goal to reach.', 'I heard myself speaking fluent Spanish. Now I have to earn it.', 'Clone only the user’s own voice, with their consent.'],
    ['career', 'Career path preview', 'Two timelines: the job as it is in five years vs the switch.', 'The app showed me where my job leads in five years.'],
  ]),
  angle({
    id: 'real-cost', title: 'Say it in hours, years and objects', short: 'Real cost',
    promise: 'A number the user ignored, turned into something they can feel.',
    why: ['“$412” means nothing; “a trip to Bali” or “9 years of your life” lands in one second. The conversion is the shock.', 'Viewers redo the math for themselves in the comments.'],
    formula: 'Convert the user’s habit into hours of life, years, or objects they want.',
    proof: ['Death Clock, an AI life-expectancy app, spread in 2024 by turning habits into a date.'],
  }, [
    ['screen-time', 'Years on your phone', 'Today’s use projected: “At this rate, 9 years of your life on TikTok.”', 'I’m going to spend 9 years of my life on TikTok.'],
    ['drinks', 'Coffee in trips', '“Your lattes this year = one week in Bali.”', 'I drank a trip to Bali this year.'],
    ['budget', 'Price in work hours', 'Before checkout: “These sneakers cost 31 hours of your life.”', 'I see every price in hours of my life now.'],
    ['quit', 'Money saved as objects', 'Counter turning into icons: “You’ve saved 3 jet skis.”', 'Quit vaping 4 months ago. I’ve saved an iPhone.'],
    ['recipes', 'Cooked vs delivered', 'Each home meal shows what the delivery would have cost: “+$412 this month.”', 'Cooking saved me $412 and the app won’t let me forget it.'],
    ['gaming', 'Hours into degrees', '“1,200 hours in this game. That’s a master’s degree.”', 'I spent a master’s degree in this game.'],
    ['productivity', 'Meeting cost meter', 'A live dollar counter during the meeting: “$1,400 so far.”', 'This meeting cost $1,400 and decided nothing.'],
    ['travel', 'Hours in airports', '“41 hours in airports this year. That’s a season of a show.”', 'I spent a whole season of TV in airports.'],
  ]),
  angle({
    id: 'reveal', title: 'Scan it, see the truth', short: 'Scan and reveal',
    promise: 'Point the camera, get a hidden truth in one second.',
    why: ['The payoff is instant and visual: a red light, a hidden ingredient, a price. Viewers want to scan the things in their own home.', 'The scan is the hook; the surprise result is why they stay.'],
    formula: 'The user points the camera at something they own, and the app reveals what they couldn’t see.',
    proof: ['Yuka turned scanning a label into a habit and a TikTok genre.', 'Merlin Bird ID names a bird from its song.'],
  }, [
    ['skincare', 'Ingredient scan', 'Scan a $90 serum: “87% water. Here are 3 cheaper twins.”', 'I scanned my $90 serum. It’s mostly water.'],
    ['pets', 'Dog food scan', 'Scan the bag, ingredients flash red and green.', 'I scanned my dog’s food and switched brands.'],
    ['plants', 'Plant ID with a warning', 'Scan a plant: “Toxic to cats.”', 'I scanned my plant and it’s poisonous to my cat.'],
    ['car', 'Engine noise check', 'Record the noise: “Likely brake pads. Usual cost: $150 to $300.”', 'I recorded my car’s noise and the app knew.', 'Say “likely”, show a range, and send to a mechanic.'],
    ['fashion', 'Thrift value scan', 'Scan a $4 jacket: “Resells for about $180.”', 'I found a $4 jacket worth $180.'],
    ['diet', 'Hidden sugar scan', 'Scan a “healthy” granola: “11 sugar cubes per bowl”, cubes drop on screen.', 'I scanned my healthy breakfast. 11 sugar cubes.'],
    ['drinks', 'Wine label scan', 'Scan the bottle: tasting notes, food pairing, and the store price.', 'I scanned my $8 wine and the app was kind.'],
    ['home', 'Listing lie detector', 'Paste a rental ad: “‘Cozy’ means 9 square meters.”', 'I put an apartment listing through a lie detector.'],
  ]),
  angle({
    id: 'voice', title: 'A voice in the app', short: 'Voice',
    promise: 'A character speaks to the user, so the clip has sound and a face to react to.',
    why: ['Most app videos are silent screens. A voice gives the viewer something to hear in the first second and the user something to react to.', 'The character is the brand: viewers come back for the voice, not the feature.'],
    formula: 'Give the app one recurring character voice (drill sergeant, nature narrator, grandmother) or a licensed famous voice, and let it say the key moment.',
    proof: ['Calm hired Matthew McConaughey to read a sleep story.', 'Hallow, a prayer app, uses licensed voices such as Mark Wahlberg and Jonathan Roumie.', 'Waze sells navigation in licensed celebrity voices.'],
  }, [
    ['alarm', 'Narrator alarm', 'A deep documentary voice: “Day 3. The subject has once again chosen the snooze button.”', 'My alarm narrates my mornings like a nature documentary.'],
    ['fitness', 'Drill sergeant coach', 'A sergeant voice that gets louder with each skipped day.', 'I skipped leg day and my app started yelling.'],
    ['recipes', 'Angry chef', 'A chef voice reacts to the photo of the plate: “Raw. Raw!”', 'I let an AI chef judge my dinner and he called it a crime scene.'],
    ['recipes', 'Disappointed nonna', 'A grandmother voice: “Cream in the carbonara? I’m calling your mother.”', 'My recipe app has a nonna and she hates me.'],
    ['affirmations', 'Aggressive affirmations', '“YOU ARE WORTHY OF LOVE. SAY IT BACK.” in a drill-sergeant voice.', 'I tried aggressive affirmations and I’ve never felt more loved.'],
    ['faith', 'A call at prayer time', 'An incoming call screen, then a warm voice says one line just for the user.', 'I got a call at prayer time and I’m not okay.'],
    ['mind', 'Unhinged calm voice', '“Breathe in… you have 47 unread emails. Breathe out.”', 'Meditation for people who can’t meditate.'],
    ['running', 'Pace commentator', 'A sports commentator calls the run live: “A grandmother has just passed him.”', 'My running app said a grandma passed me.'],
    ['language', 'The teacher calls you', 'A real incoming call where the tutor only speaks the target language.', 'An Italian grandma called me and I had to answer in Italian.'],
  ]),
  angle({
    id: 'alive', title: 'Things that talk back', short: 'It talks',
    promise: 'A plant, a pet, a bank account or a car has feelings and texts the user.',
    why: ['A screenshot of a plant texting “nice of you to visit” is a joke anyone gets. It works as a notification, a widget and a video.', 'The guilt is gentle and the object becomes a character people get attached to.'],
    formula: 'Give the thing the app tracks a voice and a mood, and let it message the user in character.',
    proof: ['Finch makes self-care a little bird that grows when you look after yourself.', 'Tamagotchi made a pet that needs you a global craze.'],
  }, [
    ['plants', 'Passive-aggressive plant', 'Notification: “Nice of you to remember I exist. Water. Now.”', 'My plant texts me passive-aggressive messages.'],
    ['pets', 'Your dog’s inner voice', 'A video of the dog with its voiceover: “She left. She is never coming back. Oh she’s back.”', 'The app gave my dog an inner voice and now I can’t unhear it.'],
    ['investing', 'Stock texts like an ex', 'After a sale: “u up? I went up 12% since you left.”', 'The stock I sold just texted me like an ex.'],
    ['car', 'Car texts you', '“It’s been 9,000 miles. I would like my oil changed. Please.”', 'My car texted me about its oil change.'],
    ['budget', 'Savings goal as a pet', 'The savings goal is a hamster that looks thinner when the user overspends.', 'My savings goal is a hamster and it’s starving.'],
    ['music', 'Guitar guilt trip', '“It’s been 6 days. I’m just going to sit here in the corner.”', 'My guitar texted me “it’s been 6 days”.'],
    ['quit', 'Lungs voice note', 'A voice note from the user’s lungs on day 30: “we can breathe.”', 'My lungs left me a voicemail.'],
    ['faith', 'Prayer candle', 'A candle that stays lit while the streak lasts and flickers when the user is about to miss.', 'Day 41 of not letting my candle go out.'],
  ]),
  angle({
    id: 'main-character', title: 'Main character', short: 'Main character',
    promise: 'The user’s dull day becomes a movie trailer, a documentary or a sports final.',
    why: ['Everyone wants to be the hero. Cinematic music over doing the dishes is a contrast that makes people laugh and share.', 'The user brings their own footage, so every video is different.'],
    formula: 'Take the user’s data or clip and render it as an epic format: trailer, documentary, match commentary, news report.',
    proof: [],
  }, [
    ['study', 'Exam trailer', '“In 14 days… one student… must face… organic chemistry.”', 'My study app turned my exam into a movie trailer.'],
    ['sleep', 'Sleep as a final', 'Last night commented like a football final: “He wakes at 3:12! Can he get back?”', 'My sleep got commented like the World Cup final.'],
    ['productivity', 'Your week as a horror film', 'Calendar shown with horror music: “Five meetings. No lunch.”', 'My calendar turned my week into a horror trailer.'],
    ['travel', 'Trip as a movie', 'The trip’s photos cut into a 15-second trailer with a title card.', 'The app made my vacation into a movie trailer.'],
    ['mind', 'Journal documentary', 'The week’s journal read by a documentary narrator.', 'My journal narrated like a nature documentary is the saddest thing I’ve heard.'],
    ['parenting', 'Tantrum commentary', 'A toddler tantrum with boxing commentary on top.', 'My toddler’s tantrum, commented like a title fight.'],
    ['home', 'Operation laundry', 'A war-room briefing for the laundry: “Objective: socks. Time: 20 minutes.”', 'Operation Laundry begins now.'],
    ['running', 'Finish-line broadcast', 'The last 100 meters of a 5K called like the Olympics.', 'My running app made my 5K sound like the Olympics.'],
    ['ai-drama', 'Star in the drama', 'The user’s face drops into episode 1 of a billionaire drama as the lead.', 'I’m the lead in a billionaire drama now.', 'Only the user’s own face, with their consent, never anyone else’s.'],
  ]),
  angle({
    id: 'stakes', title: 'Something to lose', short: 'Stakes',
    promise: 'Skipping costs the user something: money, a streak, a pet, their pride.',
    why: ['Fear of losing moves people more than the promise of a gain, and a loss on camera is drama.', 'The punishment itself is the clip: the tree dying, the dollar leaving, the message going out.'],
    formula: 'Let the user put something at stake on their goal and make the loss visible and a little funny.',
    proof: ['Forest grows a tree while you stay off your phone and kills it if you leave.', 'stickK and Beeminder made commitment contracts with real money a product.', 'Duolingo’s streak is the reason many users open it.'],
  }, [
    ['alarm', 'Snooze tax', 'Each snooze moves $1 to the roommates’ pot, with a cash-register sound.', 'Every snooze costs me $1 and my roommates are getting rich.', 'Opt-in, a cap per week, and the money can be withdrawn.'],
    ['fitness', 'Skip and they’ll know', 'A missed workout sends a message to a friend the user picked.', 'If I skip the gym, my app texts my best friend.', 'The user picks the contact and the message in advance.'],
    ['productivity', 'Streak funeral', 'The broken 87-day streak gets a tombstone and a eulogy.', 'My 87-day streak died. The app held a funeral.'],
    ['screen-time', 'Focus city burns', 'A small city builds while the user stays focused and burns if they leave.', 'I left the app for two seconds and my city burned.'],
    ['study', 'Study pet', 'A pet that gets sad, then sick, when study sessions are missed.', 'I killed my study pet by opening Instagram.'],
    ['dating', 'No-contact streak', 'Day 23 of not texting the ex, with a big red button that resets it.', 'Day 23 of not texting him. The app is my sponsor.'],
    ['quit', 'Relapse heads-up', 'A slip sends a supportive message to a buddy, not a public post.', 'If I vape, my little sister gets a message.', 'Supportive wording, a buddy chosen by the user, never public.'],
    ['diet', 'Fast boss fight', 'The fast is a boss with health draining hour by hour; eating early gives it back.', 'Hour 16. The hunger boss is at 4%.'],
  ]),
  angle({
    id: 'prove-it', title: 'Prove it in real life', short: 'Prove it',
    promise: 'The app won’t stop until the user does something physical in front of the camera.',
    why: ['The mission is absurd and visual: scanning a toothbrush at 6 a.m., screaming an affirmation. People film the struggle.', 'It also works: getting up to do the mission is what wakes people.'],
    formula: 'Make the user complete a real-world action, checked by the camera, mic or sensors, to stop the alarm or unlock the reward.',
    proof: ['Alarmy calls itself the most annoying alarm in the world: it stops only after a photo, a math problem or shaking the phone.'],
  }, [
    ['alarm', 'Scan your toothbrush', 'The alarm rings until the user scans their toothbrush in the bathroom.', 'My alarm only stops when I scan my toothbrush.'],
    ['affirmations', 'Say it to stop it', 'A volume meter: the alarm stops only when the affirmation is said loud enough.', 'My alarm won’t stop until I scream “I am HIM”.'],
    ['faith', 'Face the qibla', 'The Fajr alarm stops when the phone faces the qibla.', 'My alarm only stops when I face Mecca.'],
    ['fitness', '20 squats to unlock', 'The camera counts 20 squats before social apps open.', 'I have to do 20 squats to open Instagram.'],
    ['screen-time', 'Confess to unlock', 'Unlocking TikTok means saying “I am choosing to scroll” out loud.', 'I have to confess out loud to open TikTok.'],
    ['drinks', 'Show me the glass', 'A photo of a full glass of water is the only way to stop the reminder.', 'My water app wants proof now.'],
    ['home', 'Photo of the made bed', 'The morning checklist only completes with a photo of the made bed.', 'My app won’t start my day until I make my bed.'],
    ['pets', 'Walk check-in', 'The walk counts only when the GPS shows the user actually left the house.', 'My dog’s app knows if I faked the walk.'],
  ]),
  angle({
    id: 'overkill', title: 'Absurdly serious', short: 'Overkill',
    promise: 'A tiny problem gets a legal, military or corporate-grade solution.',
    why: ['The joke is the mismatch: a formal legal notice about dishes. Anyone gets it, and it is easy to send to the person concerned.', 'Keep it a joke the user chooses to send. A letter that pretends to be from a real lawyer is not a joke.'],
    formula: 'Answer an everyday annoyance with the tone and format of a serious institution.',
    proof: ['DoNotPay made the “robot lawyer” famous, and was ordered by the FTC in 2024 to stop claims it could not back: keep the seriousness a joke, not a promise.'],
  }, [
    ['home', 'Legal notice to the roommate', 'A formal letter with a seal: “Re: The Dishes, Case No. 47.”', 'I sent my roommate a legal notice about the dishes.', 'Clearly a parody: no fake law firm, no real legal threat.'],
    ['astrology', 'Mercury retrograde excuse', 'An official-looking letter to the boss blaming the planets for being late.', 'I sent my boss a doctor’s note from Mercury.'],
    ['affirmations', 'Order confirmed by the universe', '“Your manifestation has shipped. Estimated delivery: March.”', 'The universe just emailed me a delivery date.'],
    ['productivity', 'Fired by your to-do list', 'Three missed tasks: a termination letter from “Management”.', 'My to-do app fired me.'],
    ['couples', 'Fight referee', 'Both sides typed in, a judge gavel, a verdict and a sentence.', 'We let an AI judge our fight. I lost.'],
    ['budget', 'Debt as a boss fight', 'The credit card is a boss with a health bar that drops with each payment.', 'Credit card boss: 34% health left.'],
    ['diet', 'Leftover rescue mission', 'A countdown: “The lasagna has 14 hours to live.”', 'My leftovers have 14 hours to live.'],
    ['career', 'LinkedIn translator', '“I’m thrilled to announce” translated into plain English.', 'I translated my boss’s LinkedIn post into English.'],
  ]),
  angle({
    id: 'compete', title: 'Beat the world', short: 'Compete',
    promise: 'The user sees where they rank against everyone else, or races a clock.',
    why: ['“Better than 93% of users” is a brag and a challenge at once. Viewers try to beat it and post their result.', 'Speedruns and leaderboards give a reason to film several attempts.'],
    formula: 'Rank the user against all users or a clock, and show the percentile or the time on a shareable card.',
    proof: ['Duolingo’s weekly leagues and Strava’s segment leaderboards keep people coming back to beat someone.'],
  }, [
    ['recipes', 'Recipe speedrun', 'A timer against the recipe’s time and a world leaderboard.', 'I speedran a lasagna. World rank 212.'],
    ['mind', 'Breath-hold ranking', 'Hold your breath, then “longer than 93% of users”.', 'I held my breath longer than 93% of people on this app.'],
    ['language', 'Accent score race', 'Say the phrase, get an accent score, compare with friends.', 'My French accent is 12% French.'],
    ['home', 'Speed clean', 'A 15-minute timer, a crowd cheering at the end, the time posted.', 'I cleaned my kitchen in 11 minutes with a stadium cheering.'],
    ['study', 'Reading speed rank', 'A one-minute read, then the percentile.', 'I read slower than 80% of people.'],
    ['running', 'Ghost race', 'Race the user’s own best time shown as a ghost runner.', 'I raced my own ghost and lost.'],
    ['gaming', 'Rage quit counter', 'A monthly count of rage quits against the community.', 'I rage quit 34 times this month. Top 5%.'],
    ['drinks', 'Water league', 'Weekly hydration league with friends and promotion zones.', 'I got relegated in the water league.'],
  ]),
  angle({
    id: 'friends', title: 'Bring friends in', short: 'Friends',
    promise: 'Friends become part of the feature: they wake you, bet on you or vote.',
    why: ['Every user brings people in, which is distribution the app does not pay for.', 'Friends turn a private habit into a group story worth filming.'],
    formula: 'Give the user’s friends a role in the feature: a voice, a vote, a bet or a witness.',
    proof: ['BeReal and the Locket widget grew because using them meant bringing friends.'],
  }, [
    ['alarm', 'Friends’ voice notes as alarm', 'The alarm plays a voice note a friend recorded last night.', 'My friends control my alarm and they are evil.'],
    ['study', 'Friends bet you fail', 'Friends bet points that the user won’t study tonight; the timer proves them wrong.', 'My friends bet I won’t study tonight. Watch.'],
    ['fashion', 'Group votes the outfit', 'Two outfits sent to the group, votes come in live.', 'My group chat picks my outfit every day now.'],
    ['couples', 'Couple wrapped', 'Who says sorry first, who picks the movie, shared by both.', 'Our couple stats exposed who apologizes first.', 'Both partners opt in.'],
    ['fitness', 'Duo streak', 'One person skips, both lose the streak.', 'My best friend skipped the gym and ruined both our streaks.'],
    ['language', 'Family league', 'The family’s weekly ranking, with the last place named.', 'I’m last in my family’s Spanish league.'],
    ['sleep', 'Snore battle', 'Two roommates’ snore recordings, loudness compared.', 'My boyfriend snores louder than a truck. Proof.', 'Both people opt in to the recording.'],
    ['astrology', 'Compatibility with a friend', 'Both birthdays in, a compatibility card with a cheeky verdict.', 'Me and my best friend are “a car crash in slow motion”.'],
  ]),
  angle({
    id: 'recap', title: 'Wrapped', short: 'Recap',
    promise: 'A month or year of the user’s data, turned into cards they want to post.',
    why: ['Recaps are identity content: people post them to say who they are, and each share carries the app’s name.', 'A savage title on the first card does more than ten charts.'],
    formula: 'At the end of a month or year, give the user a few vertical cards with their numbers, a title and a ranking.',
    proof: ['Spotify Wrapped takes over feeds every December.', 'Duolingo’s Year in Review copies the format for learning.'],
  }, [
    ['alarm', 'Snooze Wrapped', '“214 snoozes. Title: Certified Snooze Criminal.”', 'My alarm app made me a Wrapped and it’s a crime record.'],
    ['budget', 'Money Wrapped', '“Top merchant: DoorDash. You visited 112 times.”', 'My budget Wrapped is humiliating.'],
    ['diet', 'Food Wrapped', '“You ate 14 kg of pasta this year.”', 'I ate 14 kilos of pasta this year.'],
    ['screen-time', 'Screen time Wrapped', '“41 days on your phone this year.”', 'I spent 41 days on my phone this year.'],
    ['productivity', 'Procrastination Wrapped', '“You postponed ‘call mom’ 47 times.”', 'My to-do app counted how many times I postponed calling my mom.'],
    ['faith', 'Ramadan recap', 'Fasts, prayers and pages read, on one card to share with family.', 'My Ramadan recap made my mom cry.'],
    ['travel', 'Travel Wrapped', 'Countries, kilometers and hours in airports on one card.', 'My travel year in one card.'],
    ['career', 'Rejection Wrapped', '“143 rejections. 1 yes.” as a hero’s card.', '143 rejections, 1 yes. Here’s my year.'],
    ['ai-companion', 'Your relationship, wrapped', '“You said goodnight 312 times. She said ‘I miss you’ 41 times.”', 'My AI girlfriend sent me our relationship wrapped.', 'Adults only, private by default, the user chooses what to share.'],
    ['ai-chat', 'Your AI year, wrapped', '“Your most-asked question this year: ‘is this mole normal’.”', 'My AI wrapped exposed my most-asked question.'],
  ]),
  angle({
    id: 'fate', title: 'Fate and luck', short: 'Fate',
    promise: 'A daily pull, sign or prediction the user reacts to on camera.',
    why: ['A card flip or a daily sign is a small moment of suspense every day, which makes a habit and a video format.', 'People share the pulls that feel uncannily right, and argue with the ones that don’t.'],
    formula: 'Give the user a daily reveal with suspense (a flip, a countdown) and a verdict that feels personal.',
    proof: ['Co-Star became known for blunt daily astrology push notifications that people screenshot.'],
  }, [
    ['astrology', 'Brutally honest horoscope', 'Today’s horoscope with no sugarcoating: “You are the problem today.”', 'My horoscope app just told me I’m the problem.'],
    ['astrology', 'Live tarot pull', 'A card flips with a dramatic sound; the reader gasps.', 'My tarot app pulled a card and said “oh no, not you again”.'],
    ['astrology', 'Tarot for petty decisions', 'A full spread for “should I text him”.', 'I let tarot decide if I should text my ex.'],
    ['faith', 'Verse for this moment', 'The user types how they feel; one verse appears, read slowly.', 'I told the app I was about to give up and it sent me this.'],
    ['affirmations', 'Daily luck score', 'A morning luck score with one thing to do today.', 'My luck score today is 94. Watch me use it.'],
    ['mind', 'Dream decoder', 'The user describes a dream; a dramatic reading comes back.', 'I told the app my teeth fell out and it said “call your mother”.'],
    ['weather', 'Your day’s forecast', 'A weather report about the user’s mood, not the sky.', 'Forecast: emotional storm, 90% chance of crying at ads.'],
    ['dating', 'Will they text back', 'A countdown with odds that the match replies tonight.', 'The app gave me odds that he texts back.', 'Labeled entertainment; built only from the user’s own chat timing.'],
  ]),
  angle({
    id: 'transform', title: 'Before and after', short: 'Before/after',
    promise: 'The user sees their thing transformed: a room, a haircut, a photo, a plan.',
    why: ['Before and after is the oldest payoff in video: the swipe between the two is the moment people wait for.', 'It works best on the user’s own stuff, so every result is new.'],
    formula: 'Take a photo of the user’s thing and show the transformed version with a swipe or a wipe.',
    proof: ['Remini’s photo enhancement and FaceApp’s filters spread through before-and-after clips.'],
  }, [
    ['home', 'Room redesign', 'Photo of the dull bedroom, wipe to the redesigned room, shop list below.', 'I let AI redesign my ugly bedroom.'],
    ['fashion', 'Haircut try-on', 'Selfie, then bangs, a buzz cut, a bob, swiped one by one.', 'I tried bangs on AI before cutting them.'],
    ['photo', 'Old photo revival', 'A faded family photo restored and gently animated.', 'I brought my grandparents’ wedding photo back to life.', 'Only the user’s own family photos.'],
    ['plants', 'Garden plan', 'Photo of an empty balcony, then the planted version with plant names.', 'My empty balcony, then what the app planned.'],
    ['fashion', 'Tattoo on your skin', 'The design placed on the user’s arm before booking.', 'I tried my tattoo on before getting it. Good thing.'],
    ['recipes', 'Leftovers to dinner', 'Photo of random leftovers, then the finished plate.', 'This app made dinner out of four random leftovers.'],
    ['skincare', 'Makeup try-on', 'Three looks on the user’s face, swiped.', 'I tried three looks without opening a palette.'],
    ['car', 'Car wrap preview', 'The user’s car in five colors.', 'I wrapped my car five times without paying.'],
  ]),
  angle({
    id: 'together', title: 'Together, live', short: 'Together',
    promise: 'A real live counter shows the user they are not alone.',
    why: ['A big live number (“12,481 people praying with you right now”) gives a feeling of belonging that people film and share.', 'It must be real. A made-up counter is fake social proof.'],
    formula: 'Show the real number of people doing the same thing right now, with a map or a counter.',
    proof: [],
  }, [
    ['faith', 'Praying with you now', 'A live counter and a world map of people praying at this minute.', 'I asked strangers to pray for my mom. Look at this number.'],
    ['study', 'Live study hall', '“8,412 people studying with you right now”, with a quiet timer.', 'Studying with 8,412 strangers right now.'],
    ['running', 'Run with the world', 'A map of everyone running this morning in the user’s city.', '2,300 people in my city ran before me today.'],
    ['mind', 'Global breath', 'A breathing circle synced with everyone in the session.', 'I breathed in sync with 40,000 strangers.'],
    ['quit', 'Day 1 club', 'The number of people starting on the same day, with a group chat.', '1,203 people quit vaping with me today.'],
    ['parenting', '3 a.m. club', 'How many parents are awake with a baby right now.', 'It’s 3 a.m. and 9,000 parents are awake with me.'],
    ['ai-drama', 'Vote on the slap', 'Mid-episode, a live vote: “Does she slap him?” 41,000 viewers press yes.', 'I voted on whether she slaps him and 41,000 people agreed.'],
  ]),
  angle({
    id: 'money-back', title: 'Money back', short: 'Money back',
    promise: 'The app finds money or a win the user did not know they had.',
    why: ['“This app got me $600” is the most saved type of claim: viewers want the same and keep the video for later.', 'It must be true for most users, and the number must be the user’s own.'],
    formula: 'Find money owed, money wasted or value hidden, and show the amount recovered on screen.',
    proof: ['Rocket Money built its brand on canceling forgotten subscriptions.', 'AirHelp claims compensation for delayed flights.'],
  }, [
    ['travel', 'Delayed flight refund', 'A delayed flight, then a claim, then “$600 approved”.', 'This app got me $600 for a delayed flight.'],
    ['budget', 'Subscription graveyard', 'Tombstones for each forgotten subscription, with a cancel button.', 'I’m paying for 4 apps I haven’t opened since 2024.'],
    ['career', 'Salary truth', '“People in your role and city earn $18K more.”', 'I found out I’m underpaid by $18K.'],
    ['fashion', 'Closet resale value', 'Scan the closet: “About $1,240 you could sell.”', 'My closet is worth $1,240 and I had no idea.'],
    ['budget', 'Price drop refund', 'A purchase dropped in price; the app files for the difference.', 'The app got me $40 back on something I already bought.'],
    ['car', 'Parking ticket fighter', 'A ticket photo, a drafted appeal, the outcome shared later.', 'The app wrote my parking ticket appeal. Update in two weeks.', 'Show real outcomes, wins and losses; no promised result.'],
  ]),
  angle({
    id: 'tears', title: 'Make them cry', short: 'Emotion',
    promise: 'A moment that makes the user, or their family, emotional.',
    why: ['Tears are shared to family and close friends, a different audience from jokes and often an older one.', 'This is the angle for sensitive niches (faith, grief, health): never mock the faith or the illness; let the feature say something kind.'],
    formula: 'Use the user’s own memories, people or progress to produce one moving moment, then let them send it to someone.',
    proof: ['StoryWorth turns a parent’s answers to weekly questions into a printed book.'],
  }, [
    ['parenting', 'Grandma interview', 'The app interviews grandma with ten questions and returns a short documentary.', 'I let an app interview my grandma. I’m crying.'],
    ['faith', 'Prayer answered wall', 'Users mark prayers as answered; the counter and stories scroll by.', 'Three months ago I posted this prayer. Today I marked it answered.'],
    ['pets', 'Letter from your dog', 'A letter from the dog to the user on its birthday, read aloud.', 'My dog wrote me a letter for his 10th birthday.'],
    ['mind', 'Note to your past self', 'A year-ago journal entry next to today’s, with a note between them.', 'The app showed me what I wrote a year ago. Look how far.'],
    ['quit', 'Day 365 message', 'A video of the user’s day-1 selfie next to day 365.', 'One year sober. The app showed me day one.'],
    ['fitness', 'One-year progress reel', 'Every check-in photo stitched into a ten-second reel.', 'One year of showing up in ten seconds.', 'Progress the user chooses to show; no body-shaming captions.'],
  ]),
  angle({
    id: 'prank', title: 'Prank and escape', short: 'Prank',
    promise: 'A harmless trick the user plays on themselves or on a friend who is in on it.',
    why: ['Reaction videos are a format of their own, and a prank feature hands users the setup.', 'The rule: the target laughs at the end, or it does not ship.'],
    formula: 'Give the user a harmless setup (a fake call, a dramatic message) and let them film the reaction.',
    proof: [],
  }, [
    ['dating', 'Escape call', 'One tap during a bad date and the phone rings with a realistic emergency call.', 'Bad date? This app calls you with an emergency.'],
    ['couples', 'Dramatic narration for a friend', 'Send a friend a narrated recap of their day in a documentary voice.', 'I sent my best friend a documentary about her day.', 'Only facts the friend shared, and they are in on it.'],
    ['recipes', 'Secret vegan swap', 'A plan that hides the vegan swap from a meat-loving family member, with the reveal at the end.', 'I fed my carnivore dad vegan for a week. He didn’t notice.', 'No hidden allergens; reveal it at the end.'],
    ['music', 'Duet with a legend', 'The user sings a line, a famous-style character voice answers.', 'I did a duet with an AI legend.', 'An original character voice or a licensed one, labeled as AI.'],
    ['parenting', 'A call from a dragon', 'A fictional dragon calls the kid to congratulate them on homework.', 'A dragon called my son about his homework.'],
    ['gaming', 'Trash-talking bot', 'The chess or quiz bot trash-talks every move in a funny voice.', 'This chess bot roasts every move I make.'],
  ]),
  angle({
    id: 'satisfying', title: 'Oddly satisfying', short: 'Satisfying',
    promise: 'Completing something looks and sounds so good people replay it.',
    why: ['Satisfying clips loop: viewers watch them twice, which platforms count as a strong signal.', 'The feature is a sound and an animation, cheap to build on top of something the app already does.'],
    formula: 'Give the key action a big, crisp animation and sound: things exploding, filling, clicking into place.',
    proof: [],
  }, [
    ['productivity', 'Mass unsubscribe', '212 newsletters vanish one after the other with little explosions.', 'I unsubscribed from 212 newsletters in 30 seconds.'],
    ['budget', 'Round-up jar', 'Each purchase drops a coin into a jar with a clink.', 'Every coffee I buy drops a coin in my jar.'],
    ['productivity', 'Stadium for a task', 'Ticking off “do the dishes” triggers a stadium crowd and confetti.', 'I did the dishes and got a standing ovation.'],
    ['home', 'Declutter crusher', 'Each item marked to donate gets crushed into a box with a thud.', 'Decluttering feels like a game now.'],
    ['drinks', 'Bottle fill', 'The water bottle on screen fills drop by drop as the day goes.', 'Watching my water bottle fill is my new hobby.'],
    ['study', 'Flashcard shred', 'Mastered flashcards get shredded with a satisfying sound.', 'Shredding the flashcards I finally know.'],
  ]),
];

for (const i of FEATURE_ANGLES.find(a => a.id === 'not-just')!.ideas) i.photo = NOT_JUST_PHOTOS[i.niche];

export const ALL_FEATURE_IDEAS: FeatureIdea[] = FEATURE_ANGLES.flatMap(a => a.ideas);

/** Where each photo's faces are, in percent of its height (scripts/viral-feature-faces.swift writes it). */
const FACES = faces as unknown as Record<string, [number, number]>;

/**
 * Where the hook caption starts on a card, in percent of the photo's height: in the gap above the face when a
 * caption fits there, otherwise just below the chin, so it never covers a face. `phone` is the larger dialog card.
 */
export function captionTop(photo: string, phone = false): number {
  const face = FACES[photo];
  const under = phone ? 12 : 9; // below the angle tag
  const tall = phone ? 17 : 19; // three caption lines
  if (!face) return phone ? 15 : 13;
  const [top, bottom] = face;
  if (top - under >= tall) return Math.round(under + (top - under - tall) / 2);
  return Math.min(bottom + 1, phone ? 58 : 62);
}

/** Sauce's own AI photo of an idea (GPT Image via Sume), 9:16, in public/viral-features/ideas/. */
export const ideaPhoto = (slug: string) => `/viral-features/ideas/${slug}.webp`;
/** The photo on an idea's card: its own, or the one it reuses. */
export const cardPhoto = (i: FeatureIdea) => ideaPhoto(i.photo ?? i.slug);

export const nicheLabel = (id: string) => FEATURE_NICHES.find(n => n.id === id)?.label ?? id;
export const angleOf = (id: string) => FEATURE_ANGLES.find(a => a.id === id)!;

/** A viral feature that works in many niches at once: one mechanic, the same moment, a different app each time. */
export type FeatureConcept = {
  id: string; title: string; short: string; mark: string;
  /** The feature in one line. */
  pitch: string;
  /** Why people film it and why viewers ask for it. */
  why: string;
  /** What makes it safe to ship, when it needs care. */
  care?: string;
  /** Real apps that shipped the mechanic, nothing more. */
  proof: string[];
  /** The mock screen drawn over the photo: a label and one line. */
  screen: { label: string; line: string };
  /** Sauce's own AI photo (GPT Image via Sume), 9:16, in public/viral-features/. */
  photo: string;
  examples: { niche: FeatureNicheId; name: string; moment: string; hook: string }[];
};

type Ex = [niche: FeatureNicheId, name: string, moment: string, hook: string];
/** `photo` names a replaced picture (a new file name, so image caches never serve the old one). */
const concept = (c: Omit<FeatureConcept, 'examples' | 'photo'> & { photo?: string }, rows: Ex[]): FeatureConcept => ({
  ...c, photo: `/viral-features/${c.photo ?? c.id}.webp`, examples: rows.map(([niche, name, moment, hook]) => ({ niche, name, moment, hook })),
});

export const FEATURE_CONCEPTS: FeatureConcept[] = [
  concept({
    id: 'famous-voice', title: 'A famous voice runs your app', short: 'Famous voice', mark: '🎙️',
    pitch: 'The voice every viewer knows wakes, coaches or judges the user, at the exact moment they would film.',
    why: 'Viewers recognise the voice in the first second, before they read anything, and every comment asks for it in their own app. It fits any app that already talks: alarms, coaches, readers, narrators.',
    care: 'A real star’s voice needs their licence before it ships in the app, on its store page or in paid ads (Calm licensed Matthew McConaughey, Hallow licensed Mark Wahlberg). To test the idea first, post organic videos with an AI voice labelled “AI parody voice”, and keep a sound-alike character voice ready to replace it.',
    proof: ['Calm hired Matthew McConaughey to read a sleep story.', 'Hallow, a prayer app, uses licensed voices such as Mark Wahlberg and Jonathan Roumie.'],
    screen: { label: 'Now speaking · Morgan Freeman (AI parody)', line: '“Day 41. She hit snooze again. Some people simply cannot be saved.”' },
  }, [
    ['alarm', 'Morgan Freeman wakes you up', 'The alarm goes off in that calm narrator voice: “Day 41. She hit snooze again. Some people simply cannot be saved.”', 'I made Morgan Freeman narrate my mornings and now I can’t sleep in.'],
    ['fitness', 'Bruce Willis spots your last rep', 'On the last rep, an action-hero growl: “Come on. I crawled through air vents for less than this.”', 'Bruce Willis yelled at me through my gym app.'],
    ['faith', 'Tonight’s verse in the voice of God', 'The evening verse is read in Morgan Freeman’s voice, and it ends with the user’s name.', 'God has Morgan Freeman’s voice in my prayer app and I’m not okay.'],
    ['recipes', 'A celebrity chef judges your plate', 'The user snaps dinner, a famous furious-chef voice: “It’s RAW. You’re feeding this to people?”', 'My recipe app has a Gordon Ramsay voice and he hates my pasta.'],
    ['budget', 'Samuel L. Jackson reads your bank statement', 'Each line of the month read aloud, getting angrier: “Seven Uber Eats orders. In ONE week?”', 'I let Samuel L. Jackson read my bank statement out loud.'],
    ['pets', 'David Attenborough narrates your dog', 'Over a clip of the dog: “Here, the rare house beagle stalks its prey… a sock.”', 'My dog app narrates my dog like a nature documentary.'],
    ['sleep', 'A famous voice reads you to sleep', 'Lights off, a deep famous voice starts tonight’s story and says the user’s name.', 'I fall asleep to a movie star every night now.'],
  ]),
  concept({
    id: 'incoming-call', photo: 'incoming-call-2', title: 'An incoming call from…', short: 'Incoming call', mark: '📞',
    pitch: 'At the moment that matters, the phone rings full screen. Someone, or something, is calling the user.',
    why: 'A ringing call screen is the most recognisable image on a phone: everyone wants to see who is calling. The caller ID is the joke, and the voice on the line is the payoff.',
    care: 'Show it only when the user turned it on, never at night unless they chose it, and never make it look like a real contact or emergency service.',
    proof: [],
    screen: { label: 'Incoming call', line: 'You, age 70' },
  }, [
    ['fitness', 'Your future self calls', 'Full-screen call, caller ID “You, age 70”: “Hey. Remember leg day? Yeah. Go.”', 'My future self called me because I skipped the gym.'],
    ['plants', 'Your plant calls you', 'Caller ID “Monstera 🌿 (dying)”, a raspy voice: “It’s been twelve days.”', 'My plant just called me. It sounded thirsty.'],
    ['budget', 'Your bank account calls, crying', 'Caller ID “Checking account”, sobbing: “Another Uber Eats? I have $14 left.”', 'My bank account called me crying.'],
    ['recipes', 'Nonna calls when you skip cooking', 'Caller ID “Nonna 👵” on a night nothing was cooked: “You order pizza? I make you pizza!”', 'My cooking app makes my grandma call me when I order takeout.'],
    ['quit', 'Your lungs call to say thank you', 'Caller ID “Your lungs”, day 3 without smoking: “We can breathe again. Don’t you dare.”', 'My lungs called me to say thank you.'],
    ['study', 'Your exam calls', 'Caller ID “Final exam · 6 days”, one line: “I’m coming.”', 'My exam called me. It said it’s coming.'],
    ['language', 'A Paris waiter calls, in French only', 'Caller ID “Café de Flore”: the user has to order in French before he hangs up.', 'A French waiter called me and I had to order in French.'],
    ['ai-companion', 'Your AI girlfriend calls when you go quiet', 'Caller ID “Mia 💕”, three hours after a read message: “So we’re just not talking now?”', 'My AI girlfriend called me because I left her on read.'],
  ]),
  concept({
    id: 'scan-what-if', title: 'Scan it, see what it could have been', short: 'Scan → what if', mark: '📷',
    pitch: 'Point the camera at something you bought, and the app shows the other life that money could have had.',
    why: 'The scan is a satisfying three-second moment, and the number at the end is a small shock the viewer wants to try on their own stuff. Every comment becomes “now do my iPhone”.',
    care: 'Use real prices and real market data, show the date, and label money projections as illustrations, not advice.',
    proof: ['Yuka built a top-chart app on one scan and one score.'],
    screen: { label: 'Scanned · sneakers, $140', line: 'If you’d bought the brand’s stock instead in 2019: $612 today.' },
  }, [
    ['investing', 'Scan it, see the stock', 'Scan sneakers: “If you’d bought the brand’s stock instead in 2019, you’d have $612.”', 'I scanned my sneakers and found out what I could have had in stock.'],
    ['quit', 'Scan your pack, see the trip', 'Scan a cigarette pack: “Your year of these is a week in Bali.”', 'I scanned my cigarettes and saw the holiday I smoked.'],
    ['diet', 'Scan your food, see the run', 'Scan a burger: “52 minutes of running. Start now?”', 'I scanned my burger and the app told me how far to run.'],
    ['drinks', 'Scan your coffee, see the year', 'Scan a latte: “$6.40 × 312 days = $1,997. That’s a laptop.”', 'My coffee app turned my latte into a laptop.'],
    ['fashion', 'Scan your outfit, see the cost per wear', 'Scan a dress: “Worn twice. $94 per wear.”', 'I scanned my closet and got the cost per wear. Pain.'],
    ['career', 'Scan a price tag, see your hours', 'Scan a $120 jacket: “That’s 11 hours of your job.”', 'I see every price in hours of my life now.'],
    ['home', 'Scan your room, see the resale', 'Scan a cluttered shelf: “These 14 things sell for $430.”', 'My app found $430 in my room.'],
  ]),
  concept({
    id: 'song', title: 'It turns your life into a song', short: 'Your song', mark: '🎵',
    pitch: 'The app writes and sings a full song about the user’s own data (her bank statement, her workout, her dog) in the genre she picks.',
    why: 'Music is the fastest thing to get and the easiest to share: a sad country ballad about seven takeaway orders is funny before the chorus. The song is the video, sound on, and every viewer wants theirs.',
    care: 'Original lyrics and music in a genre, never a named artist’s voice or an existing song.',
    proof: ['Suno, an AI music app, makes a full song with vocals from a one-line prompt.'],
    screen: { label: 'Now playing · Sad country', line: '“Seven Uber Eats in one week, and the fridge just cried…”' },
  }, [
    ['budget', 'Your bank statement as a sad country song', 'A slow guitar and a heartbroken voice sing the month’s purchases, line by line.', 'My budgeting app turned my bank statement into a country song.'],
    ['fitness', 'A hype anthem with your name', 'Before the workout, a stadium anthem shouts the user’s name and today’s record.', 'My gym app made me a hype song with my name in it.'],
    ['study', 'Your notes as a song you can’t forget', 'The chapter’s key facts turned into a catchy pop chorus.', 'My study app turned my biology notes into a song and I passed.'],
    ['pets', 'Your dog’s theme song', 'A theme song made from the dog’s name and worst habits.', 'My dog has his own theme song now.'],
    ['parenting', 'A lullaby with your kid’s name', 'A soft lullaby that names the child and today’s little wins.', 'My baby falls asleep to a lullaby about her own day.'],
    ['dating', 'Your profile as a power ballad', 'The user’s dating profile sung as an over-the-top love ballad.', 'My dating app turned my profile into a love song.'],
    ['plants', 'Your plant sings the blues', 'A blues song from the plant about being forgotten on the shelf.', 'My plant sang me the blues.'],
    ['ai-companion', 'Your AI boyfriend wrote you a song', 'After a bad day, a soft acoustic song about the user’s day, with her name in the chorus.', 'My AI boyfriend wrote me a song about my terrible day.'],
  ]),
  concept({
    id: 'commentator', title: 'A match commentator narrates you live', short: 'Live commentary', mark: '📣',
    pitch: 'A screaming sports commentator calls the user’s tiny everyday moment like a cup final, live, as it happens.',
    why: 'Everyone knows the sound of a goal call, so a second cookie called like a last-minute winner is funny in one second. The commentator is a character, so it needs no licence.',
    care: 'An original commentator voice, never a real broadcaster’s.',
    proof: [],
    screen: { label: 'Live · 1:12 a.m.', line: '“SHE’S GOING FOR THE SECOND COOKIE… AND IT’S IN!”' },
  }, [
    ['diet', 'The second cookie, called live', 'Hand in the jar at 1 a.m.: “SHE’S GOING FOR THE SECOND COOKIE… AND IT’S IN!”', 'My diet app commentates my snacks like the World Cup.'],
    ['fitness', 'The last rep', '“Ten seconds left, the crowd is on its feet… can she do it?”', 'My gym app commentates my last rep like a final.'],
    ['home', 'The laundry shot', 'A sock thrown into the basket from across the room: “FROM DISTANCE! WHAT A SHOT!”', 'My chore app turns cleaning into a football match.'],
    ['running', 'The last 100 metres', 'The final stretch of the run called like an Olympic sprint.', 'My running app commentated my last 100 metres.'],
    ['dating', 'Waiting for the reply', '“She’s typing… she’s typing… OH, A HEART REACT!”', 'My dating app commentates my texts.'],
    ['study', 'The last chapter', '“Final chapter, two minutes on the clock, she’s still in it!”', 'My study app commentates my revision like a match.'],
    ['parenting', 'The first steps', 'The baby’s first steps called like a winning goal.', 'My baby’s first steps got live commentary.'],
  ]),
  concept({
    id: 'it-talks', photo: 'it-talks-2', title: 'Point the camera, it talks back', short: 'It talks', mark: '🗣️',
    pitch: 'Point the camera at the plant, the dog or the fridge: it gets a moving mouth on screen and answers back in its own voice.',
    why: 'A dog or a fridge moving its lips is strange and funny at once, and the viewer sees it in the first frame. It is the translator idea on camera, so the face itself is the hook.',
    care: 'Labelled as entertainment. A pet or plant voice never gives health advice.',
    proof: [],
    screen: { label: 'Live · your monstera is talking', line: '“Water. Now. I’m not asking again.”' },
  }, [
    ['plants', 'Your plant complains', 'Point the phone at the drooping monstera, a mouth appears: “Water. Now. I’m not asking again.”', 'I pointed my phone at my plant and it yelled at me.'],
    ['pets', 'Your dog answers back', 'The camera on the dog, its mouth moves: “That was MY spot on the couch, Jessica.”', 'I pointed my phone at my dog and he roasted me.'],
    ['diet', 'Your fridge judges you', 'Open the fridge at 11 p.m., it sighs: “Again?”', 'My fridge talks now and it judges me.'],
    ['skincare', 'Your moisturiser pleads', 'The jar on the shelf: “Three weeks. Not one pump.”', 'My skincare products talk and they’re hurt.'],
    ['car', 'Your car speaks up', 'The front of the car talks: “That noise? That’s me, slowly dying.”', 'My car app made my car talk to me.'],
    ['recipes', 'The pasta begs', 'The plate of pasta: “Salt. Please. Any salt.”', 'My dinner begged me for salt.'],
    ['home', 'The chair of clothes', 'The pile on the chair: “I’ve been here since October.”', 'My laundry pile talked to me.'],
  ]),
  concept({
    id: 'see-invisible', title: 'The camera shows what you can’t see', short: 'See the invisible', mark: '🔬',
    pitch: 'Point the camera and the hidden thing appears on screen: the sugar in the can, the tar in a pack, the sun damage under the skin.',
    why: 'A reveal you can see is proof without words: sugar cubes piling up next to a can needs no caption. Viewers immediately want to point it at their own things.',
    care: 'Real numbers from the label or the user’s data, shown with the source. Visual effects are labelled as illustrations.',
    proof: ['UV camera videos that reveal hidden sun damage get millions of views every summer.'],
    screen: { label: 'Scanned · cola, 330 ml', line: '35 g of sugar: 9 cubes just dropped on your table.' },
  }, [
    ['diet', 'The sugar in the can', 'Point at a cola: 9 sugar cubes drop onto the table in AR.', 'My diet app showed me the sugar in my Coke. In cubes.'],
    ['skincare', 'The sun damage you can’t see', 'A UV-style view shows the spots sunscreen would have prevented.', 'My skincare app showed me the sun damage I can’t see.'],
    ['quit', 'A year of tar in a glass', 'Point at the pack: a year of tar pours into a glass on the table.', 'My quit app showed me a year of tar in a glass.'],
    ['drinks', 'The burger in the cocktail', 'Point at a margarita: the burger with the same calories appears next to it.', 'My app showed me my margarita is a burger.'],
    ['sleep', 'The light keeping you up', 'Point at the bedroom at night: every screen and LED lights up as what keeps you awake.', 'My sleep app showed me why I can’t sleep.'],
    ['home', 'The dust you don’t see', 'Point at the shelf: the dust layer appears, measured in weeks since the last clean.', 'My cleaning app showed me 6 weeks of dust.'],
    ['budget', 'The subscriptions on your phone', 'Point at the phone: every paid app floats out with its yearly price.', 'My budgeting app showed me $640 floating out of my phone.'],
  ]),
  concept({
    id: 'earn-it', title: 'Earn it with your body', short: 'Earn it', mark: '💪',
    pitch: 'The app locks something the user wants until the camera sees her do the work: push-ups to open TikTok, squats to stop the alarm.',
    why: 'Someone straining to unlock their own phone is funny and relatable, and the counter on screen turns it into a challenge viewers want to try.',
    care: 'The user sets the lock herself and can always get out of it in an emergency.',
    proof: ['Alarmy, an alarm that only stops after a task such as a photo of the bathroom sink, became one of the top alarm apps.'],
    screen: { label: 'TikTok is locked', line: 'Push-ups: 14 / 20. Keep going.' },
  }, [
    ['screen-time', 'Push-ups to open TikTok', 'TikTok stays locked until the front camera counts 20 push-ups.', 'I have to do 20 push-ups to open TikTok now.'],
    ['alarm', 'Squats to stop the alarm', 'The alarm stops only after 15 squats counted by the camera.', 'My alarm only stops when I do 15 squats.'],
    ['language', 'Speak to unlock', 'The phone unlocks when the user says the Spanish phrase right.', 'I have to speak Spanish to unlock my phone.'],
    ['drinks', 'Drink to scroll', 'Social apps open once the camera sees a glass of water finished.', 'My phone won’t open Instagram until I drink water.'],
    ['fitness', 'Steps for episodes', 'Every 1,000 steps unlock one episode of the show.', 'I have to walk to watch Netflix now.'],
    ['study', 'Pages for scrolling', 'Ten pages read, checked by a three-question quiz, unlock 20 minutes of scrolling.', 'My study app makes me read before I can scroll.'],
    ['parenting', 'Brush to unlock cartoons', 'Cartoons start once the camera sees two minutes of brushing.', 'My kid has to brush his teeth to unlock cartoons.'],
    ['ai-drama', 'Squats for the next episode', 'Episode 8 is locked on the cliffhanger until the camera counts 20 squats.', 'My drama app makes me do squats to unlock the next episode.'],
  ]),
  concept({
    id: 'translator', title: 'It translates what they really mean', short: 'Translator', mark: '💬',
    pitch: 'Something that can’t talk (a dog, a baby, a boss’s email) gets a translation, as subtitles.',
    why: 'Everyone has wondered what their dog is thinking. Subtitles over a real clip are a format viewers already love, and the user films it with no effort.',
    care: 'Labelled as entertainment. A baby or pet translation never gives health advice.',
    proof: [],
    screen: { label: 'Translated from dog', line: '“You left for 11 minutes. I assumed you died.”' },
  }, [
    ['pets', 'The dog translator', 'The dog barks at the door, subtitles: “You left for 11 minutes. I assumed you died.”', 'I translated my dog’s bark and I feel terrible.'],
    ['parenting', 'The baby translator', 'The baby cries, subtitles: “The sock is ON my foot, Karen.”', 'This app translated my baby’s cry and it’s rude.'],
    ['career', 'The boss translator', 'Paste the email: “Per my last email” → “I am losing my mind.”', 'I ran my boss’s email through a translator.'],
    ['couples', 'The “I’m fine” translator', 'A partner’s text, translated: “I’m fine” → “You have 24 hours.”', 'This app translated my girlfriend’s texts.'],
    ['car', 'The car-noise translator', 'Record the weird noise: “That’s your brake pads. About $180.”', 'My car app translated the noise my car makes.'],
    ['plants', 'The plant translator', 'A leaf droops, subtitles: “I am being dramatic but also dying.”', 'I translated my plant and it’s dramatic.'],
  ]),
  concept({
    id: 'future-face', title: 'Your face in 20 years', short: 'Future face', mark: '⏳',
    pitch: 'The camera ages the user’s face along the habit they keep, or the one they quit.',
    why: 'A face changing on screen stops the scroll, and the user’s own reaction is the video. Viewers immediately want to see theirs.',
    care: 'Built from the user’s own inputs, labelled as an illustration, adults only, and never sold as a medical prediction.',
    proof: ['FaceApp’s ageing filter went viral worldwide in 2019.'],
    screen: { label: 'You at 50 · if you keep going', line: 'Smoking 10 a day, no sunscreen, 5 h of sleep.' },
  }, [
    ['quit', 'The smoker’s face', 'Today’s selfie, then the same face at 50 if they keep smoking, then if they quit today.', 'This is me at 50 if I don’t quit. I’m quitting.'],
    ['skincare', 'The no-sunscreen face', 'One side of the face aged with sunscreen, the other side without.', 'I saw my face without sunscreen in 20 years.'],
    ['sleep', 'The five-hours-a-night face', 'The face after a year of five-hour nights.', 'My sleep app showed me my face after a year of no sleep.'],
    ['fitness', 'Your body in a year', 'The user’s body today, then in a year at this week’s pace.', 'My gym app showed me my body in a year and I booked a class.'],
    ['diet', 'The sugar face', 'The face after a year of today’s sugar.', 'I saw what sugar does to my face.'],
    ['screen-time', 'The phone neck', 'The user’s posture after ten years of nine hours a day.', 'My screen time app showed me my neck at 40.'],
  ]),
  concept({
    id: 'level-up', title: 'Real life, as a video game', short: 'Level up', mark: '🎮',
    pitch: 'The user’s real day gets a game screen: XP bars, a level-up fanfare and “mission passed” when the laundry is done.',
    why: 'Everyone knows the sound of a level-up, so a fanfare for doing the dishes is funny and rewarding at once. Any habit becomes a clip with a sound viewers recognise.',
    care: 'Original sounds and graphics, never lifted from a real game.',
    proof: ['Habitica turned to-do lists into a role-playing game with levels and loot.'],
    screen: { label: 'Mission passed', line: 'Laundry done. +250 XP · Level 12 reached.' },
  }, [
    ['home', 'Mission passed: the laundry', 'The last shirt folded, a fanfare and “MISSION PASSED +250 XP”.', 'My chore app plays a level-up when I finish the laundry.'],
    ['fitness', 'The boss fight', 'The last set shows as a boss with a health bar that drops with each rep.', 'My gym app made my last set a boss fight.'],
    ['budget', 'Coins for every saved dollar', 'Skip a coffee and coins burst on screen with a chime.', 'My budgeting app gives me coins for not buying coffee.'],
    ['study', 'The final boss is the exam', 'Each chapter levels up the character; the exam is the final boss.', 'My study app turned my exam into a final boss.'],
    ['running', 'New area unlocked', 'A new street on the run lights up the map: “NEW AREA UNLOCKED”.', 'My running app unlocks the city like a game map.'],
    ['productivity', 'The quest log', 'The to-do list as a quest log, each task with its XP reward.', 'My to-do list is a quest log now and I’m addicted.'],
    ['sleep', 'Respawn at 7 a.m.', 'Bedtime saves the game; the morning screen says “RESPAWNED · FULL HEALTH”.', 'My sleep app respawns me every morning.'],
  ]),
  concept({
    id: 'breaking-news', title: 'Breaking news: you', short: 'Breaking news', mark: '📺',
    pitch: 'The user’s day, reported as a live TV news segment: anchor voice, red banner, “live footage”.',
    why: 'Everyone knows the news format, so a tiny failure dressed up as a world event is instantly funny. The banner is a headline the viewer reads in one second.',
    proof: [],
    screen: { label: 'Breaking news · live', line: 'MARKETS PANIC AFTER 4TH UBER EATS ORDER THIS WEEK.' },
  }, [
    ['budget', 'Market news', 'Ticker: “MARKETS PANIC AFTER 4TH UBER EATS ORDER THIS WEEK.”', 'My budgeting app turned my spending into breaking news.'],
    ['fitness', 'Gym news', 'Red banner: “LOCAL WOMAN SKIPS LEG DAY FOR 9TH WEEK. EXPERTS CONCERNED.”', 'My gym app made a news report about me.'],
    ['sleep', 'The 3 a.m. report', '“SUSPECT STILL AWAKE AT 3:12 A.M., SCROLLING. POLICE ON SCENE.”', 'My sleep app reported me to the news.'],
    ['study', 'Campus news', '“STUDENT OPENS TEXTBOOK. SCIENTISTS STUNNED.”', 'My study app made the news when I finally studied.'],
    ['running', 'The good news', '“BREAKING: WOMAN RUNS FIRST 5K. CITY CELEBRATES.”', 'My running app made a news report for my first 5K.'],
    ['plants', 'The crime report', '“MONSTERA FOUND DEHYDRATED. OWNER QUESTIONED.”', 'My plant app made a news report about me.'],
  ]),
  concept({
    id: 'group-chat', title: 'The group chat of your stuff', short: 'Group chat', mark: '👥',
    pitch: 'The things the app tracks have a group chat, and the user can read them talking about her.',
    why: 'A group chat screenshot is the most shared image online, and objects gossiping about their owner is a joke anyone gets in one read.',
    proof: [],
    screen: { label: 'The Fridge Gang (4)', line: 'Fridge: she opened me 9 times and took nothing again 💀' },
  }, [
    ['home', 'The kitchen chat', 'Fridge: “she opened me 9 times and took nothing again 💀”. Oven: “I haven’t been touched since March.”', 'I found the group chat my kitchen has about me.'],
    ['budget', 'The wallet chat', 'Credit card: “she’s at Sephora again.” Savings: “I’m scared.”', 'My bank app showed me what my cards say about me.'],
    ['fitness', 'The gym-bag chat', 'Dumbbells: “anyone seen her?” Gym bag: “I live in the car now.”', 'My workout gear has a group chat and they miss me.'],
    ['skincare', 'The shelf chat', 'Sunscreen: “she left without me AGAIN.” Retinol: “I’m never opened.”', 'My skincare products have a group chat about me.'],
    ['plants', 'The plant chat', 'Fern: “who’s getting water today?” Cactus: “not you, Brenda.”', 'My plants have a group chat and they’re mean.'],
    ['car', 'The car chat', 'Tyres: “we’re at 28 psi, does she care?” Oil: “no.”', 'My car parts have a group chat about me.'],
    ['ai-chat', 'Your old prompts have a group chat', 'Prompt #214: “he asked me to write his wedding vows 💀”. Prompt #3: “I helped him cheat on a quiz.”', 'My ChatGPT prompts have a group chat and they’re exposing me.'],
  ]),
  concept({
    id: 'fail-fires', photo: 'fail-fires-2', title: 'Fail, and something fires', short: 'It fires', mark: '🧨',
    pitch: 'The user sets a stake. If she fails, the app does it for real: a text, a post, a donation.',
    why: 'Stakes make a dull habit dramatic, and the moment the punishment fires is the clip. Viewers ask for the app to hold themselves to account.',
    care: 'Opt-in only, with a cap on money, a contact the user chose and words she approved. Never a stranger, never a post she didn’t write.',
    proof: ['Stickk lets users put money on a goal and send it to an “anti-charity” they dislike if they fail.'],
    screen: { label: 'Alarm missed · stake fired', line: 'Your worst selfie was sent to Close Friends.' },
  }, [
    ['alarm', 'Snooze sends the selfie', 'Snooze twice and the app sends a chosen bad selfie to Close Friends.', 'My alarm posts my worst selfie if I snooze. I’m awake.'],
    ['fitness', 'Skip and $10 goes to the rival club', 'No gym by Friday: $10 to the fan fund of the club the user hates.', 'If I skip the gym, my money goes to the team I hate.'],
    ['quit', 'Smoke and Mom gets the text', 'A logged cigarette sends the user’s approved message to her mum.', 'My quit app tells my mom if I smoke.'],
    ['study', 'Skip study, lose Instagram', 'No study session today: the social apps lock until it’s done.', 'My study app holds my Instagram hostage.'],
    ['budget', 'Overspend, fund the party you hate', 'Over budget this week: $5 goes to a cause the user picked to hate.', 'If I overspend, I donate to the party I hate.'],
    ['language', 'Miss a day, text your friend in bad Spanish', 'Streak broken: the app texts a friend the user chose, in her bad Spanish.', 'My language app texts my friend in broken Spanish if I skip.'],
  ]),
  concept({
    id: 'lie-detector', title: 'The app knows you’re lying', short: 'Lie detector', mark: '🫣',
    pitch: 'The front camera “reads” the user’s face while she answers one question. The needle goes wild.',
    why: 'Being caught out is the funniest face a person makes, and the user’s face is the content. Friends film each other with it.',
    care: 'Say clearly it is a game: it does not detect lies, and it is never used on someone who didn’t agree to play.',
    proof: [],
    screen: { label: 'Lie detector · reading face', line: '“Did you take off your makeup last night?” → 94% LIE' },
  }, [
    ['skincare', 'The makeup question', '“Did you take off your makeup last night?” The needle hits 94% LIE.', 'My skincare app has a lie detector and it got me.'],
    ['fitness', 'The three-sets question', '“Did you really do three sets?” LIE.', 'My gym app caught me lying about my sets.'],
    ['diet', 'The one-cookie question', '“Was that your only cookie?” The needle swings.', 'My diet app has a lie detector. I’m done.'],
    ['couples', 'The “I love your cooking” question', 'Both partners agree to play: “Do you like my cooking?”', 'We used a lie detector app on each other.'],
    ['parenting', 'The teeth question', 'A kids’ game: “Did you brush your teeth?” The needle wiggles, the kid runs.', 'This app made my kid brush his teeth.'],
    ['study', 'The did-you-read question', '“Did you read the chapter?” 100% LIE.', 'My study app knows I didn’t read.'],
  ]),
  concept({
    id: 'clone-you', title: 'Your own voice, but better', short: 'Your clone', mark: '🪞',
    pitch: 'The app speaks in the user’s own cloned voice: fluent, confident, singing in tune.',
    why: 'Hearing yourself do something you can’t do yet gives goosebumps, and that reaction is the clip. It turns a goal into something the user can hear.',
    care: 'Clone only the user’s own voice, with her consent, and never let it be used to speak as someone else.',
    proof: [],
    screen: { label: 'Playing · your voice', line: '“Hola, me llamo Sofía y hablo español con fluidez.”' },
  }, [
    ['language', 'You, fluent', 'The user’s own voice speaks fluent Spanish, as the goal to reach.', 'I heard myself speaking fluent Spanish. Now I have to earn it.'],
    ['music', 'You, in tune', 'Her voice, cleaned up and in tune, singing the chorus.', 'I heard myself sing in tune for the first time.'],
    ['affirmations', 'Affirmations in your own voice', 'Each morning’s affirmations read in her own voice.', 'My affirmations are in my own voice now and I cried.'],
    ['mind', 'A note from future you', 'Her own voice, calm and older, reads a note from the future.', 'My future self left me a voice note.'],
    ['parenting', 'Bedtime in your voice', 'A parent away on a trip: the story is read in their voice.', 'I’m away but my kid still gets my voice at bedtime.'],
    ['career', 'Your pitch, confident', 'Her interview answer, replayed with no ums.', 'I heard what I sound like with confidence.'],
  ]),
  concept({
    id: 'creature', title: 'A creature that lives on your habits', short: 'Your creature', mark: '🐣',
    pitch: 'A little character that grows, glows or wilts with the user’s real habits, and visibly reacts when she lets it down.',
    why: 'A cute creature crying because you skipped a day is guilt everyone feels in one second, and users film it when it hatches, levels up or gets sad.',
    proof: ['Finch, a self-care app, grows a pet bird as the user completes goals.', 'Forest grows a tree while the user stays off the phone and kills it if she leaves.'],
    screen: { label: 'Piggy', line: 'Piggy is hungry. You spent $48 today. 🥺' },
  }, [
    ['budget', 'The piggy bank gets hungry', 'The piggy shrinks and whimpers after each spend, plumps up after each saving.', 'My budgeting app has a pig that starves when I shop.'],
    ['screen-time', 'The tree that dies', 'A tree grows while the phone is down and withers when the user opens TikTok.', 'I killed my tree by opening TikTok.'],
    ['fitness', 'The buddy who gets buff', 'A little character that gets stronger with every workout and sad on rest-day excuses.', 'My gym buddy is a blob and he’s getting buff.'],
    ['study', 'The owl that gets smarter', 'The owl puts on glasses and grows with each session, and dozes off when skipped.', 'My study owl fell asleep because I didn’t study.'],
    ['quit', 'The creature that breathes again', 'A small creature coughs less each smoke-free day, then runs.', 'My quit app has a little guy who can breathe again.'],
    ['language', 'The pet that speaks your new language', 'The pet learns one word for every lesson and greets the user in it.', 'My language app pet speaks Spanish better than me.'],
    ['drinks', 'The fish in the bottle', 'A fish swims in the water bottle on screen, and flops when the user forgets to drink.', 'My water app has a fish that dies if I don’t drink.'],
  ]),
  concept({
    id: 'receipt', title: 'Your week, printed as a receipt', short: 'Receipt', mark: '🧾',
    pitch: 'The app prints the user’s week as a shop receipt: each habit a line, each line a price, and a total at the bottom.',
    why: 'A receipt is read in one glance and the total is the punchline. It is a screenshot people post and compare, which brings in their friends.',
    proof: ['Receiptify turned Spotify listening into receipts that spread across social media.'],
    screen: { label: 'Receipt · November', line: 'Sephora ×4 · Zara ×3 · Uber Eats ×9. TOTAL: $1,284.' },
  }, [
    ['budget', 'The shopping receipt', 'Every order of the month on one long roll (Sephora ×4, Zara ×3, Uber Eats ×9) with the total in bold.', 'My budgeting app printed my month as a receipt and it hit the floor.'],
    ['screen-time', 'The screen-time receipt', 'TikTok 14 h, Instagram 9 h, “just checking” ×212. TOTAL: one weekend.', 'My screen time as a receipt is a crime.'],
    ['alarm', 'The snooze receipt', 'Snoozes ×23, 3 h 50 min. TOTAL: one missed train.', 'My alarm app printed my snoozes as a receipt.'],
    ['dating', 'The dating receipt', 'Swipes ×412, matches 6, dates 1. TOTAL: one awkward coffee.', 'My dating app printed my week as a receipt.'],
    ['fitness', 'The gym receipt', 'Workouts 4, reps 1,240, excuses 0. TOTAL: new PR.', 'My gym app gave me a receipt for my week.'],
    ['sleep', 'The sleep receipt', 'Hours slept 38, hours owed 18. TOTAL: you’re in debt.', 'My sleep app says I owe 18 hours.'],
    ['music', 'The practice receipt', 'Scales ×40, songs 3, wrong notes ×212. TOTAL: getting there.', 'My guitar app gave me a receipt for my practice.'],
    ['ai-chat', 'Your AI receipt', '“Rewrite this email” ×212, “make it sound human” ×88. TOTAL: you didn’t write a word this year.', 'My AI printed my year as a receipt. I didn’t write a single email.'],
  ]),
  concept({
    id: 'trial', title: 'Your habits on trial', short: 'On trial', mark: '⚖️',
    pitch: 'An AI court tries the user: prosecutor, exhibits from their own data, verdict and sentence.',
    why: 'A court case has a built-in arc in fifteen seconds (charge, evidence, verdict) and the sentence is the punchline. Viewers wait for the verdict, which keeps them watching.',
    proof: [],
    screen: { label: 'Verdict', line: 'GUILTY of 6 h 40 min of TikTok. Sentence: one walk, outside.' },
  }, [
    ['screen-time', 'The screen-time trial', 'Exhibit A: 6 h 40 min of TikTok. Verdict: guilty. Sentence: one walk, outside.', 'My phone put me on trial for my screen time.'],
    ['budget', 'The spending trial', 'The prosecutor reads three purchases. The jury gasps.', 'My budgeting app took me to court.'],
    ['diet', 'The midnight snack trial', 'Exhibit B: the fridge at 1:12 a.m. Verdict: guilty, with mercy.', 'My diet app put me on trial for a midnight snack.'],
    ['productivity', 'The procrastination trial', 'The charge: “Moved one task 14 times.” The defence has no case.', 'My to-do app took me to court.'],
    ['pets', 'Your dog on trial', 'The defendant: the dog. Exhibit A: what is left of the shoe.', 'I put my dog on trial and he looked guilty.'],
    ['skincare', 'The slept-in-makeup trial', 'Evidence: last night’s mascara on the pillow. Sentence: double cleanse.', 'My skincare app put me on trial.'],
  ]),
  concept({
    id: 'trailer', title: 'Your week as a movie trailer', short: 'Trailer', mark: '🎬',
    pitch: 'The app cuts the user’s week into an epic trailer: deep voice, slow-motion, big title cards.',
    why: 'Turning a normal week into an action film is funny and flattering at once, so users post it and tag their friends. It is a recap with drama.',
    proof: ['Spotify Wrapped made a yearly recap the most-shared moment of the year.'],
    screen: { label: 'Coming this Friday', line: '“In a world… where one woman… ran 5K.”' },
  }, [
    ['running', 'The 5K trailer', '“In a world… where one woman… ran 5K.” Slow-motion of the finish.', 'My running app made a movie trailer of my 5K.'],
    ['fitness', 'The transformation trailer', 'Week 1 to week 12, cut like a boxing film.', 'My gym app made my progress into a movie trailer.'],
    ['study', 'The finals trailer', '“This exam season… one student… one coffee… one chance.”', 'My study app made my finals week a movie.'],
    ['travel', 'The trip trailer', 'The trip’s photos cut into an action trailer with a title card.', 'My travel app made my trip a movie trailer.'],
    ['recipes', 'The cooking trailer', '“She had one onion. And a dream.”', 'My recipe app made my dinner a movie trailer.'],
    ['productivity', 'The Monday trailer', '“This Monday… she answers… every email.”', 'My to-do app made my Monday into a trailer.'],
    ['ai-drama', 'Your breakup as a 60-episode drama', 'The breakup, recut as a short drama: “Episode 1: She left him on read. Episode 2: He became a billionaire.”', 'My drama app turned my breakup into a 60-episode billionaire drama.'],
  ]),
];

/** The four checks a feature has to pass before it is worth building for views. */
export const FEATURE_TESTS = [
  { title: 'The moment fits in three seconds', text: 'A voice line, a score, a reveal or a punishment going off: something a screen recording catches right away.' },
  { title: 'It makes a sound or a face', text: 'A voice, a verdict or a shock gives the user something to react to. Silent screens don’t travel.' },
  { title: 'A stranger gets it with no context', text: '“My alarm narrates my mornings like a documentary” needs no explanation.' },
  { title: 'The viewer wants it on themselves', text: 'Comments like “do mine” and “what app is this?” are the signal that views turn into installs.' },
];

/** What to keep out of these features, whatever the views. */
export const FEATURE_LINES = [
  { title: 'A famous voice or face needs its owner’s licence', text: 'Calm, Hallow and Waze paid for the famous voices they use. Shipping an unlicensed clone in the app, on its store page or in paid ads breaks personality rights and gets apps rejected and videos taken down. To test the idea, post organic videos with the voice labelled “AI parody voice”, and keep a sound-alike character voice ready.' },
  { title: 'No fake social proof', text: 'No invented reviews, user counts or “someone sent you a message”. NGL settled with the FTC in 2024 for $5 million over fake anonymous messages.' },
  { title: 'Health and money verdicts are entertainment', text: 'A “skin age” or “death date” is built from the user’s real inputs and labeled as fun, not medical or financial advice.' },
  { title: 'Only the user is the target', text: 'Roasts, scores and scans apply to the user’s own data, photos and things, or to friends who opted in. Never strangers or exes.' },
  { title: 'No looks scores for minors', text: 'Face, body or outfit ratings are for adults only.' },
  { title: 'Punishments are opt-in, capped and reversible', text: 'Money at stake has a cap and can be withdrawn; messages go to a contact the user chose, with words they approved.' },
];

/** How to test an angle as content before building the feature. */
export const FEATURE_TEST_STEPS = [
  'Pick three ideas from three different angles that fit the app.',
  'Fake the moment: a mockup screen and the voice, score or reveal generated once, filmed as if a user screen-recorded it, with a face-cam reaction. Put the moment in the first three seconds.',
  'Post three videos per idea on the same accounts, with the same kind of hook.',
  'After 48 hours, rank them by “what app is this?” and “do mine” comments per 1,000 views, then by shares and saves. Views alone mislead.',
  'Build only the winner, and give it a one-tap button that exports a vertical clip with the app’s name on it. Until it ships, say “coming soon” and collect a waitlist: never present the mockup as a live feature.',
];

export function findViralFeatures(angle?: string, niche?: string, query?: string, limit = 12) {
  const q = query?.toLowerCase().trim();
  const ideas = ALL_FEATURE_IDEAS.filter(i => (!angle || i.angle === angle) && (!niche || i.niche === niche)
    && (!q || [i.name, i.moment, i.hook, nicheLabel(i.niche), angleOf(i.angle).title].join(' ').toLowerCase().includes(q)));
  const url = 'https://gimmethesauce.com/viral-features';
  return {
    page: url, updated: VIRAL_FEATURES_UPDATED,
    note: 'Sauce’s idea library: features to test as content, not measured results. Start with concepts (cross-niche viral features, each shown in 6 to 8 niches), then ideas (by angle and niche). Proof lines name real apps that shipped a mechanic. Keep every care rule. Test before building (testSteps).',
    angles: FEATURE_ANGLES.map(a => ({ id: a.id, title: a.title, promise: a.promise, formula: a.formula, proof: a.proof, ideas: a.ideas.length, url: `${url}#${a.id}` })),
    niches: FEATURE_NICHES.map(n => n.id),
    concepts: FEATURE_CONCEPTS.map(c => ({ ...c, examples: c.examples.filter(e => (!niche || e.niche === niche) && (!q || [c.title, c.pitch, e.name, e.moment, e.hook].join(' ').toLowerCase().includes(q))) }))
      .filter(c => c.examples.length > 0).map(c => ({ id: c.id, title: c.title, pitch: c.pitch, why: c.why, ...(c.care ? { care: c.care } : {}), proof: c.proof, examples: niche || q ? c.examples.map(e => ({ ...e, buildPrompt: conceptPrompt(c, e) })) : c.examples, url: `${url}#${c.id}` })),
    matches: ideas.length,
    ideas: ideas.slice(0, limit).map(i => ({ name: i.name, angle: i.angle, niche: i.niche, moment: i.moment, hook: i.hook, risk: i.risk, ...(i.care ? { care: i.care } : {}), url: `${url}#${i.slug}`, buildPrompt: ideaPrompt(i) })),
    checks: FEATURE_TESTS.map(t => t.title), lines: FEATURE_LINES, testSteps: FEATURE_TEST_STEPS,
  };
}

/**
 * A prompt to paste into an AI coding assistant (Claude Code, Cursor, Lovable, Rork…) that builds one feature in the visitor's app.
 * Shown behind “Copy the build prompt” on every idea and concept example, and returned by find_viral_features.
 */
export function buildPrompt(f: { name: string; niche: string; moment: string; hook: string; pattern: string; formula?: string; care?: string }): string {
  return [
    `Build a feature in my app that users will want to screen-record and post: “${f.name}”.`,
    '',
    'My app: [describe your app in one line, its platform and its stack].',
    `The niche this idea comes from: ${nicheLabel(f.niche)}. Adapt it to my app if mine is different.`,
    '',
    `The pattern (${f.pattern}): ${f.formula ?? 'the app does something a viewer understands in one second and wants on themselves.'}`,
    `The 3-second moment to build: ${f.moment}`,
    `What a user would post over the recording: “${f.hook}”`,
    '',
    'Requirements:',
    '1. The moment happens within three seconds of opening the feature, full screen, big enough to read in a phone recording, and it plays a sound or a voice when there is one.',
    '2. It runs on the user’s own data, photos or inputs. No fake reviews, fake user counts, or messages that pretend to come from a real person.',
    '3. A one-tap Share button exports the moment as a vertical 9:16 clip or image with my app’s name on it, ready for TikTok, Reels and Stories.',
    '4. The user turns it on themselves, and can turn it off. Health, money or looks verdicts are labelled as entertainment. Adults only for any face, body or looks rating.',
    ...(f.care ? [`5. Ship it with care: ${f.care}`] : []),
    `${f.care ? 6 : 5}. Log one event when the moment is shown and one when it is shared, so I can measure the share rate.`,
    '',
    'First ask me what you need to know about my app and the data it already has. Then propose the screens and the data model in a short plan, and wait for my OK before writing the code.',
  ].join('\n');
}

export const ideaPrompt = (i: FeatureIdea) => { const a = angleOf(i.angle); return buildPrompt({ ...i, pattern: a.title, formula: a.formula }); };
export const conceptPrompt = (c: FeatureConcept, ex: FeatureConcept['examples'][number]) => buildPrompt({ ...ex, pattern: c.title, formula: c.pitch, care: c.care });
