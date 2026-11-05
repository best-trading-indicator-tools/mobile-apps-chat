import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareChatImages, imageBytes } from '../src/lib/chat-images';
import { MAX_TOTAL_IMAGE_BYTES, MAX_VISUAL_IMAGES, type ImageAttachment } from '../src/lib/chat-types';
import type { VideoAttachment } from '../src/lib/video-types';

const image = (name: string, bytes: number): ImageAttachment => ({ id: name, name, mediaType: 'image/jpeg', dataUrl: 'data:image/jpeg;base64,' + Buffer.alloc(bytes).toString('base64') });
const files = (n: number) => Array.from({ length: n }, (_, i) => new File(['fixture'], `screen-${i}.png`, { type: 'image/png' }));
const options = () => ({ history: [], signal: new AbortController().signal });

test('a 24-picture batch retains order, bounds decoding concurrency and reserves room for stores/video/history', async () => {
  let running = 0, peak = 0;
  const old = image('previous', 200_000), frame = image('frame', 100_000);
  const prepared = await prepareChatImages(files(24), {
    ...options(), history: [{ role: 'user', content: 'Earlier', images: [old] }],
    video: { frames: [frame, frame] } as VideoAttachment, reservedScreenshots: 12,
  }, async (file, opts) => {
    peak = Math.max(peak, ++running);
    await new Promise(resolve => setTimeout(resolve, file.name === 'screen-0.png' ? 5 : 0));
    running--;
    assert.equal(opts?.minDimension, 1280);
    return image(file.name, opts!.maxBytes!);
  });
  assert.deepEqual(prepared.map(i => i.name), files(24).map(f => f.name));
  assert.equal(peak, 2);
  const available = MAX_TOTAL_IMAGE_BYTES - 400_000;
  assert.ok(prepared.reduce((sum, i) => sum + imageBytes(i), 0) <= available * 24 / 36);
});

test('adding a batch compresses existing draft pictures only if necessary and preserves their identity', async () => {
  const original = image('already-selected', 450_000);
  const prepared = await prepareChatImages([original, ...files(11)], options(), async (file, opts) => image(file.name, opts!.maxBytes!));
  assert.equal(prepared.length, 12);
  assert.equal(prepared[0].id, original.id);
  assert.ok(imageBytes(prepared[0]) < imageBytes(original));
  assert.equal(imageBytes(original), 450_000);
  const small = image('small', 1000);
  assert.equal((await prepareChatImages([small], options(), async () => { throw new Error('Should not re-encode'); }))[0], small);
});

test('count and byte exhaustion fail before decoding and keep the existing draft untouched', async () => {
  let calls = 0;
  const resize = async () => { calls++; return image('x', 1); };
  await assert.rejects(prepareChatImages(files(MAX_VISUAL_IMAGES), { ...options(), reservedScreenshots: 1 }, resize), /100/);
  const old = image('old', MAX_TOTAL_IMAGE_BYTES);
  await assert.rejects(prepareChatImages(files(1), { ...options(), history: [{ role: 'user', content: 'Old', images: [old] }] }, resize), /Nothing was added/);
  assert.equal(calls, 0);
});

test('unreadable files, oversize output and cancellation reject the whole batch without silently skipping', async () => {
  await assert.rejects(prepareChatImages(files(8), options(), async file => {
    if (file.name === 'screen-3.png') throw new Error('Unreadable picture');
    return image(file.name, 10_000);
  }), /Unreadable picture.*Nothing was added/);
  await assert.rejects(prepareChatImages(files(8), options(), async file => image(file.name, 450_000)), /exceeds its budget/);
  const controller = new AbortController();
  await assert.rejects(prepareChatImages(files(8), { ...options(), signal: controller.signal }, async file => {
    controller.abort(); return image(file.name, 1000);
  }), { name: 'AbortError' });
});

test('a video-only draft cannot exceed the remaining media budget with earlier images', async () => {
  const old = image('earlier-screen', MAX_TOTAL_IMAGE_BYTES - 1000);
  await assert.rejects(prepareChatImages([], {
    ...options(), history: [{ role: 'user', content: 'Earlier', images: [old] }],
    video: { frames: [image('new-video-frame', 2000)] } as VideoAttachment,
  }), /media size limit.*Nothing was added/);
});
