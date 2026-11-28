// "32 reasons your app gets no views": Jeremy Pitault's 32 lessons from 1,633 app videos
// (YouTube, 19 November 2026), turned into reasons and fixes. Every figure is his, as filed in
// content/research/marketing-knowledge.json under jeremy-pitault-1633-app-videos-*; change a
// number here only with the note it comes from. tests/no-views.test.ts checks them against the notes.

export const NO_VIEWS_SOURCE = {
  url: 'https://www.youtube.com/watch?v=45JR-FwfxcU',
  author: 'Jeremy Pitault',
  title: 'J’ai analysé 1 633 vidéos d’apps et j’ai appris ça (32 leçons)',
  published: '2026-11-19',
  checked: '2026-11-28',
  notePrefix: 'jeremy-pitault-1633-app-videos-',
};

export type ReasonImage = { src: string; width: number; height: number; alt: string; t: number };
/** `img` is the comparison as it is shown in the source video, at second `t`. */
export type Reason = { n: number; reason: string; fix: string; proof?: string; img?: ReasonImage };
export type ReasonPart = { id: string; note: string; t: number; title: string; lede: string; reasons: Reason[] };

export const REASON_PARTS: ReasonPart[] = [
  {
    id: 'ad', note: 'ad-like-videos-flop-2026-11-19', t: 127, title: 'It looks like an ad',
    lede: 'An ad buys its views. An organic video is only shown to more people if the first ones stay.',
    reasons: [
      { n: 1, reason: 'The video only describes your app.', fix: 'Make something worth watching even if the app did not exist, and bring the app in as the fix. Keep announcements for the caption, stories or email.', proof: '14 of 15 announcement, new-feature, partnership or presentation videos did worse than the account’s usual views. Yuka: 2 million views on an aspartame carousel, 8,282 on “arrives in 8 new countries”.', img: { src: '/research/jeremy-pitault-1633-app-videos/yuka-carousel-vs-announcement.webp', width: 720, height: 546, t: 226, alt: 'Two Yuka posts side by side: an aspartame carousel at 2,000,000 views and “Yuka launches in 8 new places” at 8,282 views' } },
      { n: 2, reason: 'You present the app facing the camera.', fix: 'Show the app doing its job instead of talking about it.', proof: 'Jotbot, same week: a faceless demo got 47.7 million views, the two founder presentations 2,655 and 1,578.', img: { src: '/research/jeremy-pitault-1633-app-videos/jotbot-demo-vs-founder-to-camera.webp', width: 960, height: 514, t: 308, alt: 'Three Jotbot videos side by side: a screen demo at 47,700,000 views and two videos of the founder talking to camera at 2,655 and 1,578 views' } },
      { n: 3, reason: 'You paid for polish instead of an idea.', fix: 'A simple recording of the product moment beats a produced spot.', proof: 'Sideme, a learn-to-code app: 15,700 views for a 3D ad, 9.8 million for a plain recording of an exercise 10 days later.', img: { src: '/research/jeremy-pitault-1633-app-videos/sideme-3d-ad-vs-screen-recording.webp', width: 720, height: 546, t: 372, alt: 'Two Sideme videos side by side: a 3D penguin ad at 15,700 views and a plain recording of a Python exercise at 9,800,000 views' } },
      { n: 4, reason: 'Your voiceover sounds like a TV commercial.', fix: 'Speak the way a small creator would on the platform.', proof: 'Three videos read in that tone did worse than usual on Skylight and Yuka.' },
      { n: 5, reason: 'You copied a video with views but no likes.', fix: 'Compare likes with views before you copy anything.', proof: '5 million views with 2,849 likes, against 5.2 million with 555,700 likes. Huge views and almost no likes mean it was disliked or the views were paid.' },
    ],
  },
  {
    id: 'hook', note: 'viewer-first-hooks-2026-11-19', t: 453, title: 'The opening is about you',
    lede: 'The videos that take off start with the person watching, not with the app.',
    reasons: [
      { n: 6, reason: 'Your first sentence is about you or your app.', fix: 'Open on a problem, a wish or a fear of the viewer.', proof: 'Turbo AI, same day, same caption: “if you skip this video, you’ll fail your exams” got 6.8 million views; the video that opened on the creator, 6,725. 15 of nearly 25 viral videos open on the viewer.', img: { src: '/research/jeremy-pitault-1633-app-videos/turbo-ai-hook-about-viewer-vs-creator.webp', width: 1170, height: 616, t: 498, alt: 'Two Turbo AI videos side by side: one opening on “if you skip this video you’re failing your finals” at 6,800,000 views, one opening on “English is so hard” at 6,725 views' } },
      { n: 7, reason: 'The hook is weak, or the first shot fights it.', fix: 'Match the mood of the first shot to the need you name.', proof: 'Soundscape, almost the same demo: “me when I sleep every night” in the dark, 333,800 views; “this guy is a genius” on a bright screen, 1,310.', img: { src: '/research/jeremy-pitault-1633-app-videos/soundscape-same-demo-two-hooks.webp', width: 1160, height: 572, t: 544, alt: 'Two Soundscape videos side by side: “me when sleeping every night” in a dark room at 333,800 views and “bro is a genius” over a bright laptop screen at 1,310 views' } },
      { n: 8, reason: 'One word in the hook is off.', fix: 'Write several versions and choose the word your viewer would use.', proof: '“The Lazy Way to Lose Weight”: 5.2 million. The same video as “The Easiest Way to Lose Weight”: 11,800. He adds that luck plays a part.', img: { src: '/research/jeremy-pitault-1633-app-videos/kitty-weight-lazy-vs-easiest.webp', width: 1120, height: 544, t: 606, alt: 'Two title cards of the same cat video: “The lazy way to lose weight” at 5,200,000 views and “The easiest way to lose” at 11,800 views' } },
      { n: 9, reason: 'Nothing tells the viewer they missed out.', fix: 'Try the line “why am I only discovering this now”, then show what they missed.', proof: 'It appears in more than fifty of the 1,633 videos. “Three years of studies and I’m only discovering this now”: 66 million views on Instagram.' },
      { n: 10, reason: 'You list features instead of passing on a tip.', fix: 'Show the app as something a person showed you.', proof: 'StudyFetch, same creator, same day: “my sister just showed me what she uses to study” got 11.9 million views; the feature list, 5,316.' },
    ],
  },
  {
    id: 'place', note: 'when-to-show-the-app-2026-11-19', t: 708, title: 'The app is in the wrong place',
    lede: 'Show the app at the moment the viewer is waiting for a fix.',
    reasons: [
      { n: 11, reason: 'Your app has a wow moment and you bury it.', fix: 'If the app does something people want to watch, open on it.', proof: '10 of 25 viral videos skip the problem and open on the app in action: a coding exercise at 9.8 million views, push-ups that beat a monster at 4.2 million.' },
      { n: 12, reason: 'You push the app’s name.', fix: 'Leave the name out and answer the people who ask.', proof: 'In more than 4,500 comments under the 16 most viral videos, about 15% ask what the app is when its name is not in the video.' },
      { n: 13, reason: 'You ask for the download before the story is told.', fix: 'Put the call to action at the end.', proof: 'Moshi’s 13.3 million-view video ends on “download the app, link in profile”.' },
      { n: 14, reason: 'The app never appears, so the views are worth nothing.', fix: 'A video has to show the app to bring downloads.', proof: 'A Pilates app got 9.4 and 11.8 million views without showing the app. In the 203 comments read, nobody asks for it.' },
    ],
  },
  {
    id: 'film', note: 'how-to-film-the-app-2026-11-19', t: 835, title: 'The way it is filmed',
    lede: 'What the 24 most viral videos of the set have in common (6.5 to 66 million views each).',
    reasons: [
      { n: 15, reason: 'You post a flat screen recording.', fix: 'Film the app on a real phone, on a desk or in a hand, with a finger tapping.', proof: '16 of the 24 are filmed that way. Only one is a plain screen recording.' },
      { n: 16, reason: 'You wait because you do not want to show your face.', fix: 'You do not need to.', proof: '14 of the 24 never show a face, including the most viewed of all: 66 million views for a laptop on someone’s knees in a lecture hall.' },
      { n: 17, reason: 'You film from too far.', fix: 'Close-up on the app by the second or third second.', proof: 'Quizard: a close-up of the phone recording a lecture, 29.5 million views; the same idea filmed across the hall, 2,700.', img: { src: '/research/jeremy-pitault-1633-app-videos/quizard-close-up-vs-far.webp', width: 720, height: 530, t: 918, alt: 'Two Quizard videos side by side: a close-up of a laptop and a phone recording a lecture at 29,500,000 views, and a wider shot at 2,702 views' } },
      { n: 18, reason: 'It is too long and the first frame has no text.', fix: 'Keep it short and write the first sentence large on frame one.', proof: 'Half of the 75 most viewed TikToks last under 18 seconds. 21 of the 24 carry a sentence on the first frame. Same news video: 1.7 million views with the title visible, 16,000 with it hidden.' },
    ],
  },
  {
    id: 'format', note: 'seven-formats-2026-11-19', t: 972, title: 'No format carries the app',
    lede: 'Seven formats that show an app without reading as an ad.',
    reasons: [
      { n: 19, reason: 'You explain what the app does.', fix: 'Show what goes in and what comes out.', proof: 'About 150 videos in the set do this. A lecture turned into a study sheet and a quiz: 4.7 million views.' },
      { n: 20, reason: 'You give the result away at once.', fix: 'Make the viewer guess before you show it.', proof: 'Two plates with the same calories, scanned by a phone, no voice, no face: 18 million and 16.5 million views.' },
      { n: 21, reason: 'You say the app is better.', fix: 'Run a comparison the app wins, on screen.', proof: 'A student studies three ways and gets three results: 17 million views.' },
      { n: 22, reason: 'Your app stands alone.', fix: 'Put it in a list of three with apps everyone knows, and say which one is yours.', proof: '“Top 3 best AIs for studies”: 1.6 million views.' },
      { n: 23, reason: 'You never tried a carousel.', fix: 'Photos or screenshots with text, and a hook on the first slide.', proof: '80 of the most viral posts in the set are carousels.' },
      { n: 24, reason: 'You have a mascot and keep it out of your content.', fix: 'Let the mascot carry the video.', proof: 'Finch: 63 million and 33 million views.' },
      { n: 25, reason: 'You ignore news your audience cares about.', fix: 'Report it accurately, then offer the app as a tool. Do not build fear the facts do not support.', proof: 'An ingredient-scanning app: 2.9 million views on a fast-food chain’s eggs, 1.7 million on lab-grown cocoa.' },
    ],
  },
  {
    id: 'luck', note: 'variance-repeat-formats-2026-11-19', t: 1187, title: 'You stopped too early',
    lede: 'The same video can do very different numbers. Part of it is luck, so one post proves nothing.',
    reasons: [
      { n: 26, reason: 'You reposted the same file.', fix: 'Remake it: same structure, similar hook and shots, new recording.', proof: 'One identical video reposted 3 days apart: 963,300 views, then 5,400.', img: { src: '/research/jeremy-pitault-1633-app-videos/quizard-same-video-reposted.webp', width: 720, height: 528, t: 22, alt: 'The same Quizard video posted twice, 3 days apart: 963,300 views the first time and 5,397 the second' } },
      { n: 27, reason: 'You expected one hit to carry the next video.', fix: 'Treat every post as a new draw.', proof: 'Two videos on one account: 28.5 million views and 2,268.' },
      { n: 28, reason: 'You post too rarely to beat luck.', fix: 'Post regularly so one unlucky video does not decide.', proof: 'An investing app’s near-identical videos: 428,000, 165,000 and 1,700 views.' },
      { n: 29, reason: 'You repeat the subject instead of the format.', fix: 'Keep the format that worked and change the subject each time.', proof: 'The ingredient-scanning app repeats one format on eggs, then chocolate, then fish.' },
      { n: 30, reason: 'You dropped a format after one or two posts.', fix: 'Post a format at least 10 times before you decide it does not work.' },
      { n: 31, reason: 'You changed the music when you remade a winner.', fix: 'Keep the same sound.', proof: 'Push Up Arena, same game, 3 days apart: 1.7 million views with the track, 8,000 without it.', img: { src: '/research/jeremy-pitault-1633-app-videos/push-up-arena-with-and-without-music.webp', width: 720, height: 548, t: 1414, alt: 'Two Push Up Arena videos side by side: with an anime track at 1,700,000 views and without the music at 7,959 views' } },
      { n: 32, reason: 'You “improved” a format you borrowed.', fix: 'Keep the shot lengths, angle and voice, and change only the niche and the app. Use your own footage and words.', proof: 'If you alter several things, you cannot tell which change broke it.' },
    ],
  },
];

