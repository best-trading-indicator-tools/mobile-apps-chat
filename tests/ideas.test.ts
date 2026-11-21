import test from 'node:test';
import assert from 'node:assert/strict';
import evidence from '../content/research/app-ideas-evidence.json';
import library from '../content/research/adapty-paywall-library.json';
import { IDEAS } from '../src/lib/ideas/catalog';
import { APP_IDEAS, IDEA_SOURCES, ideaCard, ideaRoastPrompt, ideaSummary, originalPost, parseEstimate } from '../src/lib/ideas';
import { buildIdeaPrompt } from '../src/lib/ideas/prompt';
import { REVENUE_ROWS } from '../src/lib/seo/revenue-index';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { numberFacts, scrubClaims } from '../src/lib/roast/verify';

const numbers = (text: string) => (text.match(/\d[\d,.]*/g) ?? []).map(n => n.replace(/[,.]$/, ''));

test('editorial idea text never states a number', () => {
  for (const idea of IDEAS) for (const text of [idea.title, idea.short, idea.angle]) assert.doesNotMatch(text, /\d/, `${idea.slug}: "${text}"`);
});

test('every receipt an idea names exists in the stored data', () => {
  const adapty = new Set((library.apps as { id: string }[]).map(a => a.id));
  const store = evidence.apps as Record<string, unknown>;
  for (const idea of IDEAS) {
    for (const slug of idea.founders) assert.ok(REVENUE_ROWS.some(r => r.founder.slug === slug), `${idea.slug}: ${slug} not in the Revenue Index`);
    for (const id of idea.adapty) assert.ok(adapty.has(id), `${idea.slug}: Adapty id ${id}`);
    for (const app of idea.apps) assert.ok(store[app.id], `${idea.slug}: App Store snapshot lacks ${app.name} (${app.id})`);
  }
});

test('mentor decisions and teams resolve to chat personas', () => {
  const chat = new Set(PERSONA_ROSTER.map(f => f.slug));
  for (const idea of APP_IDEAS) {
    assert.ok(idea.firstMove, `${idea.slug}: first move decision not found`);
    if (IDEAS.find(i => i.slug === idea.slug)!.watchOut) assert.ok(idea.watchOut, `${idea.slug}: watch-out decision not found`);
    assert.ok(idea.team.length >= 2 && idea.team.every(s => chat.has(s)), `${idea.slug}: team`);
    assert.doesNotMatch(idea.watchOut?.guidance ?? '', /\b(Cite|Date the)\b/, 'persona instructions stay off the page');
  }
});

test('each idea has at least one money receipt and two kinds of evidence', () => {
  for (const idea of APP_IDEAS) {
    assert.ok(idea.founders.length + idea.estimates.length > 0, `${idea.slug}: no revenue receipt`);
    assert.ok(idea.store.length >= 2, `${idea.slug}: fewer than two App Store apps measured`);
  }
});

test('every number in a fact comes from the stored source it cites', () => {
  for (const idea of APP_IDEAS) {
    for (const fact of idea.facts) {
      if (fact.source === 'Apple App Store charts') {
        const app = Object.values(evidence.apps as Record<string, { url: string; topFree: number | null; topGrossing: number | null }>).find(a => a.url === fact.url)!;
        const ranks = [...fact.text.matchAll(/#(\d+) Top (Grossing|Free)/g)];
        assert.ok(ranks.length > 0);
        for (const [, n, chart] of ranks) assert.equal(Number(n), chart === 'Grossing' ? app.topGrossing : app.topFree, `${idea.slug}: ${fact.text}`);
      }
      if (fact.source === 'Sauce Revenue Index') {
        const row = REVENUE_ROWS.find(r => r.source === fact.url)!;
        assert.ok(row, `${idea.slug}: revenue source ${fact.url}`);
        assert.ok(fact.text.includes(row.label.includes('$') ? row.label : row.label.slice(0, 20)), `${idea.slug}: label copied verbatim`);
      }
      if (fact.source === 'Adapty Paywall Library' && fact.text.startsWith('Adapty estimates')) {
        for (const [, app, est] of fact.text.matchAll(/([^,]+?) at (\$[\d.]+[KM]\/month)/g)) {
          const a = (library.apps as { app: string; revenueEstimate?: string }[]).find(x => x.app === app.replace(/^Adapty estimates /, '').trim());
          assert.equal(a?.revenueEstimate, est, `${idea.slug}: ${app}`);
        }
      }
    }
  }
});

test('the roast hand-off fits the chat box and only repeats stored facts', () => {
  for (const idea of APP_IDEAS) {
    const prompt = ideaRoastPrompt(idea);
    assert.ok(prompt.length <= 600, `${idea.slug}: ${prompt.length}`);
    assert.ok(prompt.includes(idea.title));
    const allowed = new Set(idea.facts.flatMap(f => numbers(f.text)));
    for (const n of numbers(prompt)) assert.ok(allowed.has(n), `${idea.slug}: ${n} is not in a fact`);
    // The roast fact guard keeps every sentence when each is tagged with its fact.
    const facts = numberFacts(idea.facts.map(f => f.text));
    const tagged = facts.map(f => `${f.text.replace(/\.$/, '')} [${f.id}].`).join(' ');
    assert.equal(scrubClaims(tagged, facts).removed.length, 0, `${idea.slug}: ${scrubClaims(tagged, facts).removed.join(' | ')}`);
  }
  const own = buildIdeaPrompt({ title: 'X', angle: 'Default angle', facts: [] }, '  for nurses   ');
  assert.match(own, /My angle: for nurses\./);
});

test('Adapty estimates parse to monthly dollars', () => {
  assert.equal(parseEstimate('$1M/month'), 1_000_000);
  assert.equal(parseEstimate('$800K/month'), 800_000);
  assert.equal(parseEstimate('$1000K/month'), 1_000_000);
  assert.equal(parseEstimate(undefined), null);
});

test('ideas never name or link the creator-video library; top videos open the original post', () => {
  assert.equal(originalPost('https://darkugc.com/video/tt-123', 'someone'), 'https://www.tiktok.com/@someone/video/123');
  assert.equal(originalPost('https://darkugc.com/video/ig-Ab_c-1', 'someone'), 'https://www.instagram.com/reel/Ab_c-1/');
  const shown = JSON.stringify([IDEA_SOURCES, APP_IDEAS, APP_IDEAS.map(ideaSummary), APP_IDEAS.map(ideaCard), APP_IDEAS.map(i => ideaRoastPrompt(i, 'my angle'))]);
  assert.doesNotMatch(shown, /darkugc/i);
  for (const idea of APP_IDEAS) if (idea.viral?.videos) assert.match(idea.viral.top.url, /^https:\/\/www\.(tiktok\.com\/@[\w.]+\/video\/\d+|instagram\.com\/reel\/[\w-]+\/)$/, idea.slug);
});
