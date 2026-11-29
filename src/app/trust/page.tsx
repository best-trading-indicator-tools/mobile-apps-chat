import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import Link from 'next/link';
import { KeyJourney } from '@/components/seo/SecurityDiagrams';

export const metadata: Metadata = {
  title: 'Your API key: the route, controls and checks',
  description: 'Try Sauce without a provider key. See how website keys are handled, what you can verify, and the limits of our application review.',
};

const flow = [
  ['Your browser', 'Saves the key in this browser’s storage until you remove it, so reloads and new tabs stay connected. It is kept apart from saved settings and chat history.'],
  ['Sauce’s server', 'Receives the key over HTTPS and uses it to authenticate requests to the selected provider. Our application does not save the raw key or deliberately log request contents.'],
  ['Your AI provider', 'Receives the request and bills your account. Provider retention, usage and access policies apply. Sauce does not set or guarantee your spending cap.'],
];
const controls = [
  ['Separate key storage', 'Keys are saved in their own browser storage entry, never in cookies, chat history or the preferences record. Saved settings keep provider/model preferences with empty credential fields. Old saved credentials are discarded. Closing an unfinished connection check cancels it.'],
  ['Fixed provider destinations', 'Provider calls use explicit HTTPS API hosts. The transport rejects other origins and redirects, so SDK endpoint environment overrides cannot reroute a key.'],
  ['Separate credentials and prompts', 'Keys travel in authentication headers, not request URLs or model prompts. Provider SDK logging is disabled. Public errors use generic messages rather than raw provider errors.'],
  ['Bounded browser requests', 'Website key endpoints reject cross-origin browser requests. Responses are marked no-store, including model-check errors. Request sizes and model choices are bounded.'],
];
const storage = [
  ['Optional account and product sync', 'Sign-in uses Google or an email link/code, with Supabase and essential HTTP-only session cookies. Google shares your basic account identity (name, email and profile picture); Sauce does not request access to Gmail, Drive or Calendar. Signed-in product profiles, selected public listing references and test records are stored privately in Supabase, with a local device copy. Guest products are uploaded only when you choose Import my products. You can sync individual chats, including drafts and call transcripts. Provider keys stay on the device. Stopping chat sync removes its private cloud copy. Working drafts are part of the saved product. A private calendar subscription can include opted-in test titles, review dates and Workspace links. Revoke it in Workspace. Deleting a product marks it deleted for sync; retained records and pictures require operator cleanup.'],
  ['Saved test pictures', 'Before/after pictures you explicitly save are compressed and stored in private Supabase storage with short-lived access links. Review with mentors prepares these pictures in an unsent draft. Sending shares them and selected product/test context with the model provider. You can remove saved pictures in My workspace.'],
  ['Optional assistant connection', 'The workspace OAuth connection can list your product names and save a selected planned test when requested. It stores the chosen fields and original advice you choose to transfer, not a full conversation. It cannot read your private product notes, existing tests, pictures, website chats, keys or billing records. Revoke a connection in My workspace; issued access tokens may remain valid until expiry.'],
  ['Voice calls and cloned voices', 'Local mode transcribes microphone speech on your device with Whisper and Silero. Speech model files download from Hugging Face; microphone audio is not sent there. Optional Fast mode streams microphone audio through Sauce to Fish transcribe-stream-1. Fast transcription is billed by connected time, including silence and mute. Generated call audio is streamed in memory, not saved as MP3 files by Sauce. Transcript text goes to your selected AI provider and mentor reply text goes through Sauce to Fish Audio. Instant cloning sends a selected reference clip and its transcript to Fish with each spoken request; uploaded clips stay in tab memory, and prepared samples are served by Sauce. Fish keys are saved in this browser until you disconnect them. Prepared voice selections and existing Fish voice IDs are saved on your device; uploaded samples clear on reload. Call transcripts use normal chat history. Closing the tab, hanging up or leaving the call in a background tab for 10 minutes stops microphone tracks, Fish streaming connections and pending local playback. Already-submitted provider requests may still incur charges. Fish’s processing and retention policies apply.'],
  ['Paired computer', 'The website sends the conversation to Sauce to prepare the mentor’s public research. Your browser then sends the brief directly to the Sauce Connect process on this computer. The local agent handles its own sign-in and billing. A short-lived pairing permission stays in this browser tab and stops working when the connector exits. Local DeepSeek uses Ollama.'],
  ['Provider keys', 'This browser’s storage, until you remove the key, and request-processing memory. Anyone using this browser profile can use a saved key, so remove it on a shared computer. Not written to cookies, the application database or application logs. Removing a key here does not revoke it at the provider. Already-sent requests may finish.'],
  ['Chats and drafts', 'Saved in your browser profile, separated by signed-in account. Optional chat sync saves an account-private copy of your selected conversation text and unsent draft. Relevant selected context is sent to your provider when used. Anyone with access to this browser profile may see it. Deleting local history does not erase provider-side records.'],
  ['Images and video', 'Media is prepared in memory. Pictures, sampled frames and transcripts are sent for review; OpenAI/Gemini sound review also sends derived audio. The original video is processed locally. Attachment names and replies that discuss the content can remain in saved history.'],
  ['Visuals in mentor replies', 'Diagrams and charts render locally without another model call. YouTube preview thumbnails load from YouTube; clicking Play loads its privacy-enhanced player and sends the Sauce site origin. External image references display automatically from their source host when they approach the viewport, without sending a referrer. Cited X posts display inside the chat automatically as they approach the viewport. Sauce requests the public post ID, without your chat or provider key, and caches successful public previews for up to five minutes. Photos and videos then load directly from X’s media hosts; no X widget script runs in your chat. Long posts may be truncated; unavailable posts show an in-chat retry option. These hosts receive normal browser connection data, not your provider key. Their policies apply.'],
  ['Mentor research search', 'When enabled, a short excerpt of current/recent questions goes to OpenAI using Sauce’s key, even when chat uses another provider. Uploads and saved profile fields are excluded. Query vectors may be reused in server memory. Switch to keyword search in Settings to avoid this request.'],
  ['Web lookup and chat titles', 'Web lookup sends relevant question text and selected public app identifiers to a connected search provider. Titles use a short conversation excerpt. These can incur API charges. Web lookup can be switched off.'],
  ['Usage counts', 'DataFast counts website visits in real time in cookieless mode. It records the first text or voice message in each new chat as a chat start, with the host mentor’s public profile name, text/voice channel and entry route. For website text chats, it also counts the first completed reply, a submitted follow-up, failed mentor requests and attempts that need an AI connection, using fixed entry and free/connected labels. Local browser receipts prevent repeat milestone counts; message text and private chat IDs are not sent to DataFast. When you start a sponsor checkout, we pass the available DataFast visitor and session IDs to Stripe so a payment can be linked to the visit that brought you here. Page URLs include the path and any utm_ campaign tags. Vercel Web Analytics counts page views and named product events without cookies, including which persona and mode received a message, free roasts, connected providers, mentor matches, MCP tool names, skill downloads and sponsor cards shown or opened. Sponsored footers returned through MCP/HTTP are counted separately as delivered to the host, by public campaign ID and transport. Sauce cannot confirm whether another assistant displayed them. The public stats page shows aggregate website text chat starts, mentor usage, modes, team sizes, mentor pairings and 24-hour follow-ups. Your browser remembers which pairs and follow-ups it has counted in each chat. Sauce excludes message text, keys, uploads, app names and chat IDs from these counts.'],
  ['Bot traffic', 'When a recognized crawler requests a page, Sauce sends DataFast the page path, crawler user agent and source IP so DataFast can verify the crawler. Query strings, referrers and cookies are excluded.'],
  ['Abuse controls and infrastructure', 'Free-roast and research-search counters persist keyed hashes derived from network/key identifiers, not raw provider keys or message text. Hosting and bot-protection services process operational data. Their configuration and retention are outside this application-code review.'],
];