/** Same account or same video, two results. Views as he reports them. */
export const VIEW_PAIRS: { label: string; why: string; hit: number; flop: number }[] = [
  { label: 'Jotbot', why: 'Faceless demo vs founder to camera', hit: 47_700_000, flop: 2_655 },
  { label: 'Quizard', why: 'Phone in close-up vs filmed from far', hit: 29_500_000, flop: 2_700 },
  { label: 'Turbo AI', why: 'Hook about the viewer vs about the creator', hit: 6_800_000, flop: 6_725 },
  { label: 'Weight-loss app', why: '“Lazy way” vs “easiest way”, same video', hit: 5_200_000, flop: 11_800 },
  { label: 'Yuka', why: 'Aspartame carousel vs country announcement', hit: 2_000_000, flop: 8_282 },
  { label: 'Push Up Arena', why: 'With the music vs without', hit: 1_700_000, flop: 8_000 },
  { label: 'One video', why: 'Reposted unchanged 3 days later', hit: 963_300, flop: 5_400 },
];

/** What the 24 most viral videos share. */
export const TOP_24: { count: number; label: string }[] = [
  { count: 21, label: 'A sentence written on the first frame' },
  { count: 16, label: 'App filmed on a real phone, finger tapping' },
  { count: 16, label: 'App in close-up by second two or three' },
  { count: 14, label: 'No face on screen' },
  { count: 1, label: 'Plain screen recording' },
];

export const views = (n: number) => n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 100_000 ? `${Math.round(n / 1000)}K` : n.toLocaleString('en-US');
