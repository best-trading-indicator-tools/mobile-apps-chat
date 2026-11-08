import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { Avatar } from '@/components/Avatar';
import { CallIcon } from '@/components/CallIcon';
import { FeaturedVoiceClip, VoiceWall, type VoiceClip } from '@/components/VoiceClips';
import { getFounder, PERSONA_ROSTER, type Founder } from '@/lib/founders';
import { PREPARED_VOICES } from '@/lib/prepared-voices';
import { intervalSeconds, voiceWaveform } from '@/lib/voice-waveform';
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';

export const metadata: Metadata = {
  title: 'Voice mode — talk with your AI mentor',
  description: 'Talk through your app or SaaS with an AI mentor. Set up Fish Audio with your own API key, understand the current free speech tier, and learn how cloned voices and call privacy work.',
  alternates: { canonical: '/voice' },
};

const steps: { title: string; description: string; link?: { href: string; label: string } }[] = [
  { title: 'Connect your AI provider', description: 'Choose Call in a mentor’s chat. Pair the AI on your computer or connect a provider API key for the mentor’s replies. Existing connections are reused.' },
  { title: 'Connect Fish Audio', description: `A separate Fish key turns those replies into speech. Choose ${fish.freeModel} for free speech generation under Fish’s current terms. Fast transcription also needs available Fish API credit.`, link: { href: fish.keyUrl, label: 'Get your Fish Audio API key ↗' } },
  { title: 'Meet your call team', description: 'The host and invited mentors each get a prepared founder voice where available, or a labeled generic AI voice. Change any voice, upload a clear 10–30 second excerpt, or connect a Fish voice ID.' },
  { title: 'Start the call', description: 'Choose Fast for live transcription or Local for free on-device transcription. Review the estimated costs, press Start call and allow microphone access. Your microphone stays off until you start.' },
];

const routes = [
  {
    name: 'Free setup', summary: `Local transcription with ${fish.freeModel}`, total: '$0', unit: 'in Fish costs',
    lines: [['Transcription', 'Local, on your device', '$0'], ['Speech', `Fish ${fish.freeModel}`, 'Currently $0'], ['Mentor replies', 'Your AI provider', 'Agent plan, local model or API rate']],
    note: <>No Fish top-up needed. The first call downloads a transcription model, and replies wait for a slightly longer pause after you finish speaking.</>,
  },
  {
    name: 'Fast setup', summary: `Live transcription with ${fish.freeModel}`, total: '$0.36', unit: 'per hour connected',
    lines: [['Transcription', 'Fish transcribe-stream-1, preview', '$0.36 / hour'], ['Speech', `Fish ${fish.freeModel}`, 'Currently $0'], ['Mentor replies', 'Your AI provider', 'Agent plan, local model or API rate']],
    note: <>About $0.06 for ten minutes connected, billed per second, silence and mute included. Requires available Fish API credit: the free speech model does not pay for transcription. Microphone audio goes through Sauce to Fish. <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="text-zinc-200 underline underline-offset-4 hover:text-white">Add API credit on Fish ↗</a></>,
  },
];

const controls: { icon: ReactNode; title: string; description: string }[] = [
  { icon: <CallIcon name="pause" size={18} />, title: 'Pause and resume', description: 'Hold the mentor’s voice and resume from the same word.' },
  { icon: <CallIcon name="mic" size={18} />, title: 'Jump in', description: 'Speak again to interrupt, or choose “Let me jump in.”' },
  { icon: <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></svg>, title: 'Use your language', description: 'French input gets a French reply. Switch languages or ask for another one. Recognition and pronunciation can vary.' },
  { icon: <CallIcon name="captions" size={18} />, title: 'Keep the transcript', description: 'Open web sources, share a reply or turn advice into a test. Replies stay in your chat. Toggle the transcript on or off while talking.' },
  { icon: <CallIcon name="mute" size={18} />, title: 'Mute', description: 'Turns your microphone off. Fast transcription still bills connected time while muted.' },
  { icon: <CallIcon name="hangup" size={18} />, title: 'Hang up', description: 'Hang up, close the call or close the tab to end it. Connections end after about 12 minutes; start another call to continue.' },
];

