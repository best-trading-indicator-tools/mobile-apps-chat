# yanme (@wbyanme) collection handoff, 24 November 2026

Collected on David's Mac in his signed-in Chrome, for the cloud session building the yanme persona.

## Files

- `profile.json`: profile fields, products and services, background claims with sources, avatar warning.
- `posts.json`: 314 items, newest first.
  - All 240 posts on his Posts tab, from 3 Oct 2023 to 23 Nov 2026. That was the end of the tab.
    - 100 of these posts were reopened on their own page to get the full text, quoted text and his own follow-up replies (`thread`).
    - `substantive: true` marks the 59 posts of 120+ characters on farming, TikTok, apps, revenue or growth.
  - 74 substantive replies from his Replies tab (1,026 items scrolled, about 560 by him, back to 1 Jan 2024).
    - `inReplyTo` gives the post shown just above his reply. It is approximate: the tweet shown just before it in the timeline.
  - `alreadyInLibrary` marks the 9 posts already used by the `yanme-*` shared notes.
  - Each item's `metrics` were read on 24 Nov 2026.
- `images/`: 12 images worth keeping:
  - RevenueCat revenue, new-customers and transactions charts;
  - a user's results message;
  - the Apple ID limit photo;
  - the list of apps TikTok can query;
  - a Google Trends region chart;
  - the WDA vs real-finger comparison;
  - the Toktopus price card.
  - Each file is named `<post id>_<index>.jpg`. Memes and Ghost Farm UI screenshots were left out, as was one image that belonged to someone else's quoted post.
- `avatar.jpg`: removed from the repository on 24 November 2026 (a cartoon character, likely copyrighted, not his face; see `profile.json`). The persona first used a generated initial avatar; since 29 November 2026 `public/avatars/yanme.jpg` is his X profile picture again, at David's request (it is the picture he shows on X, not a photo of him).
- `grok.md`: Grok's answer word for word, plus a check of every link and claim. Grok was wrong about PERMASLOP.TV, the Discord invite and the blogs.
- `other-sources.md`: excerpts from toktopus.com, ghostfarm.io and their blogs. These are company marketing pages.

## Flags for the persona build

1. He makes **Ghost Farm** and **Toktopus**.
   - On 23 Nov 2026, David said "ghostfarm knowledge I don't care" when he added his farm call. Ask David before teaching Ghost Farm product features. Yanme's own farming results and opinions are a separate matter.
   - The "Talktopus, $60 per account" in `content/research/david-attias-farm-call-2026-11-23.json` is Toktopus.
2. Many posts describe how TikTok detects automation: VPN and tunnel flags, BSSID, WebDriverAgent ports, DeviceCheck bits, on-device models.
   - Under the library's policy, Sauce does not import detection-evasion or ban-evasion steps. Keep his operating numbers and claims about what the platform does; leave out the how-to-evade parts.
3. No voice was found: no podcast, YouTube, Space or interview. His X videos are product screen recordings; their audio was not checked. Use a clearly labelled generic voice unless a real recording turns up.
4. No real name or face was found.
   - His consumer app is never named. A "Body Scan" weekly or yearly subscription appears in his RevenueCat transactions screenshot (`images/2108781688147075077_0.jpg`), but that is only a clue.
5. Every revenue figure is self-reported:
   - $10k MRR in Dec 2025;
   - $34k MRR on 12 Oct 2026;
   - 40 to 2,500 customers per day.
   The RevenueCat screenshots back the charts, but the app is not named.

## Not reached

- X Articles: none seen on his profile.
- Highlights and Media tabs: not scrolled separately. Media posts are on the Posts tab anyway.
- Replies before 1 Jan 2024: the Replies tab stopped loading there.
- The Toktopus Discord: not joined.
