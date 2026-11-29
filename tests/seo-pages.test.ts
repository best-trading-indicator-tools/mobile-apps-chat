import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import catalog from '../src/data/blog.generated.json';
import { GROWTH_TOOLS } from '../src/lib/growth-tools';
import { TOOL_RELEASES } from '../src/lib/tool-calendar';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { GLOSSARY, getTerm } from '../src/lib/seo/glossary';
import { PLAYBOOKS, playbookDecisions, playbookMentors } from '../src/lib/seo/playbooks';
import { playbookVisuals } from '../src/lib/seo/playbook-visuals';
import { APP_ENTITIES } from '../src/lib/seo/apps';
import { COMPARISONS } from '../src/lib/seo/comparisons';
import { REVENUE_ROWS, revenueStats } from '../src/lib/seo/revenue-index';
import { isPersonProfile, lastChecked, profileDescription, profileFaq, profileTitle } from '../src/lib/seo/founder-profile';
import { isoDateTime } from '../src/lib/seo/site';
import { agentInstructions, founderMarkdown } from '../src/lib/seo/agent-index';

const TOOLS = new Set([...GROWTH_TOOLS.map(t => t.slug), ...Object.keys(TOOL_RELEASES)]);
const POSTS = new Set(catalog.map(p => p.slug));
const unique = (values: string[]) => assert.equal(new Set(values).size, values.length, 'duplicate slug');

test('glossary terms link only to things that exist', () => {
  unique(GLOSSARY.map(t => t.slug));
  for (const term of GLOSSARY) {
    assert.match(term.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const r of term.related) assert.ok(getTerm(r), `${term.slug} → unknown term ${r}`);
    for (const tool of term.tools) assert.ok(TOOLS.has(tool), `${term.slug} → unknown tool ${tool}`);
    for (const p of term.playbooks) assert.ok(PLAYBOOKS.some(x => x.slug === p), `${term.slug} → unknown playbook ${p}`);
    for (const g of term.guides) assert.ok(POSTS.has(g), `${term.slug} → unknown guide ${g}`);
    if (term.source) assert.match(term.source.url, /^https:\/\//);
    assert.ok(term.short.length <= 240, `${term.slug} short answer too long`);
  }
});

test('playbooks have mentors, decisions and valid references', () => {
  unique(PLAYBOOKS.map(p => p.slug));
  for (const p of PLAYBOOKS) {
    assert.ok(playbookMentors(p).length >= (p.slug === 'app-review' ? 1 : 3), `${p.slug} needs mentors`);
    assert.ok(playbookDecisions(p).length >= 1, `${p.slug} needs sourced decisions`);
    for (const t of p.terms) assert.ok(getTerm(t), `${p.slug} → unknown term ${t}`);
    for (const t of p.tools) assert.ok(TOOLS.has(t), `${p.slug} → unknown tool ${t}`);
    assert.ok(p.description.length <= 200);
  }
});

test('playbooks show readable, attributed source figures from several sources', () => {
  const withFigures = ['paywalls', 'subscriptions', 'ugc', 'paid-acquisition', 'onboarding', 'organic-growth', 'seo-and-aso', 'bootstrapping'];
  for (const p of PLAYBOOKS) {
    const visuals = playbookVisuals(p, 7);
    if (withFigures.includes(p.slug)) assert.ok(visuals.length >= 5, `${p.slug} needs source figures`);
    unique(visuals.map(v => v.id));
    for (const v of visuals) {
      assert.ok(v.src.startsWith('/research/') && readFileSync('public' + v.src).length > 0, `${p.slug} → missing file ${v.src}`);
      assert.match(v.sourceUrl, /^https?:\/\//, `${p.slug} → ${v.id} has no source link`);
      assert.ok(v.credit && v.caption, `${p.slug} → ${v.id} needs a credit and caption`);
      if (v.width && v.height) assert.ok(v.width / v.height <= 2.4 && v.width / v.height >= 0.45, `${p.slug} → ${v.id} is a strip`);
      assert.doesNotMatch(v.title + v.caption, /gaming|\bgames?\b/i, `${p.slug} → ${v.id} is a game benchmark`);
    }
  }
});

test('app pages need evidence and exclude the site owner', () => {
  unique(APP_ENTITIES.map(a => a.slug));
  assert.ok(APP_ENTITIES.length >= 10);
  for (const app of APP_ENTITIES) {
    assert.ok(app.sources.length + app.decisions.length >= 1, `${app.slug} has no evidence`);
    assert.ok(!app.founders.some(f => f.founder.slug === 'david-attias'));
  }
});

test('comparisons are dated and balanced', () => {
  unique(COMPARISONS.map(c => c.slug));
  for (const c of COMPARISONS) {
    assert.match(c.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(c.chooseThem.length >= 1 && c.chooseSauce.length >= 1, `${c.slug} must say when the other product is better`);
  }
});

test('revenue index rows are linked, self-reported founder figures', () => {
  assert.ok(REVENUE_ROWS.length >= 10);
  for (const row of REVENUE_ROWS) { assert.ok(isPersonProfile(row.founder)); assert.ok(row.monthly > 0); }
  const sorted = REVENUE_ROWS.map(r => r.monthly);
  assert.deepEqual(sorted, [...sorted].sort((a, b) => b - a));
  assert.equal(revenueStats().count, REVENUE_ROWS.length);
});

test('every mentor page gets a search title, a short description and an honest FAQ', () => {
  for (const f of PERSONA_ROSTER) {
    assert.ok(profileTitle(f).startsWith(f.name), f.slug);
    assert.ok(profileDescription(f).length <= 300, f.slug);
    const faq = profileFaq(f);
    assert.ok(faq.length >= 2, f.slug);
    if (isPersonProfile(f)) assert.ok(faq.some(q => /not affiliated/.test(q.answer)), `${f.slug} FAQ must disclaim affiliation`);
    const md = founderMarkdown(f);
    assert.ok(md.startsWith('# ' + f.name) && md.includes(`/chat/${f.slug}`));
  }
  assert.match(agentInstructions(), /llms\.txt/);
});

test('profile dateModified is a full ISO 8601 date-time for Google ProfilePage', () => {
  assert.equal(isoDateTime('2026-11-16'), '2026-11-16T00:00:00Z');
  assert.equal(isoDateTime('2026-11-16T09:30:00Z'), '2026-11-16T09:30:00Z');
  for (const founder of PERSONA_ROSTER) {
    const checked = lastChecked(founder);
    if (checked) assert.ok(!Number.isNaN(Date.parse(isoDateTime(checked))) && /T\d{2}:\d{2}:\d{2}Z$/.test(isoDateTime(checked)), founder.slug + ' ' + checked);
  }
});

test('the home page sets an absolute canonical', () => {
  // The layout's relative canonical became /index in the head served to Bingbot and Yandex (Nov 28 2026).
  const home = readFileSync(new URL('../src/app/page.tsx', import.meta.url), 'utf8');
  assert.match(home, /export const metadata: Metadata = \{ alternates: \{ canonical: '\/' \} \}/);
});
