'use client';

// Every roast runs on the visitor's own AI: their paired ChatGPT, Claude or Grok plan (Sauce Connect) or their
// API key. Sauce has no house model (Dave, 29 November 2026).
// Only connections that can do the job are offered: screenshot and video roasts need a model that reads pictures.
import type { ImageAttachment } from '@/lib/chat-types';
import { supportsImages } from '@/lib/chat-types';
import { deviceRoastReply } from '@/lib/device-connection';
import { PROVIDERS } from '@/lib/provider-catalog';
import { getSettings, openSettings, useSettings, type Settings } from '@/components/settings-store';

export type RoastVia = 'key' | 'device';
export type RoastNeeds = 'images' | 'text';
type Reply = { ok: boolean; status: number; data: Record<string, unknown> };

/** What the visitor already has, and whether it fits this roast. */
export function ownAi(settings: Settings, needs: RoastNeeds) {
  const d = settings.device, p = settings.provider, key = p ? settings.keys[p] : undefined, model = p ? settings.model[p] : undefined;
  return {
    device: d ? { label: PROVIDERS[d.provider].label, model: d.model, ok: needs === 'text' || d.capabilities?.images === true } : null,
    key: p && key ? { provider: p, label: PROVIDERS[p].label, model: model ?? '', ok: !!model && (needs === 'text' || supportsImages(p, model)) } : null,
  };
}

const LIMIT = 2_300_000; // Sauce Connect accepts 2.4 MB of pictures per request.
const bytes = (img: ImageAttachment) => Math.ceil((img.dataUrl.length - img.dataUrl.indexOf(',') - 1) * 0.75);
/** Re-encodes pictures smaller until they fit the paired connector's request limit. */
export async function fitImages(images: ImageAttachment[], budget = LIMIT): Promise<ImageAttachment[]> {
  let total = images.reduce((a, i) => a + bytes(i), 0);
  if (total <= budget) return images;
  const out: ImageAttachment[] = [];
  for (const img of images) {
    const share = Math.floor(budget / images.length);
    if (bytes(img) <= share) { out.push(img); continue; }
    const el = new Image(); el.src = img.dataUrl; await el.decode();
    let scale = Math.min(1, 900 / Math.max(el.width, el.height)), dataUrl = img.dataUrl;
    for (let i = 0; i < 6; i++) {
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(el.width * scale)); c.height = Math.max(1, Math.round(el.height * scale));
      c.getContext('2d')!.drawImage(el, 0, 0, c.width, c.height);
      dataUrl = c.toDataURL('image/jpeg', 0.72);
      if ((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75 <= share) break;
      scale *= 0.8;
    }
    out.push({ ...img, mediaType: 'image/jpeg', dataUrl });
  }
  total = out.reduce((a, i) => a + bytes(i), 0);
  if (total > budget) throw new Error('These screens are too heavy for your connected AI. Remove a few and try again.');
  return out;
}

async function post(url: string, body: unknown, headers: Record<string, string>, signal?: AbortSignal): Promise<Reply> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal });
  const data = await res.json().catch(() => ({ error: 'The roast failed this time. Try again in a minute.' }));
  return { ok: res.ok, status: res.status, data };
}

/** The connection a roast uses when the visitor has not picked one: their paired plan first, then their API key. */
export function defaultVia(needs: RoastNeeds): RoastVia | null {
  const own = ownAi(getSettings(), needs);
  return own.device?.ok ? 'device' : own.key?.ok ? 'key' : null;
}

/** Runs one roast request on the visitor's API key or on their paired plan. */
export async function postRoast(url: string, body: Record<string, unknown>, via: RoastVia, signal?: AbortSignal): Promise<Reply> {
  const s = getSettings();
  if (via === 'key') {
    const p = s.provider, key = p ? s.keys[p] : undefined, model = p ? s.model[p] : undefined;
    if (!p || !key || !model) throw new Error('Add your API key and pick a model in Settings first.');
    return post(url, body, { Authorization: `Bearer ${key}`, 'x-sauce-run': 'key', 'x-sauce-provider': p, 'x-sauce-model': model }, signal);
  }
  {
    if (!s.device) throw new Error('Connect your ChatGPT, Claude or Grok plan first.');
    const first = await post(url, body, { 'x-sauce-run': 'device' }, signal);
    const prompt = first.data.devicePrompt as { system: string; text: string; images: ({ ref: number } | ImageAttachment)[] } | undefined;
    if (!first.ok || !prompt) return first;
    // Pictures this page already holds come back as references to the request's own images, in order.
    const sent = ['images', 'images2'].flatMap(k => Array.isArray(body[k]) ? body[k] as { mediaType: ImageAttachment['mediaType']; dataUrl: string }[] : []);
    const images = await fitImages(prompt.images.map((img, i) => 'ref' in img ? { id: `img-${i}`, name: `Image ${i + 1}`, ...sent[img.ref] } : img));
    const text = await deviceRoastReply(s.device, { system: prompt.system, text: prompt.text, images }, signal ?? AbortSignal.timeout(300_000));
    return post(url, { ...body, deviceOutput: text }, { 'x-sauce-run': 'device' }, signal);
  }
}

/** Shown when a roast has no AI to run on yet: the visitor's own, either way, filtered to what this roast needs. */
export function OwnAiInvite({ needs, busy, onRun }: { needs: RoastNeeds; busy: boolean; onRun: (via: RoastVia) => void }) {
  const own = ownAi(useSettings(), needs);
  const vision = 'Claude, GPT, Gemini, Grok or DeepSeek Flash';
  return <section className="roast-own" aria-labelledby="roast-own-title">
    <p className="roast-kicker">Runs on your AI</p>
    <h3 id="roast-own-title">Connect your AI to run this roast.</h3>
    <p className="roast-own-lede">{needs === 'images'
      ? 'The roast and its reference data are free. Your model writes it: it reads your screens, so it needs a model that sees pictures.'
      : 'The roast and its reference data are free. Your model writes it. Any model works: this one reads text only.'}</p>
    <div className="roast-own-options">
      <div className="roast-own-option">
        <b>Your ChatGPT, Claude or Grok plan</b>
        <span>Paired once with Sauce Connect on this computer. Your plan’s limits apply.</span>
        {own.device?.ok
          ? <button type="button" className="roast-primary" disabled={busy} onClick={() => onRun('device')}>Run it on my connected {own.device.label}</button>
          : own.device
            ? <><em>Your paired {own.device.label} sends text only.</em><button type="button" className="roast-secondary" onClick={() => openSettings({ method: 'computer' })}>Update and pair again</button></>
            : <button type="button" className="roast-secondary" onClick={() => openSettings({ method: 'computer' })}>Connect my plan</button>}
      </div>
      <span className="roast-own-or" aria-hidden="true">or</span>
      <div className="roast-own-option">
        <b>Your API key</b>
        <span>{needs === 'images' ? vision : 'Claude, OpenAI, Gemini, Grok or DeepSeek'}. The key stays in your browser; you pay your provider’s rates.</span>
        {own.key?.ok
          ? <button type="button" className="roast-primary" disabled={busy} onClick={() => onRun('key')}>Run it on my {own.key.label} key</button>
          : own.key
            ? <><em>{own.key.model || 'Your model'} can’t read pictures.</em><button type="button" className="roast-secondary" onClick={() => openSettings({ method: 'api', provider: own.key!.provider })}>Pick a vision model</button></>
            : <button type="button" className="roast-secondary" onClick={() => openSettings({ method: 'api' })}>Add my API key</button>}
      </div>
    </div>
  </section>;
}
