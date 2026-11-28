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
/** `imgs` are the comparisons as they are shown in the source video, each at second `t`. */
export type Reason = { n: number; reason: string; fix: string; proof?: string; imgs?: ReasonImage[] };
export type ReasonPart = { id: string; note: string; t: number; title: string; lede: string; reasons: Reason[] };

export const REASON_PARTS: ReasonPart[] = [
  {
    id: 'ad', note: 'ad-like-videos-flop-2026-11-19', t: 127, title: 'It looks like an ad',
    lede: 'An ad buys its views. An organic video is only shown to more people if the first ones stay.',
    reasons: [
      { n: 1, reason: 'The video only describes your app.', fix: 'Make something worth watching even if the app did not exist, and bring the app in as the fix. Keep announcements for the caption, stories or email.', proof: '14 of 15 announcement, new-feature, partnership or presentation videos did worse than the account’s usual views. Yuka: 2 million views on an aspartame carousel, 8,282 on “arrives in 8 new countries”.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/yuka-carousel-vs-announcement.webp', width: 720, height: 546, t: 226, alt: 'Two Yuka posts side by side: an aspartame carousel at 2,000,000 views and “Yuka launches in 8 new places” at 8,282 views' }, { src: '/research/jeremy-pitault-1633-app-videos/timo-founders-vs-user-story.webp', width: 707, height: 586, t: 243.25, alt: 'Two Tiimo videos side by side: “meet our founders” at 2,485 views and a user telling her story after an autism diagnosis at 808,000 views' }] },
      { n: 2, reason: 'You present the app facing the camera.', fix: 'Show the app doing its job instead of talking about it.', proof: 'Jotbot, same week: a faceless demo got 47.7 million views, the two founder presentations 2,655 and 1,578.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/jotbot-demo-vs-founder-to-camera.webp', width: 960, height: 514, t: 308, alt: 'Three Jotbot videos side by side: a screen demo at 47,700,000 views and two videos of the founder talking to camera at 2,655 and 1,578 views' }, { src: '/research/jeremy-pitault-1633-app-videos/facecam-flops-vs-brainrot.webp', width: 998, height: 559, t: 340, alt: 'Three videos of founders presenting their app to camera at 2,655, 1,578 and 2,268 views, next to the Brainrot face-cam video at 94,600,000 views' }] },
      { n: 3, reason: 'You paid for polish instead of an idea.', fix: 'A simple recording of the product moment beats a produced spot.', proof: 'Sideme, a learn-to-code app: 15,700 views for a 3D ad, 9.8 million for a plain recording of an exercise 10 days later.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/sideme-3d-ad-vs-screen-recording.webp', width: 720, height: 546, t: 372, alt: 'Two Sideme videos side by side: a 3D penguin ad at 15,700 views and a plain recording of a Python exercise at 9,800,000 views' }] },
      { n: 4, reason: 'Your voiceover sounds like a TV commercial.', fix: 'Speak the way a small creator would on the platform.', proof: 'Three videos read in that tone did worse than usual on Skylight and Yuka.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/skylight-yuka-tv-voiceover.webp', width: 918, height: 591, t: 417.6, alt: 'Three videos read in a TV-commercial voice, two from Skylight and one from Yuka, at 30,000, 39,100 and 4,976 views' }] },
      { n: 5, reason: 'You copied a video with views but no likes.', fix: 'Compare likes with views before you copy anything.', proof: '5 million views with 2,849 likes, against 5.2 million with 555,700 likes. Huge views and almost no likes mean it was disliked or the views were paid.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/views-without-likes.webp', width: 792, height: 543, t: 440, alt: 'A Skylight video with 5,000,000 views and 2,849 likes next to a cat video with 5,200,000 views and 555,700 likes' }] },
    ],
  },
  {
    id: 'hook', note: 'viewer-first-hooks-2026-11-19', t: 453, title: 'The opening is about you',
    lede: 'The videos that take off start with the person watching, not with the app.',
    reasons: [
      { n: 6, reason: 'Your first sentence is about you or your app.', fix: 'Open on a problem, a wish or a fear of the viewer.', proof: 'Turbo AI, same day, same caption: “if you skip this video, you’ll fail your exams” got 6.8 million views; the video that opened on the creator, 6,725. 15 of nearly 25 viral videos open on the viewer.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/turbo-ai-hook-about-viewer-vs-creator.webp', width: 1170, height: 616, t: 498, alt: 'Two Turbo AI videos side by side: one opening on “if you skip this video you’re failing your finals” at 6,800,000 views, one opening on “English is so hard” at 6,725 views' }, { src: '/research/jeremy-pitault-1633-app-videos/app-first-vs-viewer-first.webp', width: 902, height: 571, t: 463, alt: 'A Quizard video that starts with the app at 2,268 views next to a Turbo AI video that starts with the viewer at 6,800,000 views' }] },
      { n: 7, reason: 'The hook is weak, or the first shot fights it.', fix: 'Match the mood of the first shot to the need you name.', proof: 'Soundscape, almost the same demo: “me when I sleep every night” in the dark, 333,800 views; “this guy is a genius” on a bright screen, 1,310.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/soundscape-same-demo-two-hooks.webp', width: 1160, height: 572, t: 544, alt: 'Two Soundscape videos side by side: “me when sleeping every night” in a dark room at 333,800 views and “bro is a genius” over a bright laptop screen at 1,310 views' }] },
      { n: 8, reason: 'One word in the hook is off.', fix: 'Write several versions and choose the word your viewer would use.', proof: '“The Lazy Way to Lose Weight”: 5.2 million. The same video as “The Easiest Way to Lose Weight”: 11,800. He adds that luck plays a part.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/kitty-weight-lazy-vs-easiest.webp', width: 1120, height: 544, t: 606, alt: 'Two title cards of the same cat video: “The lazy way to lose weight” at 5,200,000 views and “The easiest way to lose” at 11,800 views' }] },
      { n: 9, reason: 'Nothing tells the viewer they missed out.', fix: 'Try the line “why am I only discovering this now”, then show what they missed.', proof: 'It appears in more than fifty of the 1,633 videos. “Three years of studies and I’m only discovering this now”: 66 million views on Instagram.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/only-discovering-this-now.webp', width: 837, height: 624, t: 639.3, alt: 'Two of the 50+ videos built on “why am I only discovering this now”: a study video at 66,000,000 views and a gym video at 15,300,000 views' }] },
      { n: 10, reason: 'You list features instead of passing on a tip.', fix: 'Show the app as something a person showed you.', proof: 'StudyFetch, same creator, same day: “my sister just showed me what she uses to study” got 11.9 million views; the feature list, 5,316.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/studyfetch-recommendation-vs-feature-list.webp', width: 1128, height: 600, t: 691.7, alt: 'Two StudyFetch videos by the same creator on the same day: “my sister just showed me what she uses to study” at 11,900,000 views and a feature list to camera at 5,316 views' }, { src: '/research/jeremy-pitault-1633-app-videos/coconote-my-mom-showed-me.webp', width: 948, height: 583, t: 698, alt: 'A Coconote video that opens on “my mom showed me how easy college can be”, at 26,000,000 views' }] },
    ],
  },
  {
    id: 'place', note: 'when-to-show-the-app-2026-11-19', t: 708, title: 'The app is in the wrong place',
    lede: 'Show the app at the moment the viewer is waiting for a fix.',
    reasons: [
      { n: 11, reason: 'Your app has a wow moment and you bury it.', fix: 'If the app does something people want to watch, open on it.', proof: '10 of 25 viral videos skip the problem and open on the app in action: a coding exercise at 9.8 million views, push-ups that beat a monster at 4.2 million.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/wow-feature-first.webp', width: 882, height: 543, t: 748, alt: 'Three videos that open on the app in action: a Sideme coding exercise at 9,800,000 views, Push Up Arena at 4,200,000 and Mello’s launch video at 981,100' }] },
      { n: 12, reason: 'You push the app’s name.', fix: 'Leave the name out and answer the people who ask.', proof: 'In more than 4,500 comments under the 16 most viral videos, about 15% ask what the app is when its name is not in the video.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/comments-asking-for-the-app.webp', width: 980, height: 593, t: 780, alt: '4,500 comments read, 15% asking for the app, next to comments such as “what app is this?” and “the name of the app?”' }] },
      { n: 13, reason: 'You ask for the download before the story is told.', fix: 'Put the call to action at the end.', proof: 'Moshi’s 13.3 million-view video ends on “download the app, link in profile”.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/moshi-call-to-action-at-the-end.webp', width: 778, height: 614, t: 802, alt: 'A Moshi video at 13,300,000 views with a bar showing the story filling the video and “download the app” only at the very end' }] },
      { n: 14, reason: 'The app never appears, so the views are worth nothing.', fix: 'A video has to show the app to bring downloads.', proof: 'A Pilates app got 9.4 and 11.8 million views without showing the app. In the 203 comments read, nobody asks for it.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/only-app-middle-no-app.webp', width: 962, height: 574, t: 184, alt: 'Three videos: only the app at 4,976 views, the middle ground at 808,000 views, and no app at all at 9,400,000 views' }, { src: '/research/jeremy-pitault-1633-app-videos/pilates-views-no-requests.webp', width: 1128, height: 558, t: 832, alt: 'Two Pilates videos at 9,400,000 and 11,800,000 views that never show the app: 203 comments read, 0 asking for the app' }] },
    ],
  },
  {
    id: 'film', note: 'how-to-film-the-app-2026-11-19', t: 835, title: 'The way it is filmed',
    lede: 'What the 24 most viral videos of the set have in common (6.5 to 66 million views each).',
    reasons: [
      { n: 15, reason: 'You post a flat screen recording.', fix: 'Film the app on a real phone, on a desk or in a hand, with a finger tapping.', proof: '16 of the 24 are filmed that way. Only one is a plain screen recording.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/real-phone-16-of-24.webp', width: 1194, height: 586, t: 860, alt: '16 of the 24 most viral videos film the app on a real phone; six examples with a hand holding or tapping the phone' }] },
      { n: 16, reason: 'You wait because you do not want to show your face.', fix: 'You do not need to.', proof: '14 of the 24 never show a face, including the most viewed of all: 66 million views for a laptop on someone’s knees in a lecture hall.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/faceless-14-of-24.webp', width: 925, height: 615, t: 894.5, alt: '14 of the 24 most viral videos never show a face; the most viewed of all, a laptop on someone’s knees in a lecture hall, at 66,000,000 views' }] },
      { n: 17, reason: 'You film from too far.', fix: 'Close-up on the app by the second or third second.', proof: 'Quizard: a close-up of the phone recording a lecture, 29.5 million views; the same idea filmed across the hall, 2,700.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/quizard-close-up-vs-far.webp', width: 720, height: 530, t: 918, alt: 'Two Quizard videos side by side: a close-up of a laptop and a phone recording a lecture at 29,500,000 views, and a wider shot at 2,702 views' }, { src: '/research/jeremy-pitault-1633-app-videos/close-up-16-of-24.webp', width: 913, height: 333, t: 928, alt: '16 of the 24 most viral videos show the app in close-up; three examples at 29.5, 11.9 and 9.8 million views' }] },
      { n: 18, reason: 'It is too long and the first frame has no text.', fix: 'Keep it short and write the first sentence large on frame one.', proof: 'Half of the 75 most viewed TikToks last under 18 seconds. 21 of the 24 carry a sentence on the first frame. Same news video: 1.7 million views with the title visible, 16,000 with it hidden.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/tallow-title-visible-vs-hidden.webp', width: 1150, height: 600, t: 972, alt: 'Two Tallow videos on lab-grown cocoa: the title written large at 1,700,000 views, and the next day with the title hidden by a reacting person at 15,925 views' }] },
    ],
  },
  {
    id: 'format', note: 'seven-formats-2026-11-19', t: 972, title: 'No format carries the app',
    lede: 'Seven formats that show an app without reading as an ad.',
    reasons: [
      { n: 19, reason: 'You explain what the app does.', fix: 'Show what goes in and what comes out.', proof: 'About 150 videos in the set do this. A lecture turned into a study sheet and a quiz: 4.7 million views.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/input-then-output.webp', width: 898, height: 558, t: 1001.3, alt: 'What you give, the app, the result: about 150 videos follow this pattern; a lecture uploaded and turned into notes and a quiz at 4,700,000 views' }] },
      { n: 20, reason: 'You give the result away at once.', fix: 'Make the viewer guess before you show it.', proof: 'Two plates with the same calories, scanned by a phone, no voice, no face: 18 million and 16.5 million views.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/calscan-guess-the-result.webp', width: 696, height: 593, t: 1021.9, alt: 'Two Cal Scan videos with no voice and no face: two plates with the same calories at 18,000,000 views, and a phone scanning a plate at 16,500,000 views' }] },
      { n: 21, reason: 'You say the app is better.', fix: 'Run a comparison the app wins, on screen.', proof: 'A student studies three ways and gets three results: 17 million views.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/comparison-the-app-wins.webp', width: 1020, height: 509, t: 1064, alt: 'One video comparing three ways to study: 60% with the first, 80% with the second, 95% with the app' }] },
      { n: 22, reason: 'Your app stands alone.', fix: 'Put it in a list of three with apps everyone knows, and say which one is yours.', proof: '“Top 3 best AIs for studies”: 1.6 million views.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/top-3-apps.webp', width: 1057, height: 586, t: 1080, alt: 'Three “top apps” list videos at 1,600,000, 2,300,000 and 2,000,000 views' }] },
      { n: 23, reason: 'You never tried a carousel.', fix: 'Photos or screenshots with text, and a hook on the first slide.', proof: '80 of the most viral posts in the set are carousels.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/carousel-80.webp', width: 1057, height: 569, t: 1110.5, alt: 'A carousel post at 17,600,000 views with its slides laid out; 80 of the most viral posts are carousels' }] },
      { n: 24, reason: 'You have a mascot and keep it out of your content.', fix: 'Let the mascot carry the video.', proof: 'Finch: 63 million and 33 million views.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/finch-mascot.webp', width: 904, height: 557, t: 1134.5, alt: 'Two Finch videos built around its mascot at 63,400,000 and 33,200,000 views, and the cat weight-loss video at 5,200,000 views' }] },
      { n: 25, reason: 'You ignore news your audience cares about.', fix: 'Report it accurately, then offer the app as a tool. Do not build fear the facts do not support.', proof: 'An ingredient-scanning app: 2.9 million views on a fast-food chain’s eggs, 1.7 million on lab-grown cocoa.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/tallow-news.webp', width: 708, height: 583, t: 1150.5, alt: 'Two Tallow news-style videos: a fast-food chain’s eggs at 2,900,000 views and lab-grown cocoa at 1,700,000 views' }] },
    ],
  },
  {
    id: 'luck', note: 'variance-repeat-formats-2026-11-19', t: 1187, title: 'You stopped too early',
    lede: 'The same video can do very different numbers. Part of it is luck, so one post proves nothing.',
    reasons: [
      { n: 26, reason: 'You reposted the same file.', fix: 'Remake it: same structure, similar hook and shots, new recording.', proof: 'One identical video reposted 3 days apart: 963,300 views, then 5,400.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/quizard-same-video-reposted.webp', width: 720, height: 528, t: 22, alt: 'The same Quizard video posted twice, 3 days apart: 963,300 views the first time and 5,397 the second' }] },
      { n: 27, reason: 'You expected one hit to carry the next video.', fix: 'Treat every post as a new draw.', proof: 'Two videos on one account: 28.5 million views and 2,268.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/calscan-one-hit-then-flops.webp', width: 888, height: 597, t: 1260, alt: 'Same Cal Scan account, same format: 18,000,000 views on day 1, 36,700 six days later and 560 seven months later' }] },
      { n: 28, reason: 'You post too rarely to beat luck.', fix: 'Post regularly so one unlucky video does not decide.', proof: 'An investing app’s near-identical videos: 428,000, 165,000 and 1,700 views.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/investing-same-video-three-results.webp', width: 768, height: 548, t: 1356, alt: 'Three near-identical investing videos, same sentence and same sound, at 428,600, 165,600 and 1,701 views' }] },
      { n: 29, reason: 'You repeat the subject instead of the format.', fix: 'Keep the format that worked and change the subject each time.', proof: 'The ingredient-scanning app repeats one format on eggs, then chocolate, then fish.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/tallow-same-format-new-subject.webp', width: 888, height: 557, t: 1342, alt: 'Three Tallow videos in one format on three subjects: eggs, chocolate and fish' }] },
      { n: 30, reason: 'You dropped a format after one or two posts.', fix: 'Post a format at least 10 times before you decide it does not work.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/ten-tries.webp', width: 832, height: 501, t: 1376, alt: 'A bar chart of ten posts of one format: after 2 tries you cannot tell, after 10 you can; the seventh post is the one that takes off' }] },
      { n: 31, reason: 'You changed the music when you remade a winner.', fix: 'Keep the same sound.', proof: 'Push Up Arena, same game, 3 days apart: 1.7 million views with the track, 8,000 without it.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/push-up-arena-with-and-without-music.webp', width: 720, height: 548, t: 1414, alt: 'Two Push Up Arena videos side by side: with an anime track at 1,700,000 views and without the music at 7,959 views' }, { src: '/research/jeremy-pitault-1633-app-videos/same-sound-two-apps.webp', width: 696, height: 593, t: 1423.15, alt: 'Two competing fitness apps using the same sound: 15,300,000 views and 4,200,000 views' }] },
      { n: 32, reason: 'You “improved” a format you borrowed.', fix: 'Keep the shot lengths, angle and voice, and change only the niche and the app. Use your own footage and words.', proof: 'If you alter several things, you cannot tell which change broke it.', imgs: [{ src: '/research/jeremy-pitault-1633-app-videos/copy-to-the-letter.webp', width: 966, height: 572, t: 1458.5, alt: 'The original at 15,300,000 views and a copy by another app at 4,200,000 views, with the same timing, music, angle, voice and shots' }] },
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
