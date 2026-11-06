"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import roster from "../../content/roster.json";
import { activeConnection, openSettings, useSettings } from "./settings-store";
import { dismissWelcome, needsWelcome, openWelcome } from "./onboarding-store";
import { PROVIDERS, PROVIDER_ORDER, type ProviderId } from "@/lib/provider-catalog";
import { trapDialogFocus } from "./dialog-focus";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { openAppProfiles } from "./app-profile-store";
import { SauceLogo } from "./SauceLogo";
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';
import { getChatHistory } from './chat-history-store';
import { ROAST_ENTRY } from '@/lib/roast-entry';

const GOALS = [
  { title: "Launch & grow", description: "Ideas, first customers and better products.", persona: "Marc Louvion", slug: "marc-louvion", icon: "↗", prompt: "How would you find the first 10 customers for my product?" },
  { title: "Roast a paywall", description: "Paywall pictures, onboarding screenshots or a sequence video: find what to test.", persona: "Adapty Paywall Roaster", slug: "adapty", icon: "✦", prompt: "Here’s my paywall. What should I change or test first?" },
  { title: "Check App Store review risks", description: "Apple’s guidelines, specific risks and what to fix before submitting.", persona: "Apple App Review", slug: "apple-reviewer", icon: "✓", prompt: "Check my app’s onboarding and paywall against Apple’s guidelines." },
  { title: "Review a UGC video", description: "Hook, script, lighting and framing: what to keep or change.", persona: "Julia Pintar", slug: "julia-pintar", icon: "▷", prompt: "Review my UGC video: what should I keep or change, and why?" },
  { title: "Get found in search", description: "SEO, AI answers and content that gets noticed.", persona: "Ilias Ism", slug: "ilias-ism", icon: "◎", prompt: "How can my product show up in search and AI answers?" },
];
const STEPS = ["Meet Sauce", "Uploads", "Ways to use", "Voice mode", "Your data"];
// Only invite first-time visitors on real entry pages, never on a broken link.
const WELCOME_PATHS = new Set(["/", ...roster.map(persona => `/chat/${persona.slug}`)]);

