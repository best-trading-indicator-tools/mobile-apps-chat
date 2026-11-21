import test from 'node:test';
import assert from 'node:assert/strict';
import { DevicePrompt, reserveRun, roastCall, type RoastRun } from '../src/lib/roast/llm';
import { roastRoute, roastRunFor } from '../src/lib/roast/route';
import { changedShare, pickScreens, sampleStep, signatureDiff, type Sample } from '../src/lib/screen-frames';
import { cleanOnboardingImages } from '../src/lib/roast/onboarding';

const req = (headers: Record<string, string> = {}, body: unknown = {}) => new Request('https://gimmethesauce.com/api/roast/paywall', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('run mode comes from the headers: free by default, the visitor’s key, or the paired plan', () => {
  assert.equal((roastRunFor(req(), {}, true) as RoastRun).mode, 'free');
  const key = roastRunFor(req({ authorization: 'Bearer sk-ant-test', 'x-sauce-run': 'key', 'x-sauce-provider': 'anthropic', 'x-sauce-model': 'claude-opus-5-5' }), {}, true) as RoastRun;
  assert.equal(key.mode, 'key');
  assert.deepEqual({ provider: key.model!.provider, model: key.model!.model, apiKey: key.model!.apiKey }, { provider: 'anthropic', model: 'claude-opus-5-5', apiKey: 'sk-ant-test' });
  // Screenshot roasts refuse a model that cannot read pictures; the text-only Hook Roast accepts it.
  const text = { authorization: 'Bearer sk-test', 'x-sauce-run': 'key', 'x-sauce-provider': 'deepseek', 'x-sauce-model': 'deepseek-v4-pro' };
  assert.match((roastRunFor(req(text), {}, true) as { error: string }).error, /vision model/);
  assert.equal((roastRunFor(req(text), {}, false) as RoastRun).mode, 'key');
  assert.equal((roastRunFor(req({ 'x-sauce-run': 'key', 'x-sauce-provider': 'anthropic', 'x-sauce-model': 'x' }), {}, false) as { status: number }).status, 400);
  const device = roastRunFor(req({ 'x-sauce-run': 'device' }), {}, true) as RoastRun;
  assert.deepEqual(device, { mode: 'device', model: null, deviceOutput: undefined });
  assert.equal((roastRunFor(req({ 'x-sauce-run': 'device' }), { deviceOutput: '' }, true) as { status: number }).status, 400);
  assert.equal((roastRunFor(req({ 'x-sauce-run': 'other' }), {}, true) as { status: number }).status, 400);
});

test('only free runs spend the shared budget; a device run returns its prompt, then reads the reply', async () => {
  assert.equal(await reserveRun({ mode: 'key', model: null }, req(), 1), 'ok');
  assert.equal(await reserveRun({ mode: 'device', model: null }, req(), 1), 'ok');
  const input = { system: 'S', text: 'T', images: [], maxOutputTokens: 10, signal: AbortSignal.timeout(1000) };
  await assert.rejects(roastCall({ mode: 'device', model: null }, input), (e: unknown) => e instanceof DevicePrompt && e.payload.text === 'T');
  assert.deepEqual(await roastCall({ mode: 'device', model: null, deviceOutput: 'Sure:\n```json\n{"verdict":"ok"}\n```' }, input), { verdict: 'ok' });
});

test('the device prompt sends back the page’s own pictures as references', async () => {
  const mine = { mediaType: 'image/png', dataUrl: 'data:image/png;base64,AAAA' };
  const store = { id: 's', name: 'Store shot', mediaType: 'image/jpeg' as const, dataUrl: 'data:image/jpeg;base64,BBBB' };
  const res = await roastRoute(req({ 'x-sauce-run': 'device' }, { images: [mine] }), 10_000, async () => { throw new DevicePrompt({ system: 'S', text: 'T', images: [{ id: 'a', name: 'a', mediaType: 'image/png', dataUrl: mine.dataUrl }, store] }); });
  assert.equal(res.status, 200);
  const body = await res.json() as { devicePrompt: { images: unknown[] } };
  assert.deepEqual(body.devicePrompt.images, [{ ref: 0 }, { mediaType: 'image/jpeg', dataUrl: store.dataUrl }]);
  // A spent free cap comes back as a code the page turns into the own-AI invite.
  const limited = await roastRoute(req(), 10_000, async () => ({ error: 'You’ve used today’s free roasts.', status: 429, code: 'free-limit' }));
  assert.equal(limited.status, 429);
  assert.equal((await limited.json() as { code: string }).code, 'free-limit');
});

const sig = (v: number) => new Uint8Array(40).fill(v);
const run = (values: number[], step = 0.5): Sample[] => values.map((v, i) => ({ t: i * step, sig: sig(v) }));

test('a recording is cut into its settled, distinct screens', () => {
  assert.equal(signatureDiff(sig(0), sig(255)), 1);
  assert.equal(signatureDiff(sig(10), sig(10)), 0);
  // A white screen whose question text changes: the mean barely moves, the changed share does.
  const white = new Uint8Array(400).fill(250), text = white.slice(); text.fill(30, 0, 20);
  assert.ok(signatureDiff(white, text) < 0.045 && changedShare(white, text) > 0.02);
  // Screen A, a transition frame, screen B held, a small change (same screen), screen C.
  const samples = run([20, 20, 120, 200, 200, 202, 200, 60, 60]);
  assert.deepEqual(pickScreens(samples, 24), [0, 4, 8]);
  // Over the cap, the screens closest to the one before them go first.
  assert.deepEqual(pickScreens(run([0, 0, 50, 50, 110, 110, 250, 250]), 2), [0, 7]);
  // A screen that keeps animating is kept once it has stayed new for 2.5 seconds.
  const moving = run([10, 10, 100, 140, 100, 140, 100, 140, 100]);
  assert.deepEqual(pickScreens(moving, 24), [0, 7]);
  assert.equal(sampleStep(30), 0.4);
  assert.equal(sampleStep(300), 1);
});

test('onboarding accepts up to 24 screens and caps their total weight', () => {
  const png = (n: number) => ({ mediaType: 'image/png', dataUrl: 'data:image/png;base64,' + 'A'.repeat(n) });
  assert.equal(cleanOnboardingImages(Array.from({ length: 24 }, () => png(100))).length, 24);
  assert.throws(() => cleanOnboardingImages(Array.from({ length: 25 }, () => png(100))), /Up to 24/);
  assert.throws(() => cleanOnboardingImages(Array.from({ length: 10 }, () => png(400_000))), /too heavy/);
});
