import { isFrenchText, type MentorVoice } from './voice';

type PreparedReference = {
  audio: string; source: string; title: string; interval: string; transcript: string;
  cleanup: { method: 'htdemucs-vocals'; checkedOn: string; audioSha256: string; speechDenoiser?: 'dns64' };
};
// A mentor recorded speaking French gets that reference for French turns; English stays the default.
type PreparedVoice = PreparedReference & { french?: PreparedReference };

// Source intervals and dated voice audits are documented in docs/voice-reference-quality.md.
// A classifier/transcription check does not establish perfect voice similarity.
export const PREPARED_VOICES: Record<string, PreparedVoice> = {
  "arnaud-labossiere": {
    "audio": "/voices/arnaud-labossiere.wav",
    "source": "https://www.youtube.com/watch?v=SFk1O-HiFx4&t=193",
    "title": "Arnaud Labossi\u00e8re \u00b7 staying at 200K a month (fran\u00e7ais)",
    "interval": "3:13.66\u20133:35.95",
    "transcript": "Vous savez, très souvent, monter à des business à 200K par mois, ça a l'air dur, ça n'est pas tant que ça. Je ne dis pas que c'est facile, mais ce n'est pas aussi dur que ce qu'on croit. Ce qui est méga dur, c'est que ces business restent à 200K par mois et que ces business sortent six chiffres par mois de profit. C'est ça qui est très dur. Et pour ça, en fait, il faut privilégier la non-interruption de service.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-27",
      "audioSha256": "56f28272aa12f7e81e9fd71032626c4a3c5de25190cf8b46624e17a4ddee4ea0"
    }
  },
  "greg-isenberg": {
    "audio": "/voices/greg-isenberg.wav",
    "source": "https://www.youtube.com/watch?v=AqqjH_uv-_w&t=226",
    "title": "Greg Isenberg \u00b7 give away the tool",
    "interval": "3:46.50\u20134:03.20",
    "transcript": "But the business model is actually free. So you're actually giving away the tool. I don't know why more people aren't actually doing this. I tweeted this the other day, like give away the CRM, give away the dashboard, give away the app.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-12-07",
      "audioSha256": "5352c702937979dfc91a30ba1893978274efae06011faf3d016293d057d46914"
    }
  },
  "tai-lopez": {
    "audio": "/voices/tai-lopez.wav",
    "source": "https://www.youtube.com/watch?v=_2Q8ByoIg0o&t=2675",
    "title": "Tai Lopez \u00b7 what makes a personal brand work",
    "interval": "44:35.50\u201344:56.00",
    "transcript": "But at the end of the day, a personal brand is actually, it's not a do one thing. It's more like making good soup. If you're making, what makes good soup different from, let's say chicken noodle soup. What makes good chicken noodle soup better than average chicken noodle soup? It's not one thing.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-12-06",
      "audioSha256": "3999c3d5b8903431f2d5b33d6f296e25cc76f2809d0e125b13bb2aa3d5bd6295"
    }
  },
  "wyatt-feaster": {
    "audio": "/voices/wyatt-feaster.wav",
    "source": "https://www.youtube.com/watch?v=yW8JLZSWPvQ&t=196",
    "title": "Wyatt Feaster \u00b7 what his app launch taught him",
    "interval": "3:16.60\u20133:41.30",
    "transcript": "Over the last 30 days, I've been creating between two to four shorts every single day and posting them, trying out different content angles. I did nostalgia content. I did showing the product. I did relatable PLVs. I tried to do a bunch of these different things, and none of them have really worked when it comes to driving downloads.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-12-04",
      "audioSha256": "f35831fbcb1a8dc9b4506fea0e5bddedf0220420e77a51288eaed3666ff895d8"
    }
  },
  "ben-heath": {
    "audio": "/voices/ben-heath.wav",
    "source": "https://www.youtube.com/watch?v=S7K_RybaTmw&t=303",
    "title": "Ben Heath \u00b7 why unit economics come first",
    "interval": "5:03.10\u20135:27.40",
    "transcript": "And I very often will go back and say, I don't know how this is performing for you unless I can see your unit economics. So the first thing I'll go back with would be like, what do you make per customer? What's your average order value? Things along those lines. So how do we go about calculating this? So the first thing that we've got here is our average order value. So this is going to be how much money someone gives you in that first transaction.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-28",
      "audioSha256": "a1ad36d689c30e75a97449a91b255a218602e9e150622b18aa260622cc407d2d"
    }
  },
  "alex-hormozi": {
    "audio": "/voices/alex-hormozi.wav",
    "source": "https://www.youtube.com/watch?v=M2VP64Tc60w&t=82",
    "title": "Alex Hormozi \u00b7 niche down first, then expand",
    "interval": "1:22.68\u20131:38.62",
    "transcript": "So in the beginning, you want to niche down. So that's normal. So if you're new, it's normal to want to niche down. That's always the advice for people starting out because it's much easier to attract a narrow field. It's also easier to deliver to a very narrow segment. You can talk in their language. You can be exactly what they want. Over time though, it's natural for a business to expand its scope and by extension, its market.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-28",
      "audioSha256": "c4bd749421098899680809efd36d3a220946b3bf0c2e06bdc456a58a38fc016a",
      "speechDenoiser": "dns64"
    }
  },
  "alex-becker": {
    "audio": "/voices/alex-becker.wav",
    "source": "https://www.youtube.com/watch?v=8kGZa25RVV0&t=1022",
    "title": "Alex Becker \u00b7 how people really buy after an ad",
    "interval": "17:02.48\u201317:25.38",
    "transcript": "How many times have you clicked an ad and bought something from it versus how many times have you maybe seen ads or heard about a business and then you searched it up later on and then bought it? It's usually the latter. That's how most people buy things. Okay. I don't think many people see a Hyros ad and then click on it and then decide to come and buy right away. They're going to think about it. They're going to talk to their team and then they're probably going to come back later and look for tracking and whatnot.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-25",
      "audioSha256": "d60be0adec5ee9eaf241b67f261d1f90a1682abf4ee947c4fc376d836f670698"
    }
  },
  "hamza-alsamraee": {
    "audio": "/voices/hamza-alsamraee.wav",
    "source": "https://www.youtube.com/watch?v=Y8IP10xoq3Q&t=240",
    "title": "Hamza Alsamraee \u00b7 why watch time is the signal",
    "interval": "4:00.60\u20134:19.86",
    "transcript": "TikTok doesn't need you to like or share a specific piece of content for them to know that you like it. All you need to do is just watch it all the way through. So with the rise of passive signals, these platforms now have thousands of data points on you with each user session. And it's why your TikTok algorithm is so good.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-27",
      "audioSha256": "fb5e8c4a269dd4d47819458c2ac77200dea15f543480ea230732a168e8c03df0"
    }
  },
  "alex-fedotoff": {
    "audio": "/voices/alex-fedotoff.wav",
    "source": "https://www.youtube.com/watch?v=1kJNc2j-oO4&t=110",
    "title": "Alex Fedotoff \u00b7 what you cannot control on Meta",
    "interval": "1:50.49\u20132:08.34",
    "transcript": "If you want to buy like an expensive car and there's like only 10 of those in the world, then that car will go up in value because there's only so many of them and a lot of people want them. You also cannot control algorithm changes. Like if algo changes, I mean, you're just like suffering because of that. There's nothing you can do about it.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-28",
      "audioSha256": "1ccc08142ab61b0428fccd1770a99468949e2b99b4335c17895ffe88b676f64d"
    }
  },
  "sabri-suby": {
    "audio": "/voices/sabri-suby.wav",
    "source": "https://www.youtube.com/watch?v=u57s5wmdl5s&t=78",
    "title": "Sabri Suby \u00b7 an urgent, hyper-specific offer",
    "interval": "1:18.25\u20131:37.20",
    "transcript": "So first of all, it needs to be an urgent, pressing problem that they're looking to solve. And the second thing that it must have is it must be hyper-specific. It can't be how to lose weight or how to grow your business. Narrow down to one specific problem that your prospect is looking to solve. And we do that by having something called a hero mechanism.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-12-04",
      "audioSha256": "aaeb84114bf364afe872b70d27ce38a8ff2e11f3abd4ce9a244ced6a94a17f22",
      "speechDenoiser": "dns64"
    }
  },
  "sam-gaudet": {
    "audio": "/voices/sam-gaudet.wav",
    "source": "https://www.youtube.com/watch?v=9aHU9JjttGg&t=374",
    "title": "Sam Gaudet \u00b7 speak so everyone understands",
    "interval": "6:14.60\u20136:37.25",
    "transcript": "Most people use complex language in their content to sound smart, but the truth is it actually reduces the comprehension of your audience and does the opposite. Makes you look kind of stupid because people don't understand the terms that you're saying. And this is the challenge that I ran into when I first started building Dan Martell's personal brand. And he was using a lot of complex terms because he came from the software space. He built and exited three software companies, was an extremely successful entrepreneur.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-22",
      "audioSha256": "e985c84b77872f50daf7154e3006fa98d462dcc89ce47410d6e3c3f4a93dfbec",
      "speechDenoiser": "dns64"
    }
  },
  "james-smith": {
    "audio": "/voices/james-smith.wav",
    "source": "https://www.youtube.com/watch?v=Iy3ftQ_MuAM&t=7",
    "title": "James Smith \u00b7 why every business needs a personal brand",
    "interval": "0:07.55\u20130:33.53",
    "transcript": "And I genuinely believe the only way for most people to survive is to create a personal brand. And very quickly, what that means is there needs to be a person associated to the business. Social media was built for people. You might love your local shop, Woolworths or Tesco or whatever, but you don't see it on social media and go, wow, can't wait to follow Tesco. You might love Michelin tyres, but you're not like, oh, I'm going to follow Michelin. You build connections with people. You go, wow, that person's really funny. I love that comedian. I'm following him.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-19",
      "audioSha256": "bac098465699f7b805a06c9f9b63e98ea5cd1bc3bc953d6544eb159cb7de8b3c"
    }
  },
  "adam-mosseri": {
    "audio": "/voices/adam-mosseri.wav",
    "source": "https://www.threads.com/@colinandsamir/post/De90Pbuk52l",
    "title": "Adam Mosseri \u00b7 long videos that also live as short clips",
    "interval": "0:34.97\u20131:03.62",
    "transcript": "And they're just two by ones, we call them. So they take up two grid spots. So the ideas that we're most excited about are long form videos that can also show up or present as short form videos, right? So for instance, I mean, you already do this a bunch, right? You do these podcasts. It's the easiest example. You slice it up. You use platforms like Instagram as the top of funnel to raise awareness. And then you kind of go to a podcast player or YouTube or wherever to watch the full length thing.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-18",
      "audioSha256": "81b176abf2bf3b9542c3bf3a9737f1875ac05142b2c3536c73688d65b00d7313"
    }
  },
  "rob-hoffman": {
    "audio": "/voices/rob-hoffman.wav",
    "source": "https://www.youtube.com/watch?v=5-gShkE0hlY&t=35",
    "title": "Rob Hoffman \u00b7 how AI search decides who to rank",
    "interval": "0:35.05\u20131:02.40",
    "transcript": "Okay, before I show you how to rank, it's useful to know how do LLMs and AI search crawlers decide who they are going to rank, and also why this is such a big opportunity right now. So first things first, if you do a search into an LLM like ChatGPT, what the LLM is going to do is it's going to go out and it's going to scrape relevant web pages and social pages. It's going to digest that information and summarize it to the end user.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-17",
      "audioSha256": "d1e9f30cd61ef3158e95d0069196828a629a57899eb7650039a50f2307ff27f0",
      "speechDenoiser": "dns64"
    }
  },
  "antoine-bouganne": {
    "audio": "/voices/antoine-bouganne.wav",
    "source": "https://www.youtube.com/watch?v=tkXY7ViENBc&t=244",
    "title": "Antoine Bouganne \u00b7 filming setup and RPM (fran\u00e7ais)",
    "interval": "4:04.41\u20134:23.10",
    "transcript": "Moi, je l'ai depuis peu, depuis que j'ai rajouté deux lumières sur mon plan de travail. Et où il y a une qualité, vraiment, je filme à l'iPhone avec de la 4K et deux gros spots pour avoir une qualité au top du top. Mais à chaque fois que je fais des vidéos où je suis face caméra et où j'ai la bonne lumière, je dépasse un euro, un euro cinquante de RPM.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-16",
      "audioSha256": "e005297fc29fe32d8bbeb140ff283b3d7879073f6818282fb8aa61bc0b0023e4"
    }
  },
  "mubbu": {
    "audio": "/voices/mubbu.wav",
    "source": "https://www.youtube.com/watch?v=Q4PqbEVGoAw&t=338",
    "title": "Mubbu \u00b7 content system for a small personal brand",
    "interval": "5:38.58\u20135:51.83",
    "transcript": "So I produce content based off of three objectives. This is very important. Every piece of content you can ever produce online is always going to come back to one of these three main objectives. There's authoritative content, there's technical content, and then there's story content.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-15",
      "audioSha256": "0fd6d1b158719305369e5d00f86fbef1bf1e40716f1e6603d36b5079b1e51d47"
    }
  },
  "connor-burd": {
    "audio": "/voices/connor-burd.wav",
    "source": "https://www.youtube.com/watch?v=zpTXi8WxeM0&t=1702",
    "title": "Connor Burd \u00b7 Superwall interview on creator partnerships",
    "interval": "28:22.68\u201328:34.60",
    "transcript": "Depends on the influencer. They might have somewhere between 500,000 to like one million followers, and we're paying somewhere around like $1,500 for that.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-08",
      "audioSha256": "3439b8fb1be8b7be15f8acab6b5fa06809a41a667255067a08f2e3493bd239b2",
      "speechDenoiser": "dns64"
    }
  },
  "jack-hopkins": {
    "audio": "/voices/jack-hopkins.wav",
    "source": "https://www.youtube.com/watch?v=b2pam_VLZMw&t=17",
    "title": "Jack Hopkins · become that chill guy.",
    "interval": "0:17.42–0:32.89",
    "transcript": "I'm going to break it down into simple steps for you. Because throughout my life, I've found the more I need something, the more I really, really want something and the harder I try to get it, the more stressed I become and the less able to get it I am.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-07",
      "audioSha256": "86bd844a3331ae79751ce8b10ca3a078bfc89af027ab582aee31ab856c44bba1"
    }
  },
  "sean-cannell": {
    "audio": "/voices/sean-cannell.wav",
    "source": "https://www.youtube.com/watch?v=pKT5p7RnMbY&t=540",
    "title": "Sean Cannell · Think Media on building a YouTube community",
    "interval": "9:00.93–9:23.82",
    "transcript": "Your creed isn't just your mission statement, it's what you believe to be true. For example, at Think Media, we believe YouTube isn't just about getting views. It's a platform to spread messages that matter. We believe you should start before you're ready. And we believe it's possible to pursue success without losing your soul in the process.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-07",
      "audioSha256": "c3cb9cfb7ab743e4279c85f5dd784dc5b91e46ffeea4ac7e40b58c2462e465ea"
    }
  },
  "andrew-gazdecki": {
    "audio": "/voices/andrew-gazdecki.wav",
    "source": "https://www.youtube.com/watch?v=g3lPoOBLyog&t=72",
    "title": "SaaS Club: Andrew Gazdecki on building Acquire.com",
    "interval": "1:12.20–1:37.10",
    "transcript": "And then when I went to go sell it, it was a huge headache. I spent years trying to find the buyer. I didn't know what the legal terms were. I didn't know what due diligence was. Got through that, luckily. But when I sold the business, I remember a bunch of my, you know, founder friends texting me. They're like, how'd you sell the business? How'd you find the buyer? All the things I just mentioned. So I thought, oh wow, this is interesting. No one knows about exits. Maybe there's an opportunity here.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-06",
      "audioSha256": "27a87caeed80ad47b291c8ce12c72a4bb4e7dd710da73b96fe86a32c21d8f3c5"
    }
  },
  "max-crakanthorp": {
    "audio": "/voices/max-crakanthorp.wav",
    "source": "https://www.youtube.com/watch?v=UM2Q-OBwGCQ&t=884",
    "title": "Max Crakanthorp — Google Ads brand and prospecting campaigns",
    "interval": "14:44.52–15:10.72",
    "transcript": "Now, critical step, make sure that you build a master brand negatives list and apply it to campaigns two and three. So your branded search campaign should be the only campaign in your account that captures branded traffic. You need to keep it siloed from everything else, because if you don't, it will dilute your data. It will send the wrong signals back to Google and will give you a fake read on your performance. It will tell you that you're performing a lot better than you actually are. So all branded traffic goes in your branded search campaign. You target your brand name only in your branded search campaign.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "0f99d42e76952a9c578a216d24a896bb2091473e904201d24db478a30311ebe5"
    }
  },
  "tyler-denk": {
    "audio": "/voices/tyler-denk.wav",
    "source": "https://www.youtube.com/watch?v=EcS6-h05RGk&t=183",
    "title": "Newsletter Operator — Tyler Denk’s growth playbook",
    "interval": "3:03.82–3:17.72",
    "transcript": "And so when I first launched beehiiv or even before launching beehiiv, when it was just a side project on nights and weekends, I had maybe 5000 followers on Twitter, maybe 10,000 on LinkedIn. So by no means was I a large content creator.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "76aa7fc2028198ccacdddc5168b20fbd1cb699f0fe31f53607bc7a7fa7c5d2b8"
    }
  },
  "luis-von-ahn": {
    "audio": "/voices/luis-von-ahn.wav",
    "source": "https://www.youtube.com/watch?v=ZdWQ6-Gw4_0&t=228",
    "title": "The Eric Ries Show — Luis von Ahn on Duolingo",
    "interval": "3:48.65–4:07.00",
    "transcript": "So we've always had a mascot, and it was a green owl. When we started Duolingo, we thought it would be good to have a mascot to encourage learners to continue learning. So there was that. We chose an owl because it's tied, at least in Western civilizations, it's tied to knowledge.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "2b4cbc3d421d17176775932dbc7e32417c4e96e6841492211b6cb111fa762b91"
    }
  },
  "guillermo-rauch": {
    "audio": "/voices/guillermo-rauch.wav",
    "source": "https://www.youtube.com/watch?v=cvsoMMpwXDU&t=199",
    "title": "The Eric Ries Show — Guillermo Rauch on Vercel",
    "interval": "3:19.00–3:34.12",
    "transcript": "And obviously, I mean, we had just barely been able to buy a computer. Buying tools to program the computer was like from American companies. And you might have heard of the dollar to Argentinian peso problems, like completely intractable.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "c9bb992dd5e988990331a7aa7df32780383e9b4472218f084237dece4a54f405"
    }
  },
  "tobi-lutke": {
    "audio": "/voices/tobi-lutke.wav",
    "source": "https://www.youtube.com/watch?v=G9P9D9hptq8&t=291",
    "title": "The Knowledge Project — Tobi Lütke on AI and decisions",
    "interval": "4:51.10–5:12.00",
    "transcript": "An application... Even that word kind of makes sense. It's an application of a computer to a task, right? So you can understand the root. In the AI world, what's an AI? Like, this is sort of like, again, the stuff that has to be redefined at the beginning of every sci-fi book because you never know what kind of capabilities the AI have in every particular scenario when people are cooking up.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "d7a7d6f022745a4d52d12d0d3de07b3da5416904370bc800ad8f41c3ed15c4df"
    }
  },
  "rahul-vohra": {
    "audio": "/voices/rahul-vohra.wav",
    "source": "https://www.youtube.com/watch?v=jgJZs4i0AT0&t=287",
    "title": "SaaS Club — Rahul Vohra on Superhuman",
    "interval": "4:47.56–5:11.82",
    "transcript": "It was also the reason why I taught myself how to program, how to code. It was because I wanted to make my own video games. And what I've said in the past, this may be what you're referring to, is, and what relatively few people know, is that before I was a founder, I was actually a professional game designer. And this has greatly influenced how we build products at Superhuman.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "05a439c102bfc29383a10739ea3dca57456e7ff4c704ba08308b3a100a2a1576"
    }
  },
  "brian-chesky": {
    "audio": "/voices/brian-chesky.wav",
    "source": "https://www.youtube.com/watch?v=4ef0juAMqoE&t=418",
    "title": "Lenny’s Podcast — Brian Chesky’s new playbook",
    "interval": "6:58.80–7:12.55",
    "transcript": "What we did is we combined what one might call the inbound product development responsibilities of product manager with the outbound or marketing responsibilities of product marketing. That's the first thing we did.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "6f381af40c3e2e2cfd423253069cd14be77abb2bc322114ef830b872ceac5f3a"
    }
  },
  "jason-fried": {
    "audio": "/voices/jason-fried.wav",
    "source": "https://www.youtube.com/watch?v=aNP9WQ74Ys8&t=202",
    "title": "REWORK — Jason Fried on Basecamp onboarding",
    "interval": "3:22.55–3:37.20",
    "transcript": "And then the next step is now make your own first project. And you kind of make that and you get to learn that procedure. And you're using the product to learn how to use the product. And there's no stakes here. That's the other thing. You're not like making projects that like matter and you're not going to screw anything up if you play around.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "ba989207b1003099ece71e83029c3a4a61cd5b0608d5474db9beb31590c059af"
    }
  },
  "dharmesh-shah": {
    "audio": "/voices/dharmesh-shah.wav",
    "source": "https://www.youtube.com/watch?v=5WOzdCZRDnU&t=610",
    "title": "My First Million — Dharmesh Shah’s startup frameworks",
    "interval": "10:10.55–10:35.85",
    "transcript": "So Sam is a kind of what I would think of as a kind of type A personality. Um, just like he's out there, he's hustling that's the name of the company, um, which is fine, but it's just not, uh, most of the makeup of HubSpot is not that we're a very, we're a, I don't know what the right, it's kind of overly stereotype us, but we're not type A, we're like a kinder, gentler, humble, just quieter kind of company.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-04",
      "audioSha256": "3d09a1270235f18c53d1e319feda2e4a32c26542e159dde9aa8c323eeb586a6e"
    }
  },
  "jon-yongfook": {
    "audio": "/voices/jon-yongfook.wav",
    "source": "https://www.youtube.com/watch?v=ha0QtYVidWQ&t=1105",
    "title": "Ahrefs Podcast — Jon Yongfook on marketing weeks",
    "interval": "18:25.65–18:38.72",
    "transcript": "What the framework is trying to say is that you have to spend as much time doing some marketing as you do building the thing if you're a solo founder. So this is more for solo founders.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-03",
      "audioSha256": "ae5629faa401bf887c1cee435f40a3b989449e4dfd97b6a2196fa4f1569468d5"
    }
  },
  "mauro-botanes": {
    "audio": "/voices/mauro-botanes.wav",
    "source": "https://www.youtube.com/watch?v=fQi8uECLap8&t=153",
    "title": "Tap & Swipe — Mauro Botanes on growing Symmetry",
    "interval": "2:33.01–2:55.19",
    "transcript": "Okay, so as I mentioned before, we already had the skill of social media. So there was a smaller learning curve to go into UGC and teach other people how to go viral in social media and to learn paid ads. I think paid ads is a completely different skill. And I'm really a big fan of the Hormozi more, better, and new. If we have something that's working, let's do more until it stops working.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-02",
      "audioSha256": "dbfa38d9d8221a623c09a20c659db36005a75e08578f95edc6156898e138789f"
    }
  },
  "dawson-gibbs": {
    "audio": "/voices/dawson-gibbs.wav",
    "source": "https://www.youtube.com/watch?v=VGJWRjz6nq8&t=760",
    "title": "Superwall — Dawson Gibbs on tracking creator campaigns",
    "interval": "12:40.95–12:56.73",
    "transcript": "If we have a two-million-viewed video that sparks up one 24 hours and then other people, you know, they all have a great paid ads day. They might have another agency running at the same time. We can't get exactly the type of attribution that we're getting them. So that's the type of stuff that we do on that end.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "speechDenoiser": "dns64",
      "checkedOn": "2026-11-02",
      "audioSha256": "f575fdf9ade7d3382b74ca0abab7b47dac9140fa91a09cd60cdf7a50cfd045a2"
    }
  },
  "robby-frank": {
    "audio": "/voices/robby-frank.wav",
    "source": "https://www.youtube.com/watch?v=SzQsgm9lOaw&t=414",
    "title": "Robby Frank — B2B cold email marketing walkthrough",
    "interval": "6:54.12–7:11.79",
    "transcript": "What you want to do is you want to center it around one very specific offer that is extremely hard to say no to. So basically the entire point of the email is to center it around one thing that if I just hit the the right audience with this offer, they can't say no to it.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-01",
      "audioSha256": "21b0d7e94b332b5861f6a74a1637e797d5c850547593cd5b52caf361a97ca441"
    }
  },
  "adam-lyttle": {
    "audio": "/voices/adam-lyttle.wav",
    "source": "https://www.youtube.com/watch?v=TLvNdp44bZ8&t=20",
    "title": "Adam Lyttle — Adam Lyttle",
    "interval": "0:20.73–0:32.50",
    "transcript": "There's no secret formula. There's no hidden insights. It's just about staying in the game long enough to survive. This is how I played the indie app game and won. And I'll break it down by level.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "010b69b99d4f9b5f15d7a812378ddfc0eb1de77760177b7314f216464ffcc19a"
    }
  },
  "alex-slater": {
    "audio": "/voices/alex-slater.wav",
    "source": "https://www.youtube.com/watch?v=AY4R2p2i8nM&t=35",
    "title": "Brett Malinowski — Alex Slater",
    "interval": "0:35.10–0:48.02",
    "transcript": "So it is a subscription, yeah. We've got like twelve ninety-nine a month plan. We've got a forty-five a year. So we have a lot of cash coming through the door because a lot of people buy a yearly plan. So we can just reinvest that into more marketing. That's why, you know, it's easy to scale.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-01",
      "audioSha256": "bd2d6bbe8f5ce94d84a65af426f2dbc42bc2c7a6af2c754565cb63610ae5e104"
    }
  },
  "alex-vech": {
    "audio": "/voices/alex-vech.wav",
    "source": "https://www.youtube.com/watch?v=iYCPvl0jipE&t=249",
    "title": "App Masters — Alex Vech",
    "interval": "4:09.40–4:22.77",
    "transcript": "uh back in the day we had to optimize everything in order to make because we we do not we did not have that we did not have equity we we had to make it from ground zero and uh and in order to do that we had to optimize all the onboarding and the paywalls",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "0e2c1d3efa14d7b7d48613579911846a8b96ccc47bfc9a1da9dd3bbce6fea75e"
    }
  },
  "anada-lakra": {
    "audio": "/voices/anada-lakra.wav",
    "source": "https://www.youtube.com/watch?v=OoM62vPOt_o&t=61",
    "title": "NY Seed Round — Anada Lakra",
    "interval": "1:01.40–1:24.82",
    "transcript": "And yeah, after that, I went to business school. And then after that, started Bold Voice. In one user interview, I asked a user to describe Bold Voice for me and what she was getting from it. Bold Voice makes me feel different and unique, but not because of my accent, and it really captured this idea that what we're helping people with is their confidence to be themselves.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "2ec2aadb21f7931bd27a77bbd498af689c6ad66bd63bedc1a412a7d29e6da9c5"
    }
  },
  "blake-anderson": {
    "audio": "/voices/blake-anderson.wav",
    "source": "https://www.youtube.com/watch?v=5u9u8yzPEpA&t=73",
    "title": "Starter Story — Blake Anderson",
    "interval": "1:13.40–1:34.16",
    "transcript": "My name is Blake Anderson. In one year, I taught myself how to code with AI. The first app that I built was called RizzGPT. It's at $2.5 million in annual revenue. The second app that I built was called Umax. Once again, came up with the idea, designed and built the application, and led the majority of the marketing.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "5915149dd6b141726c3632edfac99d54ee93268b7c2102259ff92810497fa992"
    }
  },
  "connor-mclaren": {
    "audio": "/voices/connor-mclaren.wav",
    "source": "https://www.youtube.com/watch?v=a3zjBMLzNUM&t=41",
    "title": "Alex Slater — Connor McLaren",
    "interval": "0:41.38–1:04.70",
    "transcript": "I also think a big thing that Alex didn't mention is that when something's free, people act like it's free. Our user retention and activity drastically skyrockets when people pay for something because you actually use it. The other apps that I've gotten free that I don't use versus the ones I pay for that I know I need to use are drastically different. So we realize we'd rather lose customers and have them pay.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "872f1b82d5cf986f6d7e130371ba1ac3b890fec9e220d7275b691a719d62660e"
    }
  },
  "david-attias": {
    "audio": "/voices/david-attias.wav",
    "source": "https://www.youtube.com/watch?v=orYTlk_BhW8&t=69",
    "title": "Starter Story — David Attias",
    "interval": "1:09.20–1:22.20",
    "transcript": "My name is David. I made an app that makes $12,000 per month. I built that app five months ago, and to find the idea for my app, I cloned a very successful app, and in the first month of revenue, I made $5,000.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "b191a2fc844ad3b9c027ac4d81b1d49f419a957847e0e8a442b6aee5ba327e6f"
    }
  },
  "david-im": {
    "audio": "/voices/david-im.wav",
    "source": "https://www.youtube.com/watch?v=HSpG63Ryk_U&t=2125",
    "title": "This Week in Startups — David Im",
    "interval": "35:25.00–35:45.59",
    "transcript": "Right now, you know, debugging right now is like prompting the videos again and again to get the right results because it's unpredictable because, you know, video generation models are stochastic, so what we're trying to do is make an API that is basically a wrapper of, like, let's say five or six models to get the production results.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "37f0b149c802adb1ee9d9e53ab4a702f16423d10e50b8faace0a45333fb1d611"
    }
  },
  "david-park": {
    "audio": "/voices/david-park.wav",
    "source": "https://www.youtube.com/watch?v=YN7DT39f_Ak&t=31",
    "title": "EO — David Park",
    "interval": "0:31.95–0:52.10",
    "transcript": "Hi, my name is David. I'm 27 years old. I'm the CEO of Jenni AI. Jenni AI is an academic AI assistant. Helps you with research, writing, and everything in between. So we've raised from Jason Calacanis. We also have the AI grant, which is Nat Friedman and Daniel Gross. We grow about 15 to 20% per month continuously for the last 10 months.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "8fb13644b117b790b1402c37c4ee4419b580794eac70c9d6d4d5b9ec9fdce96c"
    }
  },
  "ernesto-lopez": {
    "audio": "/voices/ernesto-lopez.wav",
    "source": "https://www.youtube.com/watch?v=WoeSRCKt_Jc&t=88",
    "title": "Rob Hallam — Ernesto Lopez",
    "interval": "1:28.00–1:48.20",
    "transcript": "That's a great question. I would say the main thing you're going to learn in this call is how to scale your app. Past a number that is going to give you financial freedom for yourself and your family through UGC, through influencer marketing, and through all the methods that I've personally used to scale my apps and be able to retire my mother.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "8fd494eef2b5881f4be4e132ffc3c0a29dd7d695bc066fbc28ee15ddcac56b62"
    }
  },
  "george-lampropoulos": {
    "audio": "/voices/george-lampropoulos.wav",
    "source": "https://www.youtube.com/watch?v=7yLgHeYeQAE&t=216",
    "title": "Superwall — George Lampropoulos",
    "interval": "3:36.40–3:47.82",
    "transcript": "So originally I created an app called Fight AI and that was essentially an MMA app that did any martial arts. You could upload a video of your training and it would tell you what you did right and what you did wrong in the training.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "b3357e13939b1fe0fcf8d964507518458700e78fd6ae2dc290eaaccec74ab232",
      "speechDenoiser": "dns64"
    }
  },
  "guillem-ros": {
    "audio": "/voices/guillem-ros.wav",
    "source": "https://subclub.com/episode/cultivating-organic-growth-with-viral-loops-guillem-ros-salvador-hevy",
    "title": "Sub Club — Guillem Ros",
    "interval": "2:06.00–2:26.55",
    "transcript": "So I think the first main thing was that I was around like 16 years old and I just wanted to build something. And the first thing that came to mind was building physical products, but building physical products as a 16 year old, like it's pretty inaccessible and super expensive. So I was like, Hey, these apps are a new thing. Maybe I can start playing around with that.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "b589119b665270e261c91614d91c0cb70a4b09c989d48235ece1d6ec52d76f7f"
    }
  },
  "hunter-isaacson": {
    "audio": "/voices/hunter-isaacson.wav",
    "source": "https://www.youtube.com/watch?v=8uPPeyh5u4g&t=97",
    "title": "The Manav Podcast — Hunter Isaacson",
    "interval": "1:37.20–2:00.37",
    "transcript": "You know, I didn't think it would be as hard as it was when I started, I'll be honest with you. I was 18. I had just graduated high school. I had an idea for an app like most 18-year-old kids do. And I honestly thought that it would be easy. I thought, oh, this will take me six months maybe to build. And, you know, I'll, you know, be a billionaire by 21, right? Just the classic, you know, young person. You think it's going to be easier. And then I spent two and a half years failing.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "4287f70e1b627ed2e99cbbe878dda03e4385a2accb53b4d54fcec977788040fe",
      "speechDenoiser": "dns64"
    }
  },
  "ilias-ism": {
    "audio": "/voices/ilias-ism.wav",
    "source": "https://www.youtube.com/watch?v=5NRS4ibsMKg&t=49",
    "title": "Edward Sturm — Ilias Ism",
    "interval": "0:49.40–1:05.11",
    "transcript": "But I really didn't like working with people that much. So what I wanted at that time was to go more in the solo route. So like indie hacking and so on. You see all these people out there just building stuff online, traveling the world.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "15a72968aeb522dc68b5c91b4dfde43dd0abb0176990cd443d7bca287f8c1eb0"
    }
  },
  "jack-friks": {
    "audio": "/voices/jack-friks.wav",
    "source": "https://tbf.fm/episodes/396-jack-friks-building-tools-that-empower-without-overwhelming",
    "title": "The Bootstrapped Founder — Jack Friks",
    "interval": "12:10.00–12:30.30",
    "transcript": "Yeah, so I originally built the tool because you're posting, say you have a mobile app. I had mine. It's called Curiosity Quench. It was at like 60,000 downloads and I was getting a lot of downloads through organic videos. So I make a six second video and I would post it to Instagram, TikTok, YouTube shorts, Twitter, threads, blue sky, like everywhere.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "33aab8b1a3943dd717c53d9a77ffbfbb38ce510f12c5fe5e645152ee0efe2424"
    }
  },
  "jake-mor": {
    "audio": "/voices/jake-mor.wav",
    "source": "https://www.youtube.com/watch?v=ZuA_DU0wLEw&t=84",
    "title": "Top Founders with Nathan Latka — Jake Mor",
    "interval": "1:24.03–1:39.35",
    "transcript": "Superwall is the easiest way for mobile apps to add subscriptions so that they can start making money. So if you're just starting out, you can add Superwall in two lines of code. So two lines of code, you get a paywall, start accepting payments.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "35885817ca31a19c07a8a4992eb6920b8ca6c5e1006a289eaac7326c0d933949"
    }
  },
  "jake-motyl": {
    "audio": "/voices/jake-motyl.wav",
    "source": "https://www.youtube.com/watch?v=E19d5ZSkwEU&t=111",
    "title": "Personal IPO Podcast — Jake Motyl",
    "interval": "1:51.90–2:21.30",
    "transcript": "And he's been my best friend since growing up. So we were from the same hometown. He's always been this eccentric, outgoing dude. Always. Always had a huge vision. Since we were kids, he would be talking about this type of thing. And yeah, that's when we first met. I was still working that corporate finance job, and Josh has a way of, like, almost, I feel like it's a form of brainwash where he's like, dude, quit your job, quit your job. Corporate America is horrible.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "84c06b588870aec2acc7108ff5cd1f455f34d42ae7b0082f2de8b16dd4596bb5"
    }
  },
  "jay-raavi": {
    "audio": "/voices/jay-raavi.wav",
    "source": "https://www.youtube.com/watch?v=uqPC51SGYdo&t=131",
    "title": "rookieSDR — Jay Raavi",
    "interval": "2:11.84–2:32.62",
    "transcript": "You know, I graduated from college about like three and a half years ago and no, four years ago. Yeah. And since then, I've been just working at Amazon as a software engineer. And yeah, I did software in school and it was cool.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "26c7fe17859f84be5383b5d02aa8335f71c33c64747473a73a26c81414b5d6b5"
    }
  },
  "jesse-venticinque": {
    "audio": "/voices/jesse-venticinque.wav",
    "source": "https://www.youtube.com/watch?v=DOFg_sop8DA&t=20",
    "title": "Founder University — Jesse Venticinque",
    "interval": "0:20.90–0:49.10",
    "transcript": "There are many user problems worth solving. However, there are likely only a small number of features that are actually leveraged next steps towards growing a business. And at FitBod, we raise confidence in any given feature by first sizing the opportunity. There are three ways that we do this. First, prioritize features within a strategic framework. Second is identify areas of leverage within our product. And lastly, to uncover need gaps as fast as possible.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "09573dcbf2c8fee0171d80745b14b597a8148de5a6cb2cd234e63db03b36bd48"
    }
  },
  "joseph-choi": {
    "audio": "/voices/joseph-choi.wav",
    "source": "https://www.youtube.com/watch?v=TCRUvJ-Fq9U&t=0",
    "title": "Superwall — Joseph Choi",
    "interval": "0:00.00–0:24.85",
    "transcript": "If you gave me a laptop and told me to start a consumer app from zero, I know what I would do first. I've talked to over a thousand app founders to understand how they grow. I've helped more than 700 work on their positioning and creative strategy, and I've built organic growth systems inside consumer app businesses that brought in over $6 million in revenue. So I've seen the difference between an app that sounds good in a pitch and one that people actually find, download, and pay for.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "14ac589d93440ea2561774dc3afa1c5e67dfa1eccf6a8aae1855af11bd070486"
    }
  },
  "josh-mohrer": {
    "audio": "/voices/josh-mohrer.wav",
    "source": "https://www.youtube.com/watch?v=39FSZVeIo2E&t=87",
    "title": "App Leaders by Adapty — Josh Mohrer",
    "interval": "1:27.18–1:50.37",
    "transcript": "And I started kind of hacking on some ideas and I built a couple of things. And one of them was sort of a very basic thing that would summarize audio. So you would record for a bit. It would take that speech and bring it to text and then take that text and summarize it. What sort of struck me in the ChatGPT release, you know, that kind of blew everyone's mind.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "ed7fd52609df16f1afb3624b92893532ac115f44c56641a94bf935622ed5ff7e"
    }
  },
  "julia-pintar": {
    "audio": "/voices/julia-pintar.wav",
    "source": "https://www.youtube.com/watch?v=gUL6q-FndRE&t=53",
    "title": "Starter Story Build — Julia Pintar",
    "interval": "0:53.05–1:08.60",
    "transcript": "I'm Julia. I'm one of the co-founders at Playkit. We run TechUGC campaigns for companies like Substack, Quizlet, Cash App, and Flo Health. Over the last 18 months, we've done over 1 billion views in more than 12 million app downloads for some of the best companies in consumer.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "2224dc24d7208579beea702049015f5690db5f92dd926d11d459dc696bcb2884"
    }
  },
  "luke-martin-fuller": {
    "audio": "/voices/luke-martin-fuller.wav",
    "source": "https://www.youtube.com/watch?v=DnzG2OvRflI&t=112",
    "title": "Sub Club by RevenueCat — Luke Martin-Fuller",
    "interval": "1:52.60–2:07.50",
    "transcript": "Going all the way back, my background is probably pretty unusual for a consumer app founder. I'm a recovering lawyer. I studied law at university and then went off to become a lawyer at a big law firm. But I realised pretty quickly that that wasn't for me.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "9fc506c3e6ed95adbfdfb01620fd4d40a5919fa51d2a63ec7a9a1c68dfa6316e"
    }
  },
  "marc-louvion": {
    "audio": "/voices/marc-louvion.wav",
    "source": "https://www.youtube.com/watch?v=m11x-jMoEnE&t=145",
    "title": "1of10 Podcast — Marc Lou",
    "interval": "2:25.46–2:48.60",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "5a664fff8611faad9468bbd74f80f195b50193ec8d90f88132fcc2e849668bb6"
    },
    "transcript": "I never thought I would be a YouTuber and I never even dreamed of being a YouTuber. And actually, to this point, I don't introduce myself as a YouTuber. I would say more YouTube as a place where I can share stories of what I do. So my stuff, the things I really like is to create things. And mostly I create apps like little softwares, little websites, free tools that I put on the Internet.",
    "french": {
      "audio": "/voices/marc-louvion-fr.wav",
      "source": "https://www.youtube.com/watch?v=-AeFu1XBvwM&t=380",
      "title": "Sans Permission — Marc Lou (français)",
      "interval": "6:20.45–6:44.25",
      "transcript": "Ça donne rien du tout. Mon premier projet, c'est une app où l'idée, c'était un espèce de Tinder pour les sportifs. Genre, tu veux un partenaire de tennis, bah tu le trouves sur l'app. L'idée, elle est pas dégueu, mais le problème, c'est que l'exécution, elle est terrible. Je sais pas coder. Donc je fais une app avec des bouts de code rapatriés de GitHub. Y'a rien qui marche, c'est même pas utilisable, et le pire, c'est qu'en fait je fais exactement l'opposé de tout ce que dit Oussama dans les vidéos.",
      "cleanup": {
        "method": "htdemucs-vocals",
        "checkedOn": "2026-10-31",
        "audioSha256": "8bf9318559a7963a87e336c193107567e81fea516d53b8b6419d0359b203b0a4"
      }
    }
  },
  "matt-epstein": {
    "audio": "/voices/matt-epstein.wav",
    "source": "https://www.youtube.com/watch?v=5JjbKYdFccs&t=211",
    "title": "Personal IPO Podcast — Matt Epstein",
    "interval": "3:31.32–3:54.36",
    "transcript": "So if you're a software company and you want to launch or you want to make a major announcement, we will help you make this viral announcement, make this viral launch on Twitter and LinkedIn. And there's a couple pieces to it. One is this main hero cinematic launch video, and then the other piece to it is getting that video distributed and, like, getting that video out there and getting that video millions of views.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "6544f14873117477798d32cd9e3d5e820cf0770fe91e9a13180d38fefd2ac412"
    }
  },
  "matt-gittleson": {
    "audio": "/voices/matt-gittleson.wav",
    "source": "https://www.youtube.com/watch?v=Ca_VnMTosRo&t=180",
    "title": "Superwall — Matt Gittleson",
    "interval": "3:00.58–3:27.02",
    "transcript": "I think one of the interesting things about Jenni and its growth is that it's actually quite product-led in lots of ways. So on the growth side, I'm kind of distinct from the product team, but they're deeply technical. It's a team of ML engineers that the head of product is incredibly talented, I've met him, so the product kind of goes really deep and that allows the kind of growth to be really sticky in that when you kind of acquire a customer, they stick around.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "89c50c735c573f934befe0b1ba486d01d02a7e2841ae19355e4b2649e3c036ee",
      "speechDenoiser": "dns64"
    }
  },
  "matt-moss": {
    "audio": "/voices/matt-moss.wav",
    "source": "https://www.youtube.com/watch?v=2GwdRCnC0Ow&t=112",
    "title": "On The Margin — Matt Moss",
    "interval": "1:52.60–2:14.70",
    "transcript": "Yeah, so I mean, I think we definitely feel all of those things. And I think at the end of the day, like, there's nothing better than getting to, like, share an authentic moment from your life with the people you actually care about and know in real life. Like, everyone loves to do that. You love to see what your friends are up to. You love to share moments from your life. But it feels like all the products that are out there these days have kind of, like, completely left that behind.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "9a16282de6e3b4fd251087227a269c1e06ab7ef1459428a2d04d33e8f3a5378e"
    }
  },
  "mau-baron": {
    "audio": "/voices/mau-baron.wav",
    "source": "https://www.youtube.com/watch?v=yBjcmMhXSDk&t=71",
    "title": "Starter Story — Mau Baron",
    "interval": "1:11.10–1:22.90",
    "transcript": "My name is Mau Baron and I built a Christian app that makes over 20k a month. In only six months, I've accumulated over 58k downloads, 6.7k reviews, and a 4.9 star rating on the App Store.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "70c3ae838cf861aba1475d77905b002d8338578b62cad31cb2fb75cb59dfa6d0",
      "speechDenoiser": "dns64"
    }
  },
  "max-hirsch": {
    "audio": "/voices/max-hirsch.wav",
    "source": "https://www.youtube.com/watch?v=aLidq3_FwW0&t=89",
    "title": "Starter Story — Max Hirsch",
    "interval": "1:29.03–1:44.83",
    "transcript": "Maxed AI is really your all-in-one health and fitness coach. It knows exactly how much you slept last night. It builds a workout program tailored just for you and your goals. It allows you to track your lifts, track your nutrition, and even track all your supplement and peptide protocols.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "7e9b2d1483d09f3801c07bf917fb47e55c17933dca1bf318956c6fc1bffd30bf"
    }
  },
  "michael-que": {
    "audio": "/voices/michael-que.wav",
    "source": "https://www.youtube.com/watch?v=FVkUs264EXU&t=7",
    "title": "Michael Que — Michael Que",
    "interval": "0:07.10–0:30.90",
    "transcript": "But to give my backstory for people watching for the first time, I studied finance and over the summer I quit my internship a week in to do a startup. And I didn't even know what the idea was at the time. But I just knew I needed to leave. Eventually we settled on making a height prediction app that's targeted towards teenage boys.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "e84c2bfe47b96191e9ed93895690f7f97802d7f21ca153826d6f99204addb41e"
    }
  },
  "nevo-david": {
    "audio": "/voices/nevo-david.wav",
    "source": "https://www.youtube.com/watch?v=Ul2LaZIPqMY&t=50",
    "title": "notJust․dev — Nevo David",
    "interval": "0:50.10–1:13.04",
    "transcript": "back like I think two and a half years ago I had a consultation. I consulted founders in open source, how to grow their open source project in general, how to do marketing for open source and using that also to increase their whole company revenue and so on. And it worked really well.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "f34aa739dcfeea35f4bcbb8b80674160a05a121b16189349de7cab1a93e75983"
    }
  },
  "nicole": {
    "audio": "/voices/nicole.wav",
    "source": "https://www.youtube.com/watch?v=32vqaJa90kw&t=73",
    "title": "Starter Story — Nicole",
    "interval": "1:13.02–1:32.70",
    "transcript": "My name is Nicole and I've built four apps in the past two years. My first app, Glamour, got a million users in six months and we were at peak 150k mrr and my second app, Sprout, previously PrepAI, I grew it to around 250k mrr in eight months and in the past three months I've built two more apps.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "21718f8b32b46f7c2e8013a59c8b3ac7fc61072704b1313602d7bd03c6cc5559",
      "speechDenoiser": "dns64"
    }
  },
  "nikita-bier": {
    "audio": "/voices/nikita-bier.wav",
    "source": "https://www.youtube.com/watch?v=bhnfZhJWCWY&t=59",
    "title": "Lenny's Podcast — Nikita Bier",
    "interval": "0:59.20–1:21.00",
    "transcript": "The thing I didn't realize as a product manager in a large tech company is there is very little product management that you do. They're mainly just writing documents and then kind of being the team secretary and running around getting approvals. But products live and die in the pixels. You should be designing the hierarchy, the pixels, the flows, everything. That's on you.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "c1ada493af25d3456a4b3c47301eb846c069c61535ce50b161c16d712b501668",
      "speechDenoiser": "dns64"
    }
  },
  "oliver-brocato": {
    "audio": "/voices/oliver-brocato.wav",
    "source": "https://www.youtube.com/watch?v=N-0y0GW9eDI&t=140",
    "title": "Danny Miranda — Oliver Brocato",
    "interval": "2:20.90–2:43.00",
    "transcript": "Dude, I was beat up, man. It was a really, really tough time for me. It was a really, really tough time for me. I had just left school. I was studying business at the University of Michigan. I was studying at Ross. And my business had just been taking off like a rocket ship.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "f1d8f556df0c852e1747204de1f2bab25094f0e571f1780bd5abc1f83d3527af"
    }
  },
  "patrick-stuart-constant": {
    "audio": "/voices/patrick-stuart-constant.wav",
    "source": "https://www.youtube.com/watch?v=oxr_Dz1vhdU&t=223",
    "title": "Superwall — Patrick Stuart-Constant",
    "interval": "3:43.80–4:03.55",
    "transcript": "Yeah, of course. We're at 16 million annualized revenue. We're profitable. We're three years old. We only raised 1 million in equity for our pre-seed, and we haven't raised any equity since, so we're basically pre-seed strapping. We actually hit 11 million annualized revenue with only 11 people in the team.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "b6bcf317396699dd5b53aa01f46cf793b320dd641bf4ec2af9af99aacc786999",
      "speechDenoiser": "dns64"
    }
  },
  "pieter-levels": {
    "audio": "/voices/pieter-levels.wav",
    "source": "https://www.youtube.com/watch?v=oFtjKbXKqbg&t=133",
    "title": "Lex Fridman — Pieter Levels",
    "interval": "2:13.90–2:35.70",
    "transcript": "I think my philosophy is very different than most people in startups, because most people in startups, they build a company and they raise money, right? And they hire people and then they build a product and they find something that makes money. And I don't really raise money. I don't use VC funding. I do everything myself. I'm a designer. I'm the developer. I make everything. I make the logo. So for me, I'm much more scrappy.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "7790234a85727a557cec3ce936d571fb8e7fd39d1b12543fd05c5f7d02954e80"
    }
  },
  "rob-hallam": {
    "audio": "/voices/rob-hallam.wav",
    "source": "https://www.youtube.com/watch?v=VYT-ip21P08&t=83",
    "title": "Starter Story — Rob Hallam",
    "interval": "1:23.90–1:46.70",
    "transcript": "My name's Rob Hallam. I built SuperX, which is a platform that helps you grow on X the right way. I launched it publicly four months ago. And since then we've gone from 1000 to over $13,000 in monthly recurring revenue, now growing at 25% month over month. And the crazy thing is I built the entire business on X itself using SuperX to grow SuperX. Living proof this system works because I've gone from zero to over 34,000 followers.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "7171a562f4ad7e0fcad6c4b780279d9b26093ffe1a04741e6ca5ae6a7351f0bb",
      "speechDenoiser": "dns64"
    }
  },
  "roy-lee": {
    "audio": "/voices/roy-lee.wav",
    "source": "https://www.youtube.com/watch?v=KHSI0Qu4ovQ&t=32",
    "title": "EO — Roy Lee",
    "interval": "0:32.30–0:54.50",
    "transcript": "I was a pretty wild kid. I got in a lot of trouble. I was pretty smart. I think I was pretty good at math. I did a bit of math competition when I was younger. I was on the debate team. I played some cello. I love girls. Every year I had a new girlfriend. My mom made me do a lot of studying. I hated studying. I was always trying to go out and have fun, play with my friends. I've always been very competitive when I was a kid.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "b9391ccb5fd1f665a090a47a8c5d937757fbd54bab96eca6519d784030946a3c",
      "speechDenoiser": "dns64"
    }
  },
  "sarah-perl": {
    "audio": "/voices/sarah-perl.wav",
    "source": "https://www.youtube.com/watch?v=2TkA-ybvdtY&t=90",
    "title": "THOSE WHO BUILD - with Rory Garton-Smith — Sarah Perl",
    "interval": "1:30.94–1:42.40",
    "transcript": "I feel like I've been side quest maxing and but like accidentally succeeding kind of so like, but yeah, like Twitter randomly like popping off on there and then like in memes, I feel like I'm everywhere.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "b3d3549ccc5419620b5a85fb6ad75e75c1f7bb12de2e9f843ce75ec0eded2f4f"
    }
  },
  "shamus-madan": {
    "audio": "/voices/shamus-madan.wav",
    "source": "https://www.youtube.com/watch?v=gBm-yTbml6E&t=74",
    "title": "Millionaire University  — Shamus Madan",
    "interval": "1:14.88–1:36.67",
    "transcript": "So when I was 15 years old, I decided to start a business news podcast where I would pull content from CNBC, Wall Street Journal, and the New York Times and push it out into like three minute business news episodes. I literally bought a mic off Amazon, went in my closet, recorded the first episode, pushed it live on Spotify and Apple Podcasts, thought it would go viral and literally zero people listened to it, and I was like, all right, no worries. They just got to keep pumping out content.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "da59fc31b46b4c14e9f64f78ea2664e017fee91952d21ae24cfa306f3c2ccb3a"
    }
  },
  "tibo-maker": {
    "audio": "/voices/tibo-maker.wav",
    "source": "https://www.youtube.com/watch?v=o_KfvIHTsiA&t=82",
    "title": "Aakash Gupta — Tibo Maker",
    "interval": "1:22.65–1:46.65",
    "transcript": "When you start a startup, you work days and nights for like two years and you have to close it down after two years. It's an awful feeling that nobody wants. And I did that twice. So when I started again, like definitely I didn't want it to be the same way.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-11-01",
      "audioSha256": "ce9ff5d41fcc8b6fcc094a98877b8e5d6aa2273ec0b14728bab97e1c42fc461e"
    }
  },
  "vahe-baghdasaryan": {
    "audio": "/voices/vahe-baghdasaryan.wav",
    "source": "https://www.youtube.com/watch?v=HLcj8adnknM&t=71",
    "title": "Sub Club by RevenueCat — Vahe Baghdasaryan",
    "interval": "1:11.06–1:35.17",
    "transcript": "For those who don't know me, I run a monetization consultant called Tangent, where we work with consumer apps and help them to optimize their paywalls, pricing, and everything that has to do with monetization. Since starting the company, we work close to probably 150 apps, but currently actively working about like 40-50, and yeah, just doing paywalls all day.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "e92062c6fd281af2986997ed4e702bb8ba6e1ac17a3ee84ad576d35638b554ba"
    }
  },
  "yves-benchimol": {
    "audio": "/voices/yves-benchimol.wav",
    "source": "https://www.youtube.com/watch?v=pSeDXuo_qFQ&t=190",
    "title": "Method to scale Podcast — Yves Benchimol",
    "interval": "3:10.24–3:29.05",
    "transcript": "Alors moi j'ai démarré en 2019, j'ai été diplômé de Polytechnique et Berkeley, j'ai fini mes études en 2015, j'ai monté une première boîte qui était une plateforme B2B d'analyse de données pour la grande distribution, que j'ai arrêtée en 2019, donc c'est une boîte qui j'appelais ça un peu un lifestyle business, qui marchait mais qui n'a pas vraiment scalé.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "abed7a01e89c20142f7499e990fd67a49cc77cf59e2a431f4a5977f7b7a7df83"
    }
  },
  "zach-yadegari": {
    "audio": "/voices/zach-yadegari.wav",
    "source": "https://www.youtube.com/watch?v=t0U3UREdjmo&t=110",
    "title": "Brett Malinowski — Zach Yadegari",
    "interval": "1:50.74–2:10.03",
    "transcript": "UMax and RizzGPT both had totaled a few million downloads. And so I started speaking to him about his growth strategies and we worked out a partnership where he would essentially help with the high level strategies, come on as a co-founder with Cal AI. Henry and I would lead the day-to-day operations, making the app and growing it.",
    "cleanup": {
      "method": "htdemucs-vocals",
      "checkedOn": "2026-10-31",
      "audioSha256": "d58aa77dcd023e2273d8154ae98e38d858cc9d67be32dc8639cca4e7fc329e1e"
    }
  }
};

export const GENERIC_REFERENCE = {
  "audio": "/voices/generic.wav",
  "transcript": "Let us start with the problem you want to solve. Tell me who the app is for, what they do today, and where they get stuck. We can choose one small experiment, see what people actually use, and decide the next step from there."
};

export const GENERIC_VOICE: MentorVoice = { id: 'generic', title: 'Generic AI voice', kind: 'generic' };

export function mentorVoiceFor(slug: string, overrides?: Record<string, MentorVoice>): MentorVoice {
  return overrides?.[slug] || (PREPARED_VOICES[slug] ? { id: slug, title: PREPARED_VOICES[slug].title, kind: 'prepared' } : GENERIC_VOICE);
}

/** The voice for one call reply: a prepared mentor's French recording answers a French message. */
export function callVoiceFor(slug: string, overrides: Record<string, MentorVoice> | undefined, userText: string): MentorVoice {
  const voice = mentorVoiceFor(slug, overrides);
  const french = voice.kind === 'prepared' && Object.hasOwn(PREPARED_VOICES, voice.id) ? PREPARED_VOICES[voice.id].french : undefined;
  return french && isFrenchText(userText) ? { ...voice, title: french.title, language: 'fr' } : voice;
}
