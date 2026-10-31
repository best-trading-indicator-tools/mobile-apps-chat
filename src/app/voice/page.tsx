import type { Metadata } from 'next';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { Avatar } from '@/components/Avatar';
import { CallIcon } from '@/components/CallIcon';
import { getFounder } from '@/lib/founders';
import { PREPARED_VOICES } from '@/lib/prepared-voices';
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';

export const metadata: Metadata = {
  title: 'Voice mode — talk with your AI mentor',
  description: 'Talk through your app with an AI mentor. Set up Fish Audio with your own API key, understand the current free speech tier, and learn how cloned voices and call privacy work.',
  alternates: { canonical: '/voice' },
};

const steps = [
  { title: 'Connect the AI provider.', description: 'Choose Call in a mentor’s chat. The first step explains the LLM key and lets you connect your provider right there. It writes the replies using the mentor’s research and your chat context. Existing connections are reused.' },
  { title: 'Connect Fish Audio.', description: 'The next step explains the separate Fish key, which turns the replies into speech. Choose S2.1 Pro Free for free speech generation under the current terms. To use Fast transcription, you also need available Fish API credit: top up in Fish if your balance is empty. Your AI provider’s charges are separate.' },
  { title: 'Meet your call team.', description: 'The host and invited chat mentors each get a prepared founder voice where available, or a labeled generic AI voice. Change a voice, upload a clear 10–30 second excerpt, or connect a Fish voice ID.' },
  { title: 'Enable the microphone.', description: 'Choose Fast for live transcription, or Local for free on-device transcription. Review the estimated costs, press Start call and allow microphone access. Your microphone stays off until you start.' },
];