const stays = [
  'Provider and Fish API keys you save in this browser; optional computer pairing is scoped to this tab',
  'Uploaded voice clips, cleared on reload',
  'Your chat transcript and prepared-voice or Fish-ID selection, saved in this browser',
  'Local mode speech recognition, which runs on your device',
];
const travels = [
  'Fast mode: microphone audio, through Sauce to Fish',
  'Your transcript goes to Sauce for mentor research. Model requests use the paired agent on your computer or the connected provider API.',
  'Reply text and the selected voice reference, through Sauce to Fish Audio',
  'Generated call audio, streamed in memory and never saved as MP3 files by Sauce',
];

const faqs: [string, ReactNode][] = [
  ['Do I have to add money to Fish?', <>Fast transcription and the paid S2.1 Pro speech model need available Fish API credit. If your API balance is empty, <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="text-zinc-200 underline underline-offset-4 hover:text-white">add credit on Fish’s API Billing page ↗</a> before calling. API usage is pay as you go; no Fish subscription is required, and a website subscription is separate from API billing. Local transcription plus {fish.freeModel} works without a top-up under the current free-tier terms. Your AI provider’s usage is billed separately either way.</>],
  ['Is this actually the founder on the call?', <>No. You’re talking to an AI simulation informed by public research. Cloned speech is generated, and does not mean the founder said those words, is participating, or endorses Sauce.</>],
  ['Do I need a saved Fish voice slot for every mentor?', <>No. Prepared and uploaded samples use instant reference cloning: the clip is sent with each speech request, without creating a saved model in your Fish library. Each mentor can have its own reference. Fish’s API access, fair-use and request limits still apply.</>],
  ['What makes a good voice reference?', <>10–30 seconds of clear speech from one speaker, without music or overlapping voices. You can trim a short audio or video recording in setup, preview it and provide the exact words. If you leave the transcript blank, Sauce transcribes the clip locally.</>],
  ['Can I start these calls through MCP or the skill?', <>Voice calls and Fish-key setup work on the Sauce website. MCP and the portable skill provide mentor research to your assistant; they don’t access this browser’s microphone, voice settings or keys.</>],
];

async function voiceClip(founder: Founder, bars: number): Promise<VoiceClip> {
  const sample = PREPARED_VOICES[founder.slug], waveform = await voiceWaveform(sample.audio, bars);
  return {
    slug: founder.slug, name: founder.name, headline: founder.headline, avatar: founder.avatar,
    audio: sample.audio, source: sample.source, show: sample.title.split(' — ')[0],
    startsAt: sample.interval.split('–')[0].replace(/\.\d+$/, ''),
    peaks: waveform?.peaks ?? Array(bars).fill(0.3), seconds: waveform?.seconds ?? intervalSeconds(sample.interval),
  };
}

const sectionHeading = 'font-serif text-[40px] font-normal leading-[1.02] tracking-[-0.02em] sm:text-[56px]';
const card = 'rounded-3xl border border-[#1f1f24] bg-[#0f0f12]';

