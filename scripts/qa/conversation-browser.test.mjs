import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { after, before, describe, it } from 'node:test';
import { chromium, webkit } from 'playwright';
import { subscriptionCases, subscriptionSession } from './subscription-browser.mjs';

const filter = (process.env.SAUCE_QA_CASE || '').trim().toLowerCase();
const origin = process.env.SAUCE_QA_ORIGIN || 'https://gimmethesauce.com';
const speakers = ['jesse-venticinque', 'rahul-vohra', 'jake-mor'];
const [host, rahul, jake] = speakers;
const screens = [1, 2, 3].map((i) => 'https://is1-ssl.mzstatic.com/qa-' + i + '.png');
const trailers = [1, 2].map((i) => 'https://apptrailers.itunes.apple.com/itunes-assets/qa-' + i + '.mp4');
const image = await readFile(new URL('../../public/brand/gimmethesauce-icon.png', import.meta.url));
const movie = await readFile(new URL('../../tests/fixtures/scenario-preview.mp4', import.meta.url));
const id = 'qa-scenario-thread';
const profile = {
  id: 'qa-product',
  name: 'Scenario product',
  selectedScreenshots: screens,
  includeScreenshots: true,
  updatedAt: '2026-11-01T12:00:00.000Z',
  listings: [
    {
      name: 'Scenario product',
      platform: 'apple',
      appId: '123456789',
      url: 'https://apps.apple.com/us/app/example/id123456789',
      country: 'us',
      fetchedAt: '2026-11-01T12:00:00.000Z',
      screenshots: screens,
      previews: [{ label: 'Opening', url: trailers[0], mediaUrl: trailers[0] }],
    },
  ],
};
const specs = [
  { name: 'desktop Chromium', engine: chromium, viewport: { width: 1280, height: 800 } },
  { name: 'mobile WebKit', engine: webkit, viewport: { width: 390, height: 844 } },
];

async function checkSupport(page, surface) {
  const support = page.getByRole('link', { name: 'Support', exact: true });
  await support.waitFor();
  // Inspect the native handoff on a real click without launching an external mail app.
  await support.evaluate(link => link.addEventListener('click', event => {
    event.preventDefault();
    link.dataset.activatedHref = link.href;
  }, { once: true }));
  await support.click();
  const draft = new URL(await support.getAttribute('data-activated-href'));
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.pathname, 'daveatt.attias@gmail.com');
  assert.equal(draft.searchParams.get('subject'), '[Sauce] Feedback');
  const body = draft.searchParams.get('body');
  assert.match(body, /Bug report or feature request/);
  assert.ok(body.includes('Page: ' + new URL(page.url()).pathname + (surface === 'call' ? ' (voice call)' : '') + '\r\n'));
  assert.ok(body.includes('Device / browser: ' + await page.evaluate(() => navigator.userAgent)));
  assert.ok(!body.includes(id), 'private chat ID is excluded');

  const bounds = await support.boundingBox();
  assert.ok(bounds.width >= 48 && bounds.height >= 48);
  if (page.viewportSize().width < 1024) {
    assert.equal(await support.evaluate(link => getComputedStyle(link).position), 'relative');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const overlap = await support.evaluate(link => {
      const rect = link.getBoundingClientRect();
      const root = link.closest('.chat-composer-tools') || link.closest('header');
      return [...root.querySelectorAll('input,textarea,button,a,summary')].some(control => {
        if (control === link || !control.checkVisibility()) return false;
        const other = control.getBoundingClientRect();
        return other.width && other.height && other.left < rect.right && other.right > rect.left &&
          other.top < rect.bottom && other.bottom > rect.top;
      });
    });
    assert.equal(overlap, false, 'Support has its own space on mobile');
  }
}

function assertEditedProductTurn(calls, speaker, edited) {
  assert.equal(calls.length, 1);
  assert.equal(calls[0].speaker, speaker);
  assert.equal(calls[0].product, profile.id);
  assert.equal(calls[0].prompt, edited + '\n[App discussed in this turn: ' + profile.name + ']');
}

const otherThread = { id: 'qa-other-thread', title: 'Other product QA', draft: 'Keep my second product draft.', product: 'qa-second' };