export function WelcomeTour() {
  const router = useRouter();
  const pathname = usePathname();
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(0);
  const [asset, setAsset] = useState(0);
  const [provider, setProvider] = useState<ProviderId>("anthropic");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const connected = activeConnection(settings)?.provider === provider;
  const choice = GOALS[goal];
  const upload = UPLOAD_EXAMPLES[asset];
  const info = PROVIDERS[provider];

  useEffect(() => {
    const show = () => {
      setStep(0);
      setProvider(settings.provider ?? "anthropic");
      setOpen(true);
    };
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const guidedRoast = pathname === '/chat/marc-louvion' && (params.get('starter') === 'free-roast'
        || getChatHistory(roster.map(persona => persona.slug)).getSnapshot().conversations.some(chat => chat.id === params.get('chat') && chat.slug === 'marc-louvion' && chat.entry === ROAST_ENTRY));
      const focusedEntry = guidedRoast || (pathname === '/' && window.matchMedia('(max-width: 639px)').matches);
      // The mobile first-use action must be reachable; the tour stays available on demand.
      if (!focusedEntry && WELCOME_PATHS.has(pathname) && needsWelcome()) show();
      else if (focusedEntry || !WELCOME_PATHS.has(pathname)) setOpen(false);
    }, 0);
    window.addEventListener("sauce:open-welcome", show);
    return () => { window.clearTimeout(timer); window.removeEventListener("sauce:open-welcome", show); };
  }, [settings.provider, pathname]);

  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = overflow; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    heading.current?.focus();
    content.current?.scrollTo(0, 0);
  }, [open, step]);

  function finish() {
    dismissWelcome();
    // Close the native modal before handing focus to settings or a new page.
    dialog.current?.close();
    setOpen(false);
  }

  function start(connect: boolean) {
    finish();
    if (connect && !connected) openSettings({ provider, startChat: choice.slug });
    else router.push(`/chat/${choice.slug}`);
  }

  return <dialog ref={dialog} aria-labelledby="welcome-title" aria-describedby="welcome-description"
    onKeyDown={trapDialogFocus}
    onCancel={event => { event.preventDefault(); finish(); }}
    className="m-auto w-[calc(100%-24px)] max-w-[620px] max-h-[calc(100dvh-24px)] overflow-hidden rounded-[28px] border border-line bg-[#0e0e12] p-0 text-text shadow-2xl backdrop:bg-bg open:flex open:flex-col">
    <div className="shrink-0 px-5 pt-5 sm:px-8 sm:pt-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SauceLogo compact />
        <div className="flex shrink-0 items-center gap-1 whitespace-nowrap"><button onClick={() => { finish(); router.push('/start'); }} className="rounded-full px-3 py-2 text-xs text-sauce hover:bg-panel-strong">Find my mentors</button><button onClick={finish} className="rounded-full px-3 py-2 text-xs text-muted hover:bg-panel-strong hover:text-text">Skip tour</button></div>
      </div>
      <ol aria-label="Getting started progress" className="mt-6 flex gap-2">
        {STEPS.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined} className="min-w-0 flex-1">
          <div className={`h-1 rounded-full ${index <= step ? "sauce-bg" : "bg-panel-strong"}`} />
          <p className={`mt-2 text-[10px] sm:text-[11px] ${step === index ? "text-text" : "text-dim"}`}><span className="mr-1.5 hidden font-mono sm:inline">0{index + 1}</span>{label}</p>
        </li>)}
      </ol>
    </div>

    <div ref={content} className="min-h-0 overflow-y-auto px-5 pt-7 pb-5 sm:px-8 sm:pt-8">
      <h2 ref={heading} id="welcome-title" tabIndex={-1} className="text-[28px] font-semibold leading-tight tracking-tight outline-none sm:text-[34px]">
        {step === 0 ? <>Your indie-hacker <span className="font-serif font-normal italic sauce-text">Shark Tank.</span></> : step === 1 ? <>Show it. Get <span className="font-serif font-normal italic sauce-text">feedback.</span></> : step === 2 ? <>Your favorite AI. Same <span className="font-serif font-normal italic sauce-text">sauce.</span></> : step === 3 ? <>Talk it <span className="font-serif font-normal italic">through.</span></> : <>Your data, <span className="font-serif font-normal italic sauce-text">explained.</span></>}
      </h2>
      <p id="welcome-description" className="mt-3 text-sm leading-relaxed text-muted">
        {step === 0 ? "Build and grow your mobile app or SaaS. Bring AI founder personas into one chat to brainstorm, challenge ideas and give feedback grounded in their documented experiences." : step === 1 ? "Upload images or videos to any persona. Pick an example below to see what you can ask about — or just chat without uploading anything." : step === 2 ? "Connect Sauce to the assistant you already use with MCP or a skill, or try three included replies here while the daily budget is available. Your own provider key is optional." : step === 3 ? "Call an AI mentor or your invited team. One mentor answers by default; say a name to switch or ask everyone. Interrupt, switch languages and keep the transcript." : "Chats stay in this browser. Optional sign-in syncs your products and tests across devices. MCP and the skill bring public mentor research into your own assistant; its usage and data policies apply."}
      </p>

      {step === 0 && <>
        <div className="mt-5 rounded-2xl border border-sauce bg-panel p-4">
          <p className="text-sm font-medium">What are you building?</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">Add your mobile app, SaaS or idea so mentors can tailor their advice. Save a description, audience and goals, plus an optional website or mobile store listing.</p>
          <button onClick={() => { finish(); openAppProfiles({ quickSelect: true, onSelect: () => router.push('/start') }); }} className="mt-3 inline-flex min-h-11 items-center rounded-xl sauce-bg px-4 py-2 text-sm font-semibold text-white">Add my app or SaaS →</button>
          <p className="mt-2 text-xs text-dim">Optional. You can also add it later from My products in any chat.</p>
        </div>
        <div className="mt-5 rounded-2xl border border-line bg-panel p-4 text-xs leading-relaxed text-muted">
          <p><span className="font-medium text-text">One question. Several perspectives.</span> Type <span className="text-text">@</span> or choose <span className="text-text">Invite mentors</span> to bring several mentors into the conversation. Start with three, then add more when you want a broader take. Each speaks from their own research; you decide what to try.</p>
          <button onClick={() => { finish(); router.push('/connect'); }} className="mt-3 text-left font-medium text-sauce underline underline-offset-4">Already use an AI assistant? Get the MCP or skill →</button>
        </div>
        <p className="mt-5 text-xs font-medium text-text">What would you like to work on?</p>
        <div className="mt-3 space-y-2" role="group" aria-label="Choose a starting point">
          {GOALS.map((item, index) => <button key={item.slug} aria-pressed={goal === index} onClick={() => setGoal(index)} className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${goal === index ? "border-sauce bg-sauce-soft" : "border-line bg-panel hover:bg-panel-strong"}`}>
            <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl ${goal === index ? "bg-sauce-soft text-sauce" : "bg-panel text-muted"}`}>{item.icon}</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{item.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-muted">{item.description}</span></span>
            <span aria-hidden="true" className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[10px] ${goal === index ? "border-sauce bg-sauce text-black" : "border-line-strong"}`}>{goal === index ? "✓" : ""}</span>
          </button>)}
        </div>
        <div aria-live="polite" className="mt-4 rounded-xl bg-panel px-4 py-3 text-xs leading-relaxed">
          <p className="text-muted">Try asking {choice.persona}</p>
          <p className="mt-1 text-text">“{choice.prompt}”</p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">Apple’s official guidelines inform advice about your App Store app, its paywall, onboarding, store listing and marketing claims, across all personas. Checked before those replies, with a dated warning if the check fails. This helps flag risks; it cannot guarantee approval or protect an account from termination.</p>
        <p className="mt-3 text-[11px] leading-relaxed text-dim">Independent AI personas, not the real people or official company representatives. Answers can be wrong. Upload pictures or videos, or dictate a question, and keep separate chats under each persona.</p>
      </>}

      {step === 1 && <>
        <div className="mt-5 grid gap-2 sm:grid-cols-2" role="group" aria-label="Explore upload types">
          {UPLOAD_EXAMPLES.map((item, index) => <button key={item.id} aria-pressed={asset === index} onClick={() => setAsset(index)} className={`rounded-2xl border p-3.5 text-left transition ${asset === index ? "border-sauce bg-sauce-soft" : "border-line bg-panel hover:bg-panel-strong"}`}>
            <span className="block text-sm font-medium">{item.title}</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted">{item.description}</span>
          </button>)}
        </div>
        <div aria-live="polite" className="mt-4 rounded-xl bg-panel px-4 py-3 text-xs leading-relaxed">
          <p className="text-muted">Try this with {choice.persona}</p>
          <p className="mt-1 text-text">“{upload.prompt}”</p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">The asset sets the review focus. Your persona brings their area of expertise; your chat mode sets the tone. Choose Normal for constructive notes or Roast for a sharper take. Either way: <span className="text-text">what to keep, what to change and why.</span></p>
        <p className="mt-3 text-xs leading-relaxed text-muted">For onboarding, upload screenshots in the order users see them or a screen recording of the sequence. Show the first screen through activation, checkout or the paywall to get feedback on the flow, copy, friction and permission timing.</p>
        <p className="mt-3 text-[11px] leading-relaxed text-dim">Multiple pictures and 1 video per message (5 minutes / 250 MB). Pictures are resized to fit. Speech is detected and transcribed automatically when present. OpenAI and Gemini add sound and voice feedback when you send; other providers receive local level checks. Video visuals use sampled frames, so brief actions may be missed. A vision-capable model is required.</p>
      </>}

      {step === 2 && <>
        <div className="mt-5 rounded-2xl border border-sauce bg-panel p-4">
          <p className="text-sm font-semibold">In your AI assistant: MCP or skill</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">Keep your provider key out of Sauce. Your assistant retrieves public mentor research, then generates the answers under its own plan. Sauce receives the research topic you send, not your assistant’s credentials.</p>
          <button onClick={() => { finish(); router.push('/connect'); }} className="mt-3 inline-flex min-h-11 items-center rounded-xl sauce-bg px-4 py-2 text-sm font-semibold text-white">Set up MCP or download the skill →</button>
        </div>
        <div className="mt-5 rounded-2xl border border-[#684632] bg-sauce-soft p-4">
          <p className="text-sm font-semibold">On this website: a review + two follow-ups</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">Three replies per day with one mentor are included while the shared daily budget is available. Advanced settings let you connect your own provider for more replies, videos and teams. No Sauce subscription or markup. Your provider’s API pricing applies, including one reply per mentor and automatic chat titles.</p>
        </div>
        <details className="mt-4 rounded-2xl border border-line bg-panel p-4">
        <summary className="cursor-pointer text-sm font-medium">Connect an API key for website chats</summary>
        <p className="mt-5 text-xs font-medium">Choose your AI provider</p>
        <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5" role="group" aria-label="Choose an AI provider">
          {PROVIDER_ORDER.map(id => <button key={id} aria-pressed={provider === id} onClick={() => setProvider(id)} className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition ${provider === id ? "border-sauce bg-sauce-soft text-text" : "border-line bg-panel text-muted hover:bg-panel-strong"}`}>{PROVIDERS[id].label}</button>)}
        </div>
        <div className="mt-4 rounded-2xl border border-line bg-panel p-4">
          <ol className="space-y-3 text-xs leading-relaxed text-muted">
            <li className="flex gap-3"><span className="text-sauce">01</span><span>Create a dedicated key, separate from production, with only the permissions you need.<br /><a href={info.keyUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block font-medium text-text underline underline-offset-4">Get {provider === "openai" ? "an" : "a"} {info.label} API key ↗</a></span></li>
            <li className="flex gap-3"><span className="text-sauce">02</span><span>Check billing and enforced spending controls with {info.label}. An alert alone does not stop charges.</span></li>
            <li className="flex gap-3"><span className="text-sauce">03</span><span>Connect it once. Sauce receives the key over HTTPS to check models and process your requests; it stays saved in this browser until you remove it.</span></li>
          </ol>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-dim">Use an API key, not your account password. A subscription to a provider’s chat app doesn’t automatically include API access or credits. You can explore Sauce before connecting.</p>
        <a href="/trust" target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-text underline underline-offset-4">Read the key-handling review and browser checks ↗</a>
        </details>
      </>}

      {step === 3 && <>
        <p className="mt-4 text-sm leading-relaxed text-zinc-300">Voice mode is optional. You can use text chat without a Fish Audio account or key.</p>
        <ol className="mt-5 space-y-4 text-xs leading-relaxed text-muted">
          <li><span className="font-medium text-text">1. Open a chat and choose Call.</span> Your invited chat mentors join the call. Prepared founder voices are selected where available; the rest use a labeled generic AI voice. You can change any voice in setup.</li>
          <li><span className="font-medium text-text">2. Bring two keys.</span> Your AI provider generates the replies; Fish Audio speaks them. Call setup lets you choose free Local transcription or paid Fast transcription and shows estimated costs. Add your own keys in call setup. <a href={fish.keyUrl} target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Get a Fish API key ↗</a></li>
          <li><span className="font-medium text-text">3. Start when you’re ready.</span> Your microphone stays off until you start. Local mode downloads a speech model on first use. French in, French out; your selected voice stays the same.</li>
        </ol>
        <div className="mt-5 rounded-2xl border border-zinc-700 bg-[#19191d] p-4">
          <p className="text-sm font-medium">Free speech generation. Fast transcription is paid.</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{fish.billingDisclosure}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">Fish’s {fish.freeModel} API is currently free through {fish.freeThrough}, subject to fair use and its terms. Choose it in call setup. Your chat provider still charges for generating replies.</p>
          <p className="mt-3 text-xs leading-relaxed text-muted">{fish.fastCreditNotice} Choose Local transcription with S2.1 Pro Free to use voice mode without topping up Fish.</p>
          <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-text underline underline-offset-4">Add API credit on Fish ↗</a><br />
          <a href={fish.freeTierUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-text underline underline-offset-4">Current Fish free-tier terms ↗</a>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-muted">{fish.independent}</p>
        <button onClick={() => { finish(); router.push('/voice'); }} className="mt-4 text-sm font-medium text-text underline underline-offset-4">Read the voice-mode guide →</button>
        <p className="mt-3 text-[11px] leading-relaxed text-dim">AI simulation, not the real founder. Calls work on the website; MCP and the skill do not start microphone sessions.</p>
      </>}

      {step === 4 && <>
        <div className="mt-5 rounded-2xl border border-line bg-panel p-4">
          <p className="text-xs font-semibold">Saved here, on this browser</p>
          <dl className="mt-3 space-y-3 text-xs leading-relaxed text-muted">
            <div><dt className="inline font-medium text-text">Product profiles. </dt><dd className="inline">Choose Mobile app, SaaS / web or Mobile + web in My products. Save your description, website, audience and goals, or import a mobile store listing. Select that product in any mentor chat. Selected context is shared with your AI provider.</dd></div>
            <div><dt className="inline font-medium text-text">Chats & drafts. </dt><dd className="inline">Saved locally, grouped by persona. Chats are device-local, separated by signed-in account. Clearing browser data removes them.</dd></div>
            <div><dt className="inline font-medium text-text">Web research. </dt><dd className="inline">Auto lookup can check unfamiliar products and current information. One source brief is shared with all invited mentors and saved with your chat. Choose Auto, Always or Off. Search uses a connected OpenAI, Claude or Grok key, with additional provider charges; relevant question text goes to that provider and its search service.</dd></div>
            <div><dt className="inline font-medium text-text">Your API key. </dt><dd className="inline">Saved in this browser, so you stay connected. Remove it in Settings, especially on a shared computer.</dd></div>
            <div><dt className="inline font-medium text-text">Voice calls. </dt><dd className="inline">Local mode transcribes on your device. Optional Fast mode sends microphone audio to Fish and bills connected time, including mute. Transcript text goes to your AI provider; reply text and the voice reference go to Fish through Sauce. Your Fish key and uploaded voice samples clear on reload. Call transcripts stay in this browser’s chat history.</dd></div>
            <div><dt className="inline font-medium text-text">Pictures & videos. </dt><dd className="inline">Kept in memory while you’re in that chat; cleared when you leave or reload. Filenames remain in history. Video frames, audio samples, listening notes and automatic speech transcripts are prepared in memory and clear too.</dd></div>
          </dl>
        </div>
        <div className="mt-3 rounded-2xl border border-line p-4 bg-panel">
          <p className="text-xs font-semibold">When you ask a question</p>
          <div aria-label={`Your browser, through Sauce’s server, to ${info.label}`} className="mt-3 flex items-center gap-2 text-[10px] sm:text-xs">
            <span className="flex-1 rounded-lg bg-panel px-2 py-2 text-center">Your browser</span><span aria-hidden="true" className="text-sauce">→</span><span className="flex-1 rounded-lg bg-panel px-2 py-2 text-center">Sauce server</span><span aria-hidden="true" className="text-sauce">→</span><span className="flex-1 rounded-lg bg-sauce-soft px-2 py-2 text-center text-sauce">{info.label}</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">Your key and selected conversation context pass through Sauce’s server over HTTPS to your provider, including supplied pictures, video frames, transcripts and derived audio for OpenAI/Gemini sound reviews. The application does not save keys or chat contents on the server; provider SDK request logging is disabled. This still requires trusting Sauce and its hosting infrastructure.</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">Knowledge search can send a short excerpt of your current and recent questions to OpenAI to match mentor research. Sauce pays for that search. Uploads and saved product profiles are excluded. You can switch to keyword-only search in Settings.</p>
        </div>
        <details className="mt-4 text-[11px] leading-relaxed text-muted">
          <summary className="cursor-pointer rounded-lg py-1 text-text">More about privacy & voice</summary>
          <p className="mt-2">Your provider processes requests under its own data and retention policies. Hosting infrastructure may keep operational logs, such as request metadata. Composer dictation uses your browser’s speech service, which may process audio remotely. Voice calls use local transcription; Fish applies its own policies to speech-generation requests. Videos are checked for speech on your device. When speech is detected, the transcription model downloads from Hugging Face on first use; no manual transcript check is required. With OpenAI or Gemini, sending a video also sends derived audio for listening feedback in up to five 60-second parts, with additional API charges. The original video stays on your device.</p>
          <p className="mt-2">Anyone using the same browser profile can see its saved chats. Private browsing or blocked storage may prevent history and this tour preference from being saved.</p>
        </details>
        <p className="mt-4 text-xs text-muted">Your starting point: <span className="font-medium text-text">{choice.persona}</span>. You can switch anytime.</p>
      </>}
    </div>

    <footer className="shrink-0 border-t border-line bg-[#0e0e12] px-5 py-4 sm:px-8 sm:py-5">
      <div className="flex items-center gap-3">
        {step > 0 ? <button onClick={() => setStep(value => value - 1)} className="rounded-xl px-3 py-3 text-sm text-muted hover:bg-panel-strong hover:text-text">Back</button> : <span className="text-[11px] text-dim">No sign-up needed</span>}
        <button onClick={() => step < STEPS.length - 1 ? setStep(value => value + 1) : start(false)} className="ml-auto rounded-xl sauce-bg px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110">
          {step === 0 ? "What can I upload? →" : step === 1 ? "Ways to use Sauce →" : step === 2 ? "Voice mode →" : step === 3 ? "Your data →" : connected ? "Start chatting →" : "Explore Sauce →"}
        </button>
      </div>
      {step === 4 && !connected && <button onClick={() => start(true)} className="mt-3 w-full rounded-lg py-1 text-xs text-muted hover:text-text">Ready to use your provider? Connect {info.label}</button>}
    </footer>
  </dialog>;
}

export function WelcomeButton() {
  return <button onClick={openWelcome} className="rounded-full px-3 py-2 text-sm text-muted hover:text-text">Getting started</button>;
}