export default function TrustPage() {
  return <><SiteHeader /><div className="mx-auto w-full max-w-4xl px-5 pb-16 sm:px-8">
    <main>
      <Link href="/security" className="mt-6 inline-flex rounded-full border border-line bg-panel px-3 py-2 text-xs text-muted hover:text-text">Short version: Security & privacy ↗</Link>
      <div className="max-w-2xl pb-9 pt-6 sm:pt-10">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">A clear choice, before you connect</p>
        <h1 className="text-[38px] font-semibold leading-[1.08] tracking-tight sm:text-6xl">Try the sauce.<br /><span className="font-serif font-normal italic sauce-text">Keep control of your key.</span></h1>
        <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">You don’t need to hand over a provider key to try Sauce. If you choose website chats with your own key, you should know where it goes and what you’re trusting.</p>
      </div>

      <section aria-label="Ways to use Sauce" className="grid gap-4 sm:grid-cols-2">
        <Link href="/chat/jesse-venticinque?mode=roast" className="rounded-3xl border border-[#684632] bg-sauce-soft p-6 transition hover:border-sauce">
          <p className="text-xs font-medium text-sauce">No provider key needed</p><h2 className="mt-2 text-xl font-semibold">Get my app roasted ↗</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">An initial reply and two follow-ups per visitor per day with one mentor, paid for by Sauce through OpenAI. A shared daily budget and abuse limits apply.</p>
        </Link>
        <Link href="/connect" className="rounded-3xl border border-line bg-panel p-6 transition hover:border-line-strong">
          <p className="text-xs font-medium text-sauce">Keep your provider key out of Sauce</p><h2 className="mt-2 text-xl font-semibold">Use MCP or the skill ↗</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">Your assistant fetches public mentor research and generates the answer. Sauce receives the research topic, not your provider credentials. Your assistant’s plan and policies apply.</p>
        </Link>
      </section>

      <section aria-labelledby="flow" className="mt-8 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="flow" className="text-2xl font-semibold tracking-tight">If you connect a key on the website</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">This is a server-proxied connection. Sauce’s server can access the key while handling a request. HTTPS protects transport; it does not hide the key from Sauce.</p>
        <div className="-mx-3 sm:-mx-5"><KeyJourney /></div>
        <ol className="mt-6 grid gap-3 md:grid-cols-3">
          {flow.map(([label, detail], i) => <li key={label} className="rounded-2xl border border-line-strong bg-bg p-5">
            <p className="font-mono text-[11px] text-dim">0{i + 1}{i < flow.length - 1 ? ' →' : ''}</p>
            <p className="mt-2 font-semibold">{label}</p><p className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>
          </li>)}
        </ol>
        <p className="mt-5 text-sm leading-relaxed text-muted">Connecting checks available models. When you enable backup providers, an exhausted credit balance can send the conversation to your next configured, compatible provider. Its API charges apply. Later requests can include mentor replies, matching mentors, automatic titles, web lookup and sound reviews. Each mentor produces a separate reply. Removing the key from Settings deletes it from this browser and stops future use; revoke it with the provider to disable the credential itself.</p>
      </section>

      <section id="limits" aria-labelledby="limit-heading" className="mt-5 scroll-mt-6 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="limit-heading" className="text-2xl font-semibold tracking-tight">Reduce what a key can access or spend</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted">
          <li><span className="font-medium text-text">Create a dedicated key.</span> Keep production keys and sensitive production resources separate. Restrict permissions and model access where your provider supports it.</li>
          <li><span className="font-medium text-text">Choose an enforced limit, not just an alert.</span> Check your provider’s current controls and watch usage. An email notification does not stop requests. Even enforced limits can have a reporting or enforcement delay.</li>
          <li><span className="font-medium text-text">Revoke the key when finished.</span> Removing it from Sauce clears local access; it does not delete the key at your provider or reverse incurred charges.</li>
        </ol>
        <div className="mt-5 grid gap-4 text-xs leading-relaxed text-muted sm:grid-cols-2">
          <p><span className="font-medium text-text">OpenAI:</span> project/organization spend alerts and hard limits are different controls. Enable the hard-limit option if you want enforcement; recorded spend can slightly exceed it. <a href="https://developers.openai.com/api/docs/guides/spend-limits" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Official spend controls ↗</a></p>
          <p><span className="font-medium text-text">Claude:</span> use a dedicated workspace-scoped key and configure its spend limits. Check which controls your workspace supports. <a href="https://platform.claude.com/docs/en/manage-claude/workspaces" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Official workspace controls ↗</a></p>
        </div>
      </section>

      <section id="review" aria-labelledby="review-heading" className="mt-5 scroll-mt-6 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Application review · October 30, 2026</p>
        <h2 id="review-heading" className="mt-2 text-2xl font-semibold tracking-tight">What the implementation checks</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">This is Sauce’s own code review with automated checks using synthetic credentials. It is not an independent security audit or proof of the hosting provider’s behavior.</p>
        <dl className="mt-5 divide-y divide-line">
          {controls.map(([label, detail]) => <div key={label} className="py-4"><dt className="font-medium">{label}</dt><dd className="mt-1.5 text-sm leading-relaxed text-muted">{detail}</dd></div>)}
        </dl>
        <details className="mt-4 rounded-2xl border border-line bg-bg p-4 text-sm leading-relaxed text-muted">
          <summary className="cursor-pointer font-medium text-text">Technical scope of the checks</summary>
          <p className="mt-3">The regression suite exercises model validation across all five providers, destination restrictions, disabled SDK logging, safe error responses, cancellation, storage exclusions, cross-origin rejection and the credential-free MCP path. Transport checks use mocked provider responses; they do not spend on an API account.</p>
          <p className="mt-3">Website endpoints reviewed: model checks, chat, chat titles, mentor matching, web lookup and audio review. Supported provider hosts: api.openai.com, api.anthropic.com, api.deepseek.com, generativelanguage.googleapis.com and api.x.ai.</p>
          <p className="mt-3">A request’s key is not part of the mentor prompt. This does not protect a secret that you type into a chat yourself. Provider-side storage settings do not override the provider’s retention policies. Browser extensions, compromised devices, deployment changes and infrastructure logging remain outside these tests.</p>
        </details>
      </section>

      <section id="verify" aria-labelledby="verify-heading" className="mt-5 scroll-mt-6 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="verify-heading" className="text-2xl font-semibold tracking-tight">Checks you can make in your browser</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted">
          <li><span className="font-medium text-text">Inspect the connection request.</span> In Developer Tools → Network, connecting calls <code>/api/models</code>. The key is an Authorization header, not a URL parameter or a JSON field. A model check does not generate a chat answer.</li>
          <li><span className="font-medium text-text">Inspect saved settings.</span> In Application → Local Storage, <code>sauce.settings.v1</code> saves preferences with empty <code>keys</code> and <code>searchAccess</code> objects. The actual key should not be in Local Storage, Session Storage or cookies.</li>
          <li><span className="font-medium text-text">Reload.</span> The provider must be connected again. You can also remove its key in Settings, then inspect usage and revoke it in the provider’s dashboard.</li>
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-muted">Network headers contain your key: don’t share a HAR export or an unredacted screenshot. These checks verify browser behavior. They cannot independently prove what happens on a remote server. Use MCP or the skill if you prefer not to send Sauce a provider key.</p>
      </section>

      <section aria-labelledby="stored" className="mt-5 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="stored" className="text-2xl font-semibold tracking-tight">Other data that matters</h2>
        <dl className="mt-5 divide-y divide-line">
          {storage.map(([what, where]) => <div key={what} className="grid gap-2 py-4 sm:grid-cols-[1fr_2fr] sm:gap-6"><dt className="font-medium">{what}</dt><dd className="text-sm leading-relaxed text-muted">{where}</dd></div>)}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">Auto dictation downloads a multilingual speech model and transcribes recordings on your device. Selecting a specific language uses your browser’s speech service when available. That service may process audio remotely. Video transcription runs locally after downloading a model on first use. The promises here concern API keys entered in Settings and the application paths reviewed; they do not cover a key pasted into ordinary chat text.</p>
      </section>

      <section id="images" aria-labelledby="images-heading" className="mt-5 scroll-mt-6 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="images-heading" className="text-2xl font-semibold tracking-tight">Images and credits</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">Field-note covers and site graphics are made by GimmeTheSauce, © GimmeTheSauce, all rights reserved. To reuse one, ask <a href="https://x.com/david_attisaas" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">@david_attisaas ↗</a> and credit GimmeTheSauce with a link to the page it came from.</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">Paywall and pricing-page screenshots show other companies’ products. Their designs and names belong to those companies; they appear here, credited and linked to their source, for comparison and commentary. GimmeTheSauce does not license them: ask the owner to reuse one.</p>
      </section>

      <section aria-labelledby="who" className="mt-5 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="who" className="text-2xl font-semibold tracking-tight">Built by David Attias</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">Questions about a request or something that looks wrong? Contact <a href="https://x.com/david_attisaas" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">@david_attisaas ↗</a>. Send the request path and time, with credentials and private content removed.</p>
      </section>
    </main>
  </div><SiteFooter /></>;
}