async function session(browser, viewport, options = {}) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  const calls = [],
    fetched = [];
  let errorFor, held, unblock, holdStarted, markHeld;
  let lateSpeaker = options.lateStream;
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  const captureError = (error) => errors.push(error.message);
  page.on('pageerror', captureError);
  await context.addInitScript(
    ({ profile, id, speakers, model, multiple, rejectPreferredMic, otherThread }) => {
      if (!sessionStorage.getItem('qa-initialized')) {
        const [host, ...guests] = speakers;
        if (multiple)
          profile.listings[0].previews.push({ label: 'Second', url: multiple, mediaUrl: multiple });
        localStorage.setItem('sauce.app.v1.' + profile.id, JSON.stringify(profile));
        localStorage.setItem(
          'sauce.app.v1.qa-second',
          JSON.stringify({
            ...profile,
            id: 'qa-second',
            name: 'Second product',
            selectedScreenshots: [],
            listings: [],
          }),
        );
        localStorage.setItem('sauce.app-default.v1', profile.id);
        localStorage.setItem(
          'sauce.history.v1.' + host + '.' + id,
          JSON.stringify({
            id,
            slug: host,
            title: 'Scenario QA',
            renamed: true,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            messages: [],
            draft: '',
            mode: 'normal',
            appProfileId: profile.id,
            mentorSlugs: guests,
          }),
        );
        if (otherThread) {
          localStorage.setItem('sauce.history.v1.' + host + '.' + otherThread.id, JSON.stringify({
            id: otherThread.id, slug: host, title: otherThread.title, renamed: true,
            createdAt: Date.now(), updatedAt: Date.now(), mode: 'normal', messages: [],
            draft: otherThread.draft, appProfileId: otherThread.product, mentorSlugs: [],
          }));
        }
        localStorage.setItem(
          'sauce.settings.v1',
          JSON.stringify({
            provider: 'deepseek',
            models: { deepseek: [model] },
            model: { deepseek: model },
            callTranscription: 'local',
            hybridSearch: false,
            webMode: 'off',
          }),
        );
        localStorage.setItem(
          'sauce.credentials.v1',
          JSON.stringify({
            keys: { deepseek: 'offline-scenario-fixture' },
            fishKey: 'offline-scenario-fixture',
          }),
        );
        localStorage.setItem('sauce.welcome.v1', 'done');
        sessionStorage.setItem('qa-initialized', '1');
      }
      // Exercise the active call UI without using a real microphone or a speech service.
      window.ort = {};
      window.vad = {
        MicVAD: {
          new: async () => ({
            start: async () => {},
            pause: async () => {},
            destroy: async () => {},
            setOptions() {},
          }),
        },
      };
      // A synthetic stream is sufficient for typed questions in the active call. No OS recording device is opened.
      window.qaMicrophoneRequests = [];
      // WebKit may recreate a MediaDevices wrapper between initialization and the Start click.
      Object.defineProperty(MediaDevices.prototype, 'getUserMedia', {
        configurable: true,
        value: async (constraints) => {
          window.qaMicrophoneRequests.push(constraints.audio === true ? 'basic' : 'preferred');
          if (rejectPreferredMic && constraints.audio !== true)
            throw new DOMException('Invalid constraint', 'OverconstrainedError');
          return new MediaStream();
        },
      });
      const NativeWorker = window.Worker;
      window.Worker = class {
        constructor(url, options) {
          if (!String(url).includes('call-speech-worker')) return new NativeWorker(url, options);
        }
        postMessage(message) {
          queueMicrotask(() => this.onmessage?.({ data: { type: 'ready', id: message.id } }));
        }
        terminate() {}
      };
    },
    {
      profile,
      id,
      speakers,
      model: options.model || 'deepseek-flash',
      multiple: options.multiple ? trailers[1] : undefined,
      otherThread: options.lateStream ? otherThread : undefined,
      rejectPreferredMic: options.rejectPreferredMic || false,
    },
  );
  if (options.lateStream) {
    // Playwright fulfills a route all at once. Split this fixture response inside the browser
    // so the real reader renders a first chunk before navigation and receives the rest later.
    await context.addInitScript(() => {
      const original = window.fetch.bind(window);
      window.fetch = async (...args) => {
        const response = await original(...args);
        const mode = response.headers.get('x-qa-late-stream');
        if (!mode) return response;
        const tail = new Uint8Array(await response.arrayBuffer());
        let cancelled = false;
        const stream = new ReadableStream({
          start(controller) {
            const text = mode === 'interrupt' ? 'Only a partial Rahul answer. ' : 'First product reply is streaming. ';
            controller.enqueue(new TextEncoder().encode(JSON.stringify({ type: 'delta', text }) + '\n'));
            window.qaReleaseTail = () => {
              if (!cancelled) {
                if (mode !== 'interrupt') controller.enqueue(tail);
                controller.close();
              }
            };
          },
          cancel() { cancelled = true; },
        });
        return new Response(stream, { headers: response.headers });
      };
    });
  }
  await context.route('**/*', async (route) => {
    const request = route.request(),
      url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    const path = url.pathname;
    if (path === '/api/chat') {
      const body = request.postDataJSON(),
        last = body.messages.findLast((m) => m.role === 'user');
      calls.push({
        speaker: body.slug,
        delivery: body.delivery || 'text',
        model: body.model,
        prompt: last.content,
        images: last.images?.length || 0,
        frames: last.video?.frames?.length || 0,
        preview: last.video?.storePreviewUrl,
        product: last.appContext?.id,
        screenshotUrls: last.appContext?.attachedScreenshots || [],
        olderPixels: body.messages
          .slice(0, body.messages.indexOf(last))
          .reduce((n, m) => n + (m.images?.length || 0) + (m.video?.frames?.length || 0), 0),
      });
      if (errorFor === body.slug) {
        errorFor = undefined;
        return route.fulfill({ status: 503, json: { error: 'QA provider temporarily unavailable' } });
      }
      if (held === body.slug) {
        held = undefined;
        await new Promise((resolve) => {
          unblock = resolve;
          markHeld?.();
        });
      }
      const splitResponse = lateSpeaker === body.slug;
      if (splitResponse) lateSpeaker = undefined;
      return route
        .fulfill({
          headers: splitResponse ? { 'x-qa-late-stream': options.interruptStream ? 'interrupt' : 'hold' } : {},
          contentType: 'application/x-ndjson',
          body:
            [
              { type: 'delta', text: 'Scenario reply ' + calls.length + ' from ' + body.slug + '.' },
              { type: 'done' },
            ]
              .map((x) => JSON.stringify(x))
              .join('\n') + '\n',
        })
        .catch((err) => {
          if (!request.failure() && !page.isClosed()) throw err;
        });
    }
    if (path === '/api/app-profile/image') {
      fetched.push(request.postDataJSON().url);
      return route.fulfill({ contentType: 'image/png', body: image });
    }
    if (path === '/api/app-profile/preview')
      return request.method() === 'POST'
        ? route.fulfill({ json: { videoUrl: request.postDataJSON().url } })
        : route.fulfill({ contentType: 'video/mp4', body: movie });
    if (path === '/api/voice/speak')
      return route.fulfill({ body: Buffer.alloc(2400), contentType: 'application/octet-stream' });
    // Exercise the unavailable-estimate path during call setup.
    if (path === '/api/chat/estimate') return route.fulfill({ json: {} });
    if (path === '/api/chat/title') return route.fulfill({ json: { title: 'Scenario QA' } });
    if (path.startsWith('/api/') || !['GET', 'HEAD'].includes(request.method()))
      return route.fulfill({ json: {} });
    return route.continue();
  });
  await page.goto(origin + '/chat/' + host + '?chat=' + id, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Team 3 mentors', exact: true }).waitFor();
  const composer = page.getByRole('textbox', { name: 'Your message', exact: true });
  const controls = page.getByRole('group', { name: 'Product media for this message' });
  const send = async (prompt, expected) => {
    const start = calls.length;
    await composer.fill(prompt);
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await page.getByRole('button', { name: 'Stop', exact: true }).waitFor({ state: 'hidden' });
    assert.deepEqual(
      calls.slice(start).map((c) => c.speaker),
      expected,
      prompt,
    );
    return calls.slice(start);
  };
  return {
    page,
    composer,
    controls,
    calls,
    fetched,
    send,
    fail: (slug) => {
      errorFor = slug;
    },
    hold: (slug) => {
      held = slug;
      holdStarted = new Promise(resolve => { markHeld = resolve; });
    },
    waitForHold: () => holdStarted,
    release: () => unblock?.(),
    close: async () => {
      unblock?.();
      // WebKit may reject speculative Next.js prefetches as teardown cancels the network.
      page.off('pageerror', captureError);
      await context.close();
      assert.deepEqual(errors, [], 'uncaught page errors');
    },
  };
}