export default async function VoicePage() {
  const marc = getFounder('marc-louvion')!, julia = getFounder('julia-pintar')!, nikita = getFounder('nikita-bier')!;
  const reference = PREPARED_VOICES[marc.slug];
  const [featured, ...wall] = await Promise.all([voiceClip(marc, 52), ...PERSONA_ROSTER.filter(founder => PREPARED_VOICES[founder.slug]).map(founder => voiceClip(founder, 30))]);
  const exchanges = [
    { ask: 'How should I launch?', who: [marc], answer: 'One mentor answers in their own voice.' },
    { ask: 'Julia, what about creators?', who: [julia], answer: 'Julia answers and takes the follow-ups.' },
    { ask: 'Everyone, review my plan.', who: [marc, julia, nikita], answer: 'Each mentor takes a short turn. Interrupting cancels the remaining replies.' },
  ];
  return <div className="mx-auto w-full max-w-6xl px-5 pb-12 sm:px-8">
    <header className="flex flex-wrap items-center justify-between gap-4 py-7">
      <Link href="/" aria-label="Sauce home"><SauceLogo /></Link>
      <nav aria-label="Voice guide navigation" className="flex items-center gap-5 text-xs text-zinc-400 sm:text-sm">
        <a href="#voices" className="hover:text-white">Voices</a><a href="#setup" className="hover:text-white">Setup</a><a href="#costs" className="hover:text-white">Costs</a><Link href="/start" className="hidden hover:text-white sm:inline">Find a mentor</Link>
      </nav>
    </header>

    <main>
      <section className="grid items-center gap-14 pb-24 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-32" aria-labelledby="voice-heading">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#26262c] bg-[#0f0f12] py-1.5 pl-3 pr-3.5 text-xs text-zinc-300"><CallIcon size={14} /> Voice mode</p>
          <h1 id="voice-heading" className="mt-8 text-[64px] font-medium leading-[0.95] tracking-[-0.055em] sm:text-[104px]">Think<br /><span className="font-serif font-normal italic tracking-[-0.03em]">out loud.</span></h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-zinc-300">Talk through your next move with one AI mentor or your whole team. Same founder research and chat context, spoken in a cloned voice.</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-500">Ask a follow-up, interrupt, or switch from English to French. Voice mode is optional; text chat works without Fish Audio.</p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link href={`/chat/${marc.slug}`} className="inline-flex h-12 items-center gap-2.5 rounded-full bg-zinc-100 px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"><CallIcon size={16} /> Open Marc’s chat</Link>
            <a href="#setup" className="text-sm text-zinc-300 underline decoration-zinc-600 underline-offset-4 hover:text-white hover:decoration-zinc-300">How to start a call</a>
          </div>
          <p className="mt-5 text-xs text-zinc-500">Choose Call in the chat header. AI simulation, not a call with the real founder.</p>
        </div>
        <aside aria-label={`${marc.name} voice reference`} className={`${card} min-w-0 p-5 sm:p-8`}>
          <FeaturedVoiceClip clip={featured} transcript={reference.transcript} />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#1a1a1f] pt-5 text-xs text-zinc-500">
            <p>The original clip used for Marc’s AI voice, not a generated answer.</p>
            <a href={reference.source} target="_blank" rel="noreferrer" className="text-zinc-400 underline decoration-zinc-700 underline-offset-4 hover:text-white">{featured.show}, {featured.startsAt} ↗</a>
          </div>
        </aside>
      </section>

      <section id="voices" aria-labelledby="voices-heading" className="scroll-mt-8 border-t border-[#18181c] py-20 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-16">
          <h2 id="voices-heading" className={sectionHeading}>{wall.length} founders,<br />in their own voices.</h2>
          <p className="max-w-lg text-[15px] leading-relaxed text-zinc-400">Tap a founder to hear the short public excerpt their AI voice is cloned from. Prepared recordings are selected automatically; other mentors use a labeled generic AI voice. Generated replies are AI simulations, not statements by the real founders.</p>
        </div>
        <div className="mt-12"><VoiceWall clips={wall} initial={12} /></div>
      </section>

      <section id="setup" aria-labelledby="setup-heading" className="scroll-mt-8 border-t border-[#18181c] py-20 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-16">
          <h2 id="setup-heading" className={sectionHeading}>On a call in<br />four steps.</h2>
          <p className="max-w-lg text-[15px] leading-relaxed text-zinc-400">Everything happens inside the chat. No Sauce account needed: you bring your own AI provider and Fish Audio keys, and setup walks through each one.</p>
        </div>
        <ol className="mt-14 grid gap-10 lg:grid-cols-4 lg:gap-8">{steps.map((step, index) => <li key={step.title} className="relative pl-14 lg:pl-0">
          <div className="absolute left-0 top-0 lg:static lg:flex lg:items-center lg:gap-4">
            <span className="grid size-9 place-items-center rounded-full border border-[#2c2c33] bg-[#0f0f12] text-sm tabular-nums text-zinc-200">{index + 1}</span>
            {index < steps.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-[#26262c] lg:block" />}
          </div>
          {index < steps.length - 1 && <span aria-hidden="true" className="absolute -bottom-8 left-[17.5px] top-12 w-px bg-[#26262c] lg:hidden" />}
          <h3 className="pt-1.5 text-base font-medium text-zinc-100 lg:mt-7 lg:pt-0">{step.title}</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{step.description}</p>
          {step.link && <a href={step.link.href} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-zinc-200 underline decoration-zinc-600 underline-offset-4 hover:text-white">{step.link.label}</a>}
        </li>)}</ol>
        <p className="mt-14 max-w-3xl text-xs leading-relaxed text-zinc-500">Use a current browser with microphone support. Headphones keep the mentor’s audio from being picked up as your speech. You can also type during a call. Invited chat mentors join the call, up to eight people, each with a separate voice.</p>
      </section>

      <section aria-labelledby="team-heading" className="grid gap-12 border-t border-[#18181c] py-20 sm:py-28 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <h2 id="team-heading" className={sectionHeading}>One question.<br />The right person.</h2>
          <p className="mt-7 max-w-md text-[15px] leading-relaxed text-zinc-400">Choose Invite mentors inside the call to add people at any time, or invite them in your chat first. The host answers first. Follow-ups stay with the current mentor; say another name or select their tile to switch.</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-500">Product context in the call toolbar lets you edit your details, switch products or clear the selection. Changes apply to your next question. Opening it pauses your microphone and stops the current reply; returning restores your previous mute setting.</p>
        </div>
        <div>
          <div className={`${card} p-2 sm:p-3`}>{exchanges.map(exchange => <div key={exchange.ask} className="p-4 sm:p-5 [&+&]:border-t [&+&]:border-[#1a1a1f]">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-zinc-100 px-4 py-2.5 text-sm text-zinc-900">{exchange.ask}</p>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex shrink-0 -space-x-2.5">{exchange.who.map(person => <Avatar key={person.slug} src={person.avatar} name={person.name} size={34} className="ring-[3px] ring-[#0f0f12]" />)}</span>
              <p className="text-sm leading-snug text-zinc-400">{exchange.answer}</p>
            </div>
          </div>)}</div>
          <p className="mt-5 text-xs leading-relaxed text-zinc-500">One Fish key and one transcription session for the group. Each mentor who answers adds AI usage and, if you selected paid speech, speech usage. Setup shows estimates for one reply and the whole team.</p>
        </div>
      </section>

      <section id="costs" aria-labelledby="costs-heading" className="scroll-mt-8 border-t border-[#18181c] py-20 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-16">
          <h2 id="costs-heading" className={sectionHeading}>What a call<br />costs you.</h2>
          <p className="max-w-lg text-[15px] leading-relaxed text-zinc-400">You create your own Fish account and bring your own API key. {fish.billingDisclosure} Your AI provider bills its replies separately.</p>
        </div>
        <div className="mt-14 grid gap-4 lg:grid-cols-2">{routes.map(route => <article key={route.name} aria-labelledby={`${route.name}-heading`} className={`${card} flex flex-col p-6 sm:p-8`}>
          <h3 id={`${route.name}-heading`} className="text-lg font-medium tracking-tight">{route.name}</h3>
          <p className="mt-1 text-sm text-zinc-500">{route.summary}</p>
          <p className="mt-8 flex items-baseline gap-3"><span className="text-[56px] font-medium leading-none tracking-[-0.05em] tabular-nums">{route.total}</span><span className="text-sm text-zinc-500">{route.unit}</span></p>
          <dl className="mt-8 divide-y divide-[#1a1a1f] border-y border-[#1a1a1f] text-sm">{route.lines.map(([label, detail, price]) => <div key={label} className="flex items-start justify-between gap-4 py-3.5">
            <dt><span className="text-zinc-200">{label}</span><span className="mt-0.5 block text-xs text-zinc-500">{detail}</span></dt>
            <dd className="text-right tabular-nums text-zinc-200">{price}</dd>
          </div>)}</dl>
          <p className="mt-6 text-xs leading-relaxed text-zinc-400">{route.note}</p>
        </article>)}</div>
        <div className="mt-10 grid gap-6 text-xs leading-relaxed text-zinc-500 lg:grid-cols-2 lg:gap-16">
          <p>Fish advertises free {fish.freeModel} access through {fish.freeThrough}, subject to fair use and its terms, with no latency guarantee. The offer may change. Paid S2.1 Pro is optional, currently $15 per million UTF-8 bytes of speech text, and Sauce never switches your call to it automatically. Fish’s website subscriptions and saved-voice allowances are separate from API pricing.</p>
          <p>Setup shows an estimated AI reply cost, and the call shows a running USD estimate for replies, speech and transcription, using reported token counts when available. Interrupted calls, unknown prices and account discounts can differ from the provider invoice. {fish.independent}</p>
        </div>
        <p className="mt-5 text-xs text-zinc-500">Checked {fish.checkedOn}. <a href={fish.pricingUrl} target="_blank" rel="noreferrer" className="text-zinc-300 underline decoration-zinc-700 underline-offset-4 hover:text-white">Official API prices ↗</a><span className="mx-3 text-zinc-700">/</span><a href={fish.freeTierUrl} target="_blank" rel="noreferrer" className="text-zinc-300 underline decoration-zinc-700 underline-offset-4 hover:text-white">Current free-tier terms ↗</a></p>
      </section>

      <section aria-labelledby="during-heading" className="border-t border-[#18181c] py-20 sm:py-28">
        <h2 id="during-heading" className={sectionHeading}>A conversation<br />you control.</h2>
        <ul className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-[#1f1f24] bg-[#1f1f24] sm:grid-cols-2 lg:grid-cols-3">{controls.map(control => <li key={control.title} className="bg-[#0f0f12] p-6 sm:p-7">
          <span className="grid size-10 place-items-center rounded-xl border border-[#2c2c33] bg-[#16161a] text-zinc-200">{control.icon}</span>
          <h3 className="mt-5 text-[15px] font-medium text-zinc-100">{control.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{control.description}</p>
        </li>)}</ul>
      </section>

      <section aria-labelledby="data-heading" className="grid gap-12 border-t border-[#18181c] py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 id="data-heading" className={sectionHeading}>Where your<br />data goes.</h2>
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-zinc-500">Providers apply their own processing and retention policies; Fish says free-tier requests may be used to improve model quality. Already-submitted requests may still be billed after you hang up.</p>
          <Link href="/trust" className="mt-6 inline-block text-sm text-zinc-200 underline decoration-zinc-600 underline-offset-4 hover:text-white">Read the full data and key guide</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">{[{ title: 'Stays in this browser', items: stays }, { title: 'Passes through Sauce', items: travels }].map(({ title, items }) => <div key={title} className={`${card} p-6 sm:p-7`}>
          <h3 className="text-[15px] font-medium text-zinc-100">{title}</h3>
          <ul className="mt-5 space-y-3.5">{items.map(item => <li key={item} className="flex gap-3 text-sm leading-relaxed text-zinc-400"><span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-zinc-500" />{item}</li>)}</ul>
        </div>)}</div>
      </section>

      <section aria-labelledby="questions-heading" className="grid gap-10 border-t border-[#18181c] py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <h2 id="questions-heading" className={sectionHeading}>A few things<br />to know.</h2>
        <div className="divide-y divide-[#1f1f24] border-y border-[#1f1f24]">{faqs.map(([question, answer]) => <details key={question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] font-medium text-zinc-100 hover:text-white [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border border-[#2c2c33] text-zinc-400 transition-transform duration-200 group-open:rotate-45"><svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 1.5v9M1.5 6h9" /></svg></span>
          </summary>
          <p className="max-w-2xl pb-6 pr-12 text-sm leading-relaxed text-zinc-400">{answer}</p>
        </details>)}</div>
      </section>

      <section aria-labelledby="closing-heading" className={`${card} px-6 py-16 text-center sm:py-24`}>
        <div className="flex justify-center -space-x-3">{wall.slice(0, 7).map(clip => <Avatar key={clip.slug} src={clip.avatar} name={clip.name} size={44} className="ring-4 ring-[#0f0f12]" />)}</div>
        <h2 id="closing-heading" className="mx-auto mt-9 max-w-2xl text-5xl font-medium leading-[0.98] tracking-[-0.05em] sm:text-7xl">Pick a mentor.<br /><span className="font-serif font-normal italic tracking-[-0.03em]">Press Call.</span></h2>
        <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-zinc-400">Open any mentor’s chat and choose Call in the header. AI simulation, not a call with the real founder.</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
          <Link href={`/chat/${marc.slug}`} className="inline-flex h-12 items-center gap-2.5 rounded-full bg-zinc-100 px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"><CallIcon size={16} /> Open Marc’s chat</Link>
          <Link href="/start" className="text-sm text-zinc-300 underline decoration-zinc-600 underline-offset-4 hover:text-white hover:decoration-zinc-300">Find a mentor for your problem</Link>
        </div>
      </section>
    </main>

    <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#18181c] pt-6 text-xs text-zinc-500"><Link href="/" className="hover:text-white">← Back to Sauce</Link><Link href="/trust" className="hover:text-white">Data and keys</Link></footer>
  </div>;
}
