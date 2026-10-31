import Link from 'next/link';
import { CallIcon } from './CallIcon';
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';

export function VoiceModeSection() {
  return <section id="voice" aria-labelledby="voice-mode-title" className="mx-auto max-w-6xl scroll-mt-8 px-4 pb-16 sm:px-6">
    <div className="grid gap-8 border-y border-zinc-800 py-10 sm:py-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
      <div><p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400"><CallIcon size={15} /> Optional · Voice mode</p>
        <h2 id="voice-mode-title" className="mt-4 text-3xl font-medium leading-tight tracking-tight sm:text-4xl">Some ideas are easier<br className="hidden sm:block" /> to say out loud.</h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">Call one AI mentor or the team in your chat. One answers by default; ask everyone to hear each perspective in turn. Prepared founder voices are selected where available, with a labeled generic voice for the rest.</p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-300">Text chat works without Fish Audio. Connect a Fish key only if you want voice calls.</p>
        <div className="mt-6 flex flex-wrap items-center gap-5"><Link href="/voice" className="rounded-full bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-900 hover:bg-white">Explore voice mode →</Link><Link href="/chat/marc-louvion" className="text-sm text-zinc-300 underline underline-offset-4 hover:text-white">Open Marc’s chat</Link></div>
        <p className="mt-4 text-xs text-zinc-500">AI simulation. Voice calls use your own chat-provider and Fish Audio keys.</p>
      </div>
      <div className="border-t border-zinc-800 pt-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-1">
        <p className="text-sm font-medium text-zinc-200">Why we recommend Fish Audio</p>
        <p className="mt-3 text-2xl font-medium tracking-tight">Free speech generation.</p>
        <p className="mt-3 text-sm leading-relaxed text-zinc-300">{fish.billingDisclosure}</p>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">{fish.freeModel} offers free API speech generation through {fish.freeThrough}, under Fish’s current terms. Your AI provider’s replies are billed separately. Fast transcription is paid: $0.36/hour connected. Add API credit to your Fish account before using Fast if your balance is empty. Local transcription with S2.1 Pro Free needs no Fish top-up.</p>
        <a href={fish.billingUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-zinc-300 underline underline-offset-4 hover:text-white">Add API credit on Fish ↗</a>
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">{fish.independent}</p>
        <a href={fish.freeTierUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-xs text-zinc-300 underline underline-offset-4 hover:text-white">Check Fish’s free-tier terms ↗</a>
      </div>
    </div>
  </section>;
}