export default function VoicePage() {
  const marc = getFounder('marc-louvion')!, reference = PREPARED_VOICES[marc.slug];
  return <div className="mx-auto w-full max-w-6xl px-5 pb-12 sm:px-8">
    <header className="flex flex-wrap items-center justify-between gap-4 py-7">
      <Link href="/" aria-label="Sauce home"><SauceLogo /></Link>
      <nav aria-label="Voice guide navigation" className="flex items-center gap-5 text-xs text-muted sm:text-sm">
        <a href="#setup" className="hover:text-text">Setup</a><a href="#costs" className="hover:text-text">Costs</a><Link href="/start" className="hover:text-text">Find a mentor ↗</Link>
      </nav>
    </header>
    <main>
      <section className="grid items-center gap-10 pb-16 pt-12 sm:pb-24 sm:pt-20 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20" aria-labelledby="voice-heading">
        <div>
          <p className="flex items-center gap-2.5 text-xs font-medium text-zinc-400"><CallIcon size={16} /> Optional · Voice mode</p>
          <h1 id="voice-heading" className="mt-5 text-5xl font-medium leading-[1.04] tracking-[-0.045em] sm:text-7xl">Think<br /><span className="font-serif font-normal italic">out loud.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg">Talk through your next move with one AI mentor or your whole team. Same founder research and chat context, spoken in a selected cloned voice.</p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">Ask a follow-up, interrupt, or switch from English to French. The conversation follows your language. Voice mode is optional; text chat works without Fish Audio.</p>
          <div className="mt-7 flex flex-wrap items-center gap-5"><Link href={`/chat/${marc.slug}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-100 px-5 text-sm font-medium text-zinc-900 hover:bg-white"><CallIcon size={16} /> Open Marc’s chat</Link><a href="#setup" className="text-sm text-zinc-300 underline underline-offset-4 hover:text-white">How to start a call</a></div>
          <p className="mt-4 text-xs text-zinc-500">Choose Call in the chat header. AI simulation, not a call with the real founder.</p>
        </div>
        <aside aria-label="Marc Lou voice reference" className="rounded-2xl border border-zinc-800 bg-[#111113] p-6 sm:p-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Voice reference</p>
          <div className="mt-6 flex items-center gap-4"><Avatar src={marc.avatar} name={marc.name} size={64} eager /><div><h2 className="text-xl font-medium tracking-tight">{marc.name}</h2><p className="mt-1 text-xs text-zinc-400">Original video reference</p></div></div>
          <p className="mt-6 text-sm leading-relaxed text-zinc-400">Hear the short source clip used to create Marc’s AI voice. It’s an excerpt from his video, not a generated answer.</p>
          <audio controls preload="none" src={reference.audio} aria-label="Listen to Marc Lou’s original voice reference" className="mt-5 h-10 w-full" />
          <a href={reference.source} target="_blank" rel="noreferrer" className="mt-4 inline-block text-xs text-zinc-400 underline underline-offset-4 hover:text-white">{reference.title} · {reference.interval} ↗</a>
          <p className="mt-6 border-t border-zinc-800 pt-4 text-xs leading-relaxed text-zinc-500">Prepared founder recordings are selected automatically. Where a usable recording is unavailable, a labeled generic AI voice keeps the call available. You can change any voice in setup.</p>
        </aside>
      </section>

      <section id="setup" aria-labelledby="setup-heading" className="scroll-mt-8 border-t border-zinc-800 py-12 sm:py-16">
        <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Getting connected</p><h2 id="setup-heading" className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">One step at a time.</h2>
        <ol className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{steps.map((step, index) => <li key={step.title}>
          <span className="font-mono text-xs text-zinc-500">0{index + 1}</span><h3 className="mt-4 text-lg font-medium">{step.title}</h3><p className="mt-3 text-sm leading-relaxed text-zinc-400">{step.description}</p>
          {index === 1 && <a href={fish.keyUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-zinc-200 underline underline-offset-4 hover:text-white">Get your Fish Audio API key ↗</a>}
        </li>)}</ol>
        <p className="mt-8 text-xs leading-relaxed text-zinc-500">Use a current browser with microphone support. Headphones help prevent the mentor’s audio from being picked up as your speech. You can also type during a call. Invited chat mentors join the call, up to eight people. Each has a separate voice. No Sauce account is needed.</p>
      </section>

      <section aria-labelledby="team-heading" className="border-t border-zinc-800 py-12 sm:py-16">
        <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Group calls</p>
        <h2 id="team-heading" className="mt-3 text-3xl font-medium tracking-tight">One question. The right person.</h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400">Choose Invite mentors inside the call to add people at any time, or invite them in your chat first. The host answers first. Follow-ups stay with the current mentor; say another name or select their tile to switch. Ask the whole team when you want everyone’s perspective.</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400">Use App context in the call toolbar to edit your details, switch apps or clear the selection. Changes apply to your next question. Opening these controls pauses your microphone and stops the current reply; returning restores your previous mute setting. Earlier messages keep their original context.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">{[
          ['“How should I launch?”', 'One mentor answers in their own voice.'],
          ['“Julia, what about creators?”', 'Julia answers and takes the follow-ups.'],
          ['“Everyone, review my plan.”', 'Each mentor takes a short turn. Interrupting cancels the remaining replies.'],
        ].map(([question, answer]) => <div key={question} className="border-l border-zinc-700 pl-5"><p className="text-sm font-medium">{question}</p><p className="mt-3 text-sm leading-relaxed text-zinc-400">{answer}</p></div>)}</div>
        <p className="mt-7 text-xs leading-relaxed text-zinc-500">One Fish key and one transcription session for the group. Each mentor who answers adds AI usage and, if you selected paid speech, speech usage. Setup shows estimates for one reply and the whole team.</p>
      </section>

      <section id="voices" aria-labelledby="voices-heading" className="border-t border-zinc-800 py-12 sm:py-16">
        <h2 id="voices-heading" className="text-2xl font-medium tracking-tight">{Object.keys(PREPARED_VOICES).length} founder voice references.</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400">Short excerpts from public videos and podcasts, used as references for generated speech. Other mentors use a generic AI voice until a usable reference is available. Generated replies are AI simulations, not statements by the real founders.</p>
        <details className="mt-6"><summary className="cursor-pointer text-sm text-zinc-200">Browse recordings and original sources</summary><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(PREPARED_VOICES).map(([slug, sample]) => <div key={slug} className="rounded-xl border border-zinc-800 bg-[#111113] p-4"><Link href={`/chat/${slug}`} className="text-sm font-medium">{getFounder(slug)!.name} ↗</Link><audio controls preload="none" src={sample.audio} aria-label={`${getFounder(slug)!.name} original reference`} className="mt-4 h-9 w-full" /><a href={sample.source} target="_blank" rel="noreferrer" className="mt-3 block text-xs leading-relaxed text-zinc-400 underline underline-offset-4">{sample.title} · {sample.interval} ↗</a></div>)}</div></details>
      </section>

      <section id="costs" aria-labelledby="costs-heading" className="scroll-mt-8 rounded-2xl border border-zinc-800 bg-[#111113] p-6 sm:p-9">
        <div className="grid gap-7 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div><p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Why Fish Audio?</p><h2 id="costs-heading" className="mt-3 text-3xl font-medium leading-tight tracking-tight">Free speech generation.<br />Your choice to connect.</h2><p className="mt-5 text-sm leading-relaxed text-zinc-300">{fish.independent}</p><p className="mt-3 text-sm leading-relaxed text-zinc-400">You create your own Fish account and bring your own API key. {fish.billingDisclosure}</p></div>
          <div aria-label="Voice cost breakdown" className="divide-y divide-zinc-800 text-sm">
            <div className="pb-4"><div className="flex justify-between gap-4"><h3 className="font-medium">Local transcription</h3><p className="font-medium">$0 API cost</p></div><p className="mt-2 text-xs leading-relaxed text-zinc-400">Runs on your device. Needs a first-use model download and a longer pause after you finish speaking.</p></div>
            <div className="py-4"><div className="flex justify-between gap-4"><h3 className="font-medium">Fast transcription · preview</h3><p className="font-medium">$0.36 / hour</p></div><p className="mt-2 text-xs leading-relaxed text-zinc-400">Fish transcribe-stream-1 transcribes while you speak. About $0.06 for ten minutes connected, including silence and mute; billed per second. Microphone audio goes through Sauce to Fish. Requires available Fish API credit. If your balance is empty, top up in Fish before starting; the free speech model does not pay for transcription. <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="text-zinc-200 underline underline-offset-4">Add API credit on Fish ↗</a></p></div>
            <div className="py-4"><div className="flex justify-between gap-4"><h3 className="font-medium">Fish {fish.freeModel}</h3><p className="font-medium">Currently $0</p></div><p className="mt-2 text-xs leading-relaxed text-zinc-400">Fish advertises free access through {fish.freeThrough}, subject to fair use and its terms. No latency guarantee. The offer may change.</p></div>
            <div className="py-4"><div className="flex justify-between gap-4"><h3 className="font-medium">AI mentor replies</h3><p className="text-right">Your provider’s rate</p></div><p className="mt-2 text-xs leading-relaxed text-zinc-400">Billed separately to your connected chat-provider key. Free Fish speech does not cover these model requests.</p></div>
          </div>
        </div>
        <div className="mt-5 border-t border-zinc-800 pt-5 text-xs leading-relaxed text-zinc-400"><p>Setup shows an estimated AI reply cost, and the call shows a running USD estimate for AI replies, speech and transcription. These use reported token counts when available; interrupted calls, unknown prices and account discounts can differ from the provider invoice. Paid S2.1 Pro is optional, currently $15 per million UTF-8 bytes of speech text. Sauce never automatically switches your call to the paid model. Fish’s website subscriptions and saved-voice allowances are separate from API pricing.</p><p className="mt-3">Checked {fish.checkedOn}. <a href={fish.pricingUrl} target="_blank" rel="noreferrer" className="text-zinc-200 underline underline-offset-4">Official API prices ↗</a><span className="mx-2">·</span><a href={fish.freeTierUrl} target="_blank" rel="noreferrer" className="text-zinc-200 underline underline-offset-4">Current free-tier terms ↗</a></p></div>
      </section>

      <section aria-labelledby="during-heading" className="grid gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
        <div><h2 id="during-heading" className="text-2xl font-medium tracking-tight">A conversation you control.</h2><ul className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-400"><li><strong className="font-medium text-zinc-200">Speak, then pause.</strong> Your mentor answers aloud and the reply appears as it’s spoken. Pause to hold the voice and resume from the same word. Speak again to interrupt, or choose “Let me jump in.”</li><li><strong className="font-medium text-zinc-200">Use your language.</strong> French input gets a French reply; switch languages or ask for a different one. Recognition and pronunciation can vary.</li><li><strong className="font-medium text-zinc-200">Keep the useful parts.</strong> The transcript stays in your current chat. Toggle it on or off while talking.</li><li><strong className="font-medium text-zinc-200">Leave when you’re done.</strong> Mute disables your microphone. Hang up, close the call or close the tab to end it. Fast transcription bills connected time even while muted. Connections end after about 12 minutes; start another call to continue.</li></ul></div>
        <div><h2 className="text-2xl font-medium tracking-tight">What happens to your data.</h2><div className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-400"><p>Local mode transcribes microphone speech on your device. Fast mode streams microphone audio through Sauce to Fish. Generated call audio is streamed in memory, not saved as MP3 files by Sauce. The transcript goes through Sauce to your AI provider; reply text and the selected voice reference go through Sauce to Fish Audio for speech generation.</p><p>Both API keys stay in tab memory and clear on reload. Uploaded voice clips also clear on reload. Your chat transcript and prepared-voice or Fish-ID selection are saved in this browser.</p><p>Providers apply their own processing and retention policies; Fish says free-tier requests may be used to improve model quality. Already-submitted requests may still be billed after you hang up.</p><Link href="/trust" className="inline-block text-zinc-200 underline underline-offset-4 hover:text-white">Read the full data and key guide →</Link></div></div>
      </section>

      <section aria-labelledby="questions-heading" className="border-t border-zinc-800 pt-10">
        <h2 id="questions-heading" className="text-2xl font-medium tracking-tight">A few things to know.</h2>
        <div className="mt-6 divide-y divide-zinc-800">
          <details className="py-5"><summary className="cursor-pointer text-sm font-medium">Do I have to add money to Fish?</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">Fast transcription and the paid S2.1 Pro speech model need available Fish API credit. If your API balance is empty, <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="text-zinc-200 underline underline-offset-4">add credit directly on Fish’s API Billing page ↗</a> before calling. API usage is pay as you go; no Fish subscription is required. A website subscription is separate from API billing. Local transcription plus S2.1 Pro Free works without a Fish top-up under the current free-tier terms. Your AI provider’s usage is still billed separately in either mode.</p></details>
          <details className="py-5"><summary className="cursor-pointer text-sm font-medium">Is this actually the founder on the call?</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">No. You’re talking to an AI simulation informed by public research. Cloned speech is generated, and does not mean the founder said those words, is participating, or endorses Sauce.</p></details>
          <details className="py-5"><summary className="cursor-pointer text-sm font-medium">Do I need a saved Fish voice slot for every mentor?</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">Prepared and uploaded samples use instant reference cloning: the clip is sent with each speech request, without creating a saved model in your Fish library. Each mentor can have its own selected reference. Fish’s API access, fair-use and request limits still apply.</p></details>
          <details className="py-5"><summary className="cursor-pointer text-sm font-medium">What makes a good voice reference?</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">Choose 10–30 seconds of clear speech from one speaker, without music or overlapping voices. You can trim a short audio or video recording in setup, preview it and provide the exact words. If you leave the transcript blank, Sauce transcribes the clip locally.</p></details>
          <details className="py-5"><summary className="cursor-pointer text-sm font-medium">Can I start these calls through MCP or the skill?</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-400">Voice calls and Fish-key setup work on the Sauce website. MCP and the portable skill provide mentor research to your assistant; they don’t access this browser’s microphone, voice settings or keys.</p></details>
        </div>
      </section>
    </main>
    <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6 text-xs text-zinc-500"><Link href="/" className="hover:text-white">← Back to Sauce</Link><Link href={`/chat/${marc.slug}`} className="text-zinc-300 hover:text-white">Open Marc’s chat, then choose Call ↗</Link></footer>
  </div>;
}