for (const spec of specs)
  describe(spec.name, { timeout: 180000 }, () => {
    let browser;
    before(async () => {
      browser = await spec.engine.launch();
    });
    after(async () => {
      await browser?.close();
    });
    let registered = 0;
    function scenario(name, run, options) {
      if (filter && !name.toLowerCase().includes(filter)) return;
      registered++;
      it(name, { timeout: 90000 }, async () => {
        const s = await (options?.subscription ? subscriptionSession : session)(browser, spec.viewport, options);
        try {
          await run(s);
        } catch (error) {
          await mkdir('output/browser-failures', { recursive: true });
          const file = (spec.name + '-' + name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .slice(0, 140);
          await s.page.screenshot({ path: 'output/browser-failures/' + file + '.png' }).catch(() => {});
          throw error;
        } finally {
          await s.close();
        }
      });
    }
    scenario('Support email keeps the mobile composer and workspace controls clear', async (s) => {
      const draft = 'How should I validate my next app idea?';
      await s.composer.fill(draft);
      const sizes = spec.viewport.width < 1024 ? [{ width: 320, height: 568 }, spec.viewport] : [spec.viewport];
      for (const size of sizes) {
        await s.page.setViewportSize(size);
        await checkSupport(s.page, 'chat');
        assert.equal(await s.composer.inputValue(), draft);
      }
      await mkdir('output/verified', { recursive: true });
      await s.page.screenshot({ path: 'output/verified/support-chat-' + spec.viewport.width + '.png' });
      await s.page.goto(origin + '/workspace');
      await checkSupport(s.page, 'workspace');
      await s.page.screenshot({ path: 'output/verified/support-workspace-' + spec.viewport.width + '.png' });
    });
    scenario('resizing the conversation keeps the first reply in view', async (s) => {
      await s.send('Jesse, what should I check first?', [host]);
      const draft = 'Which acquisition channel should our team try next, and how would we measure it?';
      await s.composer.fill(draft);
      for (const viewport of [{ width: spec.viewport.width - 90, height: spec.viewport.height - 140 }, spec.viewport]) {
        await s.page.setViewportSize(viewport);
        // Allow the browser to deliver size notifications and paint the updated layout.
        await s.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await s.page.waitForFunction(() => {
          const region = document.querySelector('[aria-label="Conversation messages"]');
          const reply = region?.querySelector('[data-chat-role="assistant"]');
          const input = document.querySelector('textarea[aria-label="Your message"]');
          return reply && input && input.clientHeight >= Math.min(input.scrollHeight, 200) - 1 &&
            Math.abs(reply.getBoundingClientRect().top - region.getBoundingClientRect().top - 24) <= 1;
        });
      }
      assert.equal(await s.composer.inputValue(), draft);
    });
    scenario(
      'default team, named thank-you, explicit pair, then an unaddressed acknowledgment',
      async (s) => {
        const first = await s.send('People try my app but few pay. What should I check?', speakers);
        assert.ok(first.every((v) => v.images === 0 && v.frames === 0 && v.product === profile.id));
        await s.send('jesse thanks man', [host]);
        await s.send('Rahul and Jake, what would you test?', [rahul, jake]);
        await s.send('Thanks man', [jake]);
        await s.send('What would you test next?', speakers);
      },
    );
    scenario('one editable follow-up per mentor, including after a targeted reply', async (s) => {
      await s.send('What would help our onboarding?', speakers);
      const choices = s.page.getByLabel('Suggested follow-up questions').getByRole('button');
      assert.equal(await choices.count(), 3);
      for (const [i, label] of ['Jesse', 'Rahul', 'Jake'].entries()) {
        const chip = choices.nth(i);
        assert.match(await chip.innerText(), new RegExp('^@' + label));
        await chip.click();
        assert.match(await s.composer.inputValue(), new RegExp('^@' + speakers[i] + ', '));
        assert.ok(await s.composer.evaluate(el => el === document.activeElement));
        assert.equal(s.calls.length, 3);
      }
      await choices.nth(1).click();
      await s.composer.press('End');
      await s.composer.pressSequentially(' Focus on day one.');
      const edited = await s.composer.inputValue();
      await mkdir('output/verified', { recursive: true });
      await s.page.screenshot({ path: 'output/verified/' + spec.name.split(' ')[0] + '-followup-draft.png' });
      assert.equal(s.calls.length, 3);
      await s.composer.press('Enter');
      await s.page.getByRole('button', { name: 'Stop', exact: true }).waitFor({ state: 'hidden' });
      assertEditedProductTurn(s.calls.slice(3), rahul, edited);
      assert.equal(await choices.count(), 3);
    });
    scenario('edited group drafts survive selecting a different follow-up and reloading', async (s) => {
      await s.send('Why did ten users return?', speakers);
      const choices = s.page.getByLabel('Suggested follow-up questions');
      await choices.getByRole('button', { name: /^@Rahul / }).click();
      const edited = (await s.composer.inputValue()) + ' Focus on users who returned on day 7.';
      await s.composer.fill(edited);
      const jakeChoice = choices.getByRole('button', { name: /^@Jake / });
      await jakeChoice.click();
      const confirm = s.page.getByRole('group', { name: 'Replace edited draft' });
      if (spec.engine === webkit) {
        await confirm.scrollIntoViewIfNeeded();
        const jump = s.page.getByRole('button', { name: /Jump to latest/ });
        if (await jump.isVisible()) {
          const panel = await confirm.boundingBox(), shortcut = await jump.boundingBox();
          assert.ok(shortcut.y >= panel.y + panel.height || shortcut.y + shortcut.height <= panel.y,
            'The scroll shortcut must leave the draft decision unobstructed');
        }
        await mkdir('output/verified', { recursive: true });
        await s.page.screenshot({ path: 'output/verified/mobile-edited-draft.png' });
      }
      await confirm.getByRole('button', { name: 'Keep my draft' }).click();
      assert.equal(await s.composer.inputValue(), edited);
      await s.page.reload();
      await s.page.waitForFunction(value => document.querySelector('textarea[aria-label="Your message"]')?.value === value, edited);
      await jakeChoice.click();
      await confirm.getByRole('button', { name: 'Use question' }).click();
      assert.match(await s.composer.inputValue(), /^@jake-mor, /);
      assert.equal(s.calls.length, 3);
    });
    scenario('double submission while Rahul is pending creates one turn', async (s) => {
      const prompt = '@rahul-vohra, Which returning users should I interview?';
      s.hold(rahul);
      await s.composer.fill(prompt);
      // Deliver both entry points in one browser task, before React can hide Send.
      await s.composer.evaluate(input => {
        const send = input.form.querySelector('button[aria-label="Send"]');
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        if (send.isConnected && send.getAttribute('aria-label') === 'Send') send.click();
        else input.form.requestSubmit();
      });
      await s.page.getByRole('button', { name: 'Stop', exact: true }).waitFor();
      await s.waitForHold();
      const rows = s.page.locator('[data-chat-message]');
      await rows.filter({ hasText: prompt }).first().waitFor();
      assert.equal(await rows.filter({ hasText: prompt }).count(), 1);
      assert.equal(await rows.count(), 2);
      assertEditedProductTurn(s.calls, rahul, prompt);
      s.release();
      await s.page.getByRole('button', { name: 'Stop', exact: true }).waitFor({ state: 'hidden' });
      await s.page.getByText('Scenario reply 1 from ' + rahul + '.', { exact: true }).waitFor();
      assertEditedProductTurn(s.calls, rahul, prompt);
    });
    scenario('switching chats during a partial reply isolates transcripts, teams and product drafts', async (s) => {
      const prompt = 'Jesse, what should users do first in product A?';
      await s.composer.fill(prompt);
      await s.composer.press('Enter');
      await s.page.getByText('First product reply is streaming.', { exact: true }).waitFor();
      async function openThread(title, threadId) {
        if (spec.viewport.width < 1024) await s.page.getByRole('button', { name: 'Open chat history' }).click();
        await s.page.getByRole('button', { name: new RegExp('^' + title) }).click();
        await s.page.waitForURL(url => url.searchParams.get('chat') === threadId);
      }
      await openThread(otherThread.title, otherThread.id);
      const secondProduct = s.page.getByRole('button', { name: 'Product Second product', exact: true });
      await secondProduct.waitFor();
      assert.equal(await s.composer.inputValue(), otherThread.draft);
      await s.page.evaluate(() => window.qaReleaseTail());
      await s.page.reload();
      await secondProduct.waitFor();
      await s.page.getByRole('button', { name: 'Team 1 mentor', exact: true }).waitFor();
      assert.equal(await s.composer.inputValue(), otherThread.draft);
      assert.equal(await s.page.locator('[data-chat-message]').count(), 0);
      await openThread('Scenario QA', id);
      await s.page.getByRole('button', { name: 'Product Scenario product', exact: true }).waitFor();
      assert.equal(await s.page.locator('[data-chat-message]').filter({ hasText: prompt }).count(), 1);
      assert.equal(await s.page.locator('[data-chat-message]').filter({ hasText: 'First product reply is streaming.' }).count(), 1);
      assert.equal(await s.composer.inputValue(), '');
      assertEditedProductTurn(s.calls, host, prompt);
    }, { lateStream: host });
    scenario('a partially failed middle mentor retries in place with the original media', async (s) => {
      const prompt = 'Everyone, review my ASO screenshots.';
      await s.composer.fill(prompt);
      await s.composer.press('Enter');
      const rows = s.page.locator('[data-chat-message]');
      await rows.getByText('Only a partial Rahul answer.', { exact: true }).waitFor();
      assert.deepEqual(s.calls.map(c => c.speaker), [host, rahul]);
      await s.page.evaluate(() => window.qaReleaseTail());
      await rows.getByText('Scenario reply 3 from ' + jake + '.', { exact: true }).waitFor();
      const middle = rows.nth(2);
      await middle.getByRole('button', { name: 'Try again' }).waitFor();
      assert.match(await middle.innerText(), /Only a partial Rahul answer/);
      assert.match(await middle.innerText(), /connection ended before this reply finished/i);
      assert.equal(await rows.count(), 4);
      await s.page.getByRole('button', { name: 'Product Scenario product', exact: true }).click();
      await s.page.getByRole('button', { name: 'Switch product: Scenario product' }).click();
      await s.page.getByRole('button', { name: 'Second product', exact: true }).click();
      await s.page.reload();
      await s.page.getByRole('button', { name: 'Product Second product', exact: true }).waitFor();
      await middle.getByRole('button', { name: 'Try again' }).click();
      await middle.getByText('Scenario reply 4 from ' + rahul + '.', { exact: true }).waitFor();
      await s.page.getByRole('button', { name: 'Stop', exact: true }).waitFor({ state: 'hidden' });
      assert.equal(await rows.count(), 4);
      assert.match(await rows.nth(1).innerText(), /Scenario reply 1 from jesse-venticinque/);
      assert.match(await rows.nth(3).innerText(), /Scenario reply 3 from jake-mor/);
      assert.doesNotMatch(await middle.innerText(), /Only a partial Rahul answer|Try again/);
      assert.deepEqual(s.calls.map(c => c.speaker), [host, rahul, jake, rahul]);
      const original = s.calls[1], retry = s.calls[3];
      assert.equal(retry.prompt, original.prompt);
      assert.equal(retry.product, profile.id);
      assert.equal(retry.images, 3);
      assert.deepEqual(retry.screenshotUrls, screens);
      assert.deepEqual(s.fetched, [...screens, ...screens]);
    }, { lateStream: rahul, interruptStream: true });
    scenario('a tracked experiment keeps one result and reopens the original mentor reply', async (s) => {
      await s.send('What should I measure this week?', speakers);
      const rows = s.page.locator('[data-chat-message]');
      const answer = 'Scenario reply 2 from ' + rahul + '.';
      await rows.nth(2).getByText(answer, { exact: true }).waitFor();
      await s.page.getByRole('button', { name: 'Product Scenario product', exact: true }).click();
      await s.page.getByRole('button', { name: 'Switch product: Scenario product' }).click();
      await s.page.getByRole('button', { name: 'Second product', exact: true }).click();
      await rows.nth(2).getByRole('button', { name: /Track this test/ }).click();
      const dialog = s.page.getByRole('dialog', { name: 'Save this test' });
      await dialog.getByRole('button', { name: /Scenario product/ }).waitFor();
      const title = 'Interview ten returning users';
      await dialog.getByLabel('What will you change?').fill(title);
      await dialog.getByLabel('How will you measure it?').fill('Day 7 returners');
      await dialog.getByRole('button', { name: 'Save test', exact: true }).click();
      const saved = s.page.getByRole('dialog', { name: 'Test saved' });
      await saved.getByRole('link', { name: /Open in Workspace/ }).click();
      await s.page.waitForURL(url => url.pathname === '/workspace' && url.searchParams.get('product') === profile.id);
      const activity = s.page.locator('#workspace-activity article');
      await activity.getByRole('heading', { name: title, exact: true }).waitFor();
      await s.page.getByRole('button', { name: 'Add result', exact: true }).click();
      const result = s.page.getByRole('dialog', { name: 'Add a result' });
      const outcome = 'Six of ten founders returned on day 7.';
      await result.getByLabel('Observed outcome').fill(outcome);
      await result.getByRole('button', { name: 'Confirm & save' }).click();
      await s.page.getByRole('button', { name: 'Close product log' }).click();
      await s.page.reload();
      await activity.getByText(outcome, { exact: true }).waitFor();
      assert.equal(await activity.count(), 1);
      await activity.getByText('completed', { exact: true }).waitFor();
      const source = activity.getByRole('link', { name: 'Open original reply' });
      if (spec.engine === chromium) {
        await source.waitFor();
        await mkdir('output/verified', { recursive: true });
        await activity.screenshot({ path: 'output/verified/tracked-result.png' });
      }
      await source.click();
      await s.page.waitForURL(url => url.pathname === '/chat/' + host && url.searchParams.get('chat') === id && url.searchParams.get('reply') === '2');
      await rows.nth(2).getByText(answer, { exact: true }).waitFor();
      await s.page.waitForFunction(() => document.activeElement?.getAttribute('data-chat-message') === '2');
      assert.deepEqual(s.calls.map(c => c.speaker), speakers);
    });
    scenario(
      'quoted tags, third-person mentions, French direct address and excluded teammates',
      async (s) => {
        await s.send('My cofounder liked Jesse’s idea.', speakers);
        await s.send('Explain `@rahul-vohra` to a new user.', speakers);
        await s.send('Merci Rahul', [rahul]);
        await s.send('Everyone except Jake, what next?', [host, rahul]);
        await s.send('Only Jake should answer. What should we test?', [jake]);
      },
    );
    scenario(
      'screenshots, preview, both, and a plain follow-up send exactly the current selection',
      async (s) => {
        const [photos] = await s.send('Jesse, review my ASO screenshots.', [host]);
        assert.deepEqual(s.fetched, screens);
        assert.deepEqual([photos.images, photos.frames], [3, 0]);
        const [movie] = await s.send('Rahul, use my app preview without screenshots.', [rahul]);
        assert.equal(movie.images, 0);
        assert.ok(movie.frames > 0);
        const [both] = await s.send('Jake, compare my screenshots and the app preview.', [jake]);
        assert.equal(both.images, 3);
        assert.ok(both.frames > 0);
        const [plain] = await s.send('Jesse, what should I test next?', [host]);
        assert.deepEqual([plain.images, plain.frames, plain.olderPixels], [0, 0, 0]);
      },
    );
    scenario('button override, quoted media instruction, and following turn reset', async (s) => {
      await s.composer.fill('Jesse, use my screenshots');
      const btn = s.controls.getByRole('button', { name: /ASO screenshots/ });
      assert.equal(await btn.getAttribute('aria-pressed'), 'true');
      await btn.click();
      const [off] = await s.send('Jesse, use my screenshots', [host]);
      assert.equal(off.images, 0);
      const [quoted] = await s.send('Jesse, translate “use my screenshots”.', [host]);
      assert.equal(quoted.images, 0);
      assert.equal(s.fetched.length, 0);
      await btn.click();
      const [on] = await s.send('Rahul, what is the promise?', [rahul]);
      assert.equal(on.images, 3);
      assert.equal(await btn.getAttribute('aria-pressed'), 'false');
    });
    scenario(
      '503, different product question, refresh, retry original speaker and original assets',
      async (s) => {
        s.fail(rahul);
        await s.send('Rahul, use my screenshots.', [rahul]);
        await s.page.getByRole('button', { name: 'Try again', exact: true }).waitFor();
        await s.page.getByRole('button', { name: 'Product Scenario product', exact: true }).click();
        await s.page.getByRole('button', { name: 'Switch product: Scenario product' }).click();
        await s.page.getByRole('button', { name: 'Second product', exact: true }).click();
        await s.page.getByRole('button', { name: 'Product Second product', exact: true }).click();
        const [otherProduct] = await s.send('Jesse, what should we do next?', [host]);
        assert.equal(otherProduct.product, 'qa-second');
        await s.page.reload();
        await s.page.getByRole('button', { name: 'Try again', exact: true }).click();
        await s.page.getByText('Scenario reply 3 from ' + rahul + '.', { exact: true }).waitFor();
        assert.deepEqual(
          s.calls.map((c) => [c.speaker, c.images]),
          [
            [rahul, 3],
            [host, 0],
            [rahul, 3],
          ],
        );
        assert.deepEqual(s.fetched, [...screens, ...screens]);
        assert.equal(s.calls.at(-1).product, profile.id);
      },
    );
    scenario(
      'multiple previews require an explicit selection; a failed prepare preserves the draft',
      async (s) => {
        const prompt = 'Jesse, watch my app preview.';
        await s.composer.fill(prompt);
        await s.page.getByRole('button', { name: 'Send', exact: true }).click();
        await s.page
          .getByText('Choose which app preview to include in this message.', { exact: true })
          .waitFor();
        assert.equal(await s.composer.inputValue(), prompt);
        assert.equal(s.calls.length, 0);
        await s.controls.getByLabel('Choose app preview').selectOption(trailers[1]);
        const [result] = await s.send(prompt, [host]);
        assert.equal(result.preview, trailers[1]);
      },
      { multiple: true },
    );
    scenario(
      'incompatible model preserves a visual draft; removing media sends text immediately',
      async (s) => {
        const prompt = 'Jesse, use the app preview.';
        await s.composer.fill(prompt);
        await s.page.getByRole('button', { name: 'Send', exact: true }).click();
        await s.page.getByText(/This model cannot read pictures or video frames/).waitFor();
        assert.equal(s.calls.length, 0);
        assert.equal(await s.composer.inputValue(), prompt);
        const [result] = await s.send('Jesse, what should I do?', [host]);
        assert.deepEqual([result.images, result.frames], [0, 0]);
      },
      { model: 'deepseek-v4-pro' },
    );
    scenario(
      'stop during the host reply suppresses queued mentors and the next address starts clean',
      async (s) => {
        s.hold(host);
        await s.composer.fill('What should we test?');
        const requested = s.page.waitForRequest((r) => new URL(r.url()).pathname === '/api/chat');
        await s.page.getByRole('button', { name: 'Send', exact: true }).click();
        await requested;
        await s.page.getByText('Waiting for their turn…', { exact: true }).first().waitFor();
        await s.page.getByRole('button', { name: 'Stop', exact: true }).click();
        s.release();
        await s.page.getByRole('button', { name: 'Stop', exact: true }).waitFor({ state: 'hidden' });
        await s.send('Jesse thanks man', [host]);
        assert.deepEqual(
          s.calls.map((c) => c.speaker),
          [host, host],
        );
      },
    );
    scenario(
      'manual picture remains available on follow-up; saved store pixels are turn-scoped',
      async (s) => {
        await s.page
          .locator('input[type=file]')
          .first()
          .setInputFiles({ name: 'user-upload.png', mimeType: 'image/png', buffer: image });
        await s.page.getByRole('button', { name: 'Remove user-upload.png' }).waitFor();
        const [first] = await s.send('Jesse, review my screenshots.', [host]);
        assert.equal(first.images, 4);
        const [next] = await s.send('Rahul, what next?', [rahul]);
        assert.equal(next.images, 0);
        assert.equal(next.olderPixels, 1);
      },
    );
    scenario(
      'active call with Whole team, named address, preview-only attachment and a fresh text follow-up',
      async (s) => {
        const call = s.page.getByRole('dialog', { name: /AI voice call/ });
        await s.page.getByRole('button', { name: 'Call Jesse Venticinque', exact: true }).click();
        const next = call.getByRole('button', { name: /Continue to microphone/ });
        await Promise.race([
          next.waitFor(),
          call.getByRole('button', { name: 'Start Local call' }).waitFor(),
        ]);
        if (await next.isVisible()) await next.click();
        await call.getByRole('button', { name: 'Start Local call' }).click();
        const mute = call.getByRole('button', { name: 'Mute microphone', exact: true });
        try {
          await mute.click();
        } catch (cause) {
          const attempts = await s.page.evaluate(() => window.qaMicrophoneRequests);
          throw new Error('Call startup failed after ' + JSON.stringify(attempts) + ': ' + await call.innerText(), { cause });
        }
        assert.deepEqual(await s.page.evaluate(() => window.qaMicrophoneRequests),
          spec.engine === webkit ? ['preferred', 'basic'] : ['preferred']);
        await call.getByRole('button', { name: 'Whole team', exact: true }).click();
        const input = call.getByRole('textbox', { name: 'Type during call' });
        const history = call.getByRole('button', { name: 'Call transcript history' });
        async function readReply(number, speaker) {
          if (spec.viewport.width < 1024) await history.click();
          await call.getByRole('complementary', { name: 'Call transcript' })
            .getByText('Scenario reply ' + number + ' from ' + speaker + '.', { exact: true }).waitFor();
          if (spec.viewport.width < 1024) await history.click();
          // A new question interrupts audio that is still playing. This scenario
          // tracks completed answers, so wait for the call to listen again.
          await call.getByText('Your microphone is muted', { exact: true }).waitFor();
        }
        await input.fill('jesse thanks man');
        await input.press('Enter');
        await readReply(1, host);
        if (spec.viewport.width < 1024) await history.click();
        await checkSupport(s.page, 'call');
        if (spec.viewport.width < 1024) await history.click();
        await call.getByRole('button', { name: 'Attach pictures or video to call' }).click();
        const attachment = s.page.getByRole('dialog', { name: 'Show your mentor' });
        await attachment.getByRole('textbox').fill('Rahul, describe the opening frame.');
        await attachment.getByRole('button', { name: 'App preview', exact: true }).click();
        await attachment.getByRole('button', { name: 'Send to call' }).click();
        await readReply(2, rahul);
        await input.fill('Jake, what next?');
        await input.press('Enter');
        await readReply(3, jake);
        assert.deepEqual(
          s.calls.map((c) => c.speaker),
          speakers,
        );
        assert.ok(s.calls.every((c) => c.delivery === 'voice' && c.images === 0));
        assert.ok(s.calls[1].frames > 0);
        assert.equal(s.calls[2].olderPixels, 0);
        if (spec.viewport.width < 1024) await history.click();
        const choices = call.getByLabel('Follow-up questions').getByRole('button');
        await choices.first().waitFor();
        assert.equal(await choices.count(), 3);
        await choices.getByText('@Jesse', { exact: true }).click();
        assert.ok(await input.isVisible());
        assert.ok(await input.evaluate(el => el === document.activeElement));
        assert.match(await input.inputValue(), /^@jesse-venticinque, /);
        await input.press('End');
        await input.pressSequentially(' Focus on day one.');
        assert.equal(s.calls.length, 3);
        const edited = await input.inputValue();
        if (spec.viewport.width < 1024) await history.click();
        await choices.getByText('@Rahul', { exact: true }).click();
        await call.getByRole('button', { name: 'Keep my draft' }).click();
        assert.equal(await input.inputValue(), edited);
        assert.equal(s.calls.length, 3);
        await input.press('Enter');
        await readReply(4, host);
        assertEditedProductTurn(s.calls.slice(3), host, edited);
        if (spec.engine === webkit) {
          await mkdir('output/verified', { recursive: true });
          await call.screenshot({ path: 'output/verified/mobile-call.png' });
        }
        if (spec.viewport.width < 1024) await history.click();
        const tracks = call.getByRole('complementary', { name: 'Call transcript' }).getByRole('button', { name: /Track this test/ });
        // A streamed reply displays text before its Track action becomes available.
        await tracks.nth(3).waitFor();
        assert.equal(await tracks.count(), 4);
        await tracks.nth(1).click();
        const saveCallTest = s.page.getByRole('dialog', { name: 'Save this test' });
        await saveCallTest.getByRole('button', { name: 'Save test', exact: true }).click();
        const savedCallTest = s.page.getByRole('dialog', { name: 'Test saved' });
        const workspaceUrl = await savedCallTest.getByRole('link', { name: /Open in Workspace/ }).getAttribute('href');
        await savedCallTest.getByRole('button', { name: 'Close test' }).click();
        await call.getByRole('button', { name: 'End call and close' }).click();
        await s.page.goto(new URL(workspaceUrl, origin).href);
        await s.page.getByRole('link', { name: 'Open original reply' }).click();
        await s.page.waitForURL(url => url.searchParams.get('chat') === id && url.searchParams.get('reply') === '3');
        await s.page.locator('[data-chat-message="3"]').getByText('Scenario reply 2 from ' + rahul + '.', { exact: true }).waitFor();
        await s.page.waitForFunction(() => document.activeElement?.getAttribute('data-chat-message') === '3');
      },
      { rejectPreferredMic: spec.engine === webkit },
    );
    subscriptionCases(scenario);
    if (!registered) throw new Error('No browser scenario matches: ' + filter);
  });
