import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import catalog from '../src/data/blog.generated.json';
import { GLOSSARY, getTerm } from '../src/lib/seo/glossary';
import { COURSE_IDS } from '../src/lib/course';
import { CHAPTERS } from '../src/lib/course-chapters';
import { FOUNDERS } from '../src/data/founders.generated';
import { articleCourseStep, articlePlaybook, articleTerms, keepLearning, readableText, termArticles, termMentions, termMentor } from '../src/lib/seo/keep-learning';
import { COURSE_UPDATED, DATA_INDEX_PATHS, PAGE_UPDATED, SECTION_UPDATED, mentorUpdated, toolUpdated } from '../src/lib/seo/sitemap-dates';

type Post = (typeof catalog)[number];
const today = '2026-11-27';
const published = (catalog as Post[]).filter(p => p.date <= today);
const post = (slug: string) => published.find(p => p.slug === slug)!;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

test('keep-learning terms appear in the article text', () => {
  for (const article of published) {
    const terms = articleTerms(article);
    assert.ok(terms.length <= 5, article.slug);
    for (const term of terms) assert.ok(termMentions(term, readableText(article)) > 0 || term.guides.includes(article.slug), `${article.slug} → ${term.slug}`);
  }
  // Link targets never count as mentions.
  assert.equal(termMentions(getTerm('ltv')!, readableText({ title: 'T', summary: 'S', body: 'See [the calculator](/tools/ltv).' })), 0);
});

test('every article gets a course step and playbook from its own words or section', () => {
  for (const article of published) {
    const { step, playbook } = keepLearning(article);
    assert.ok(step, `${article.slug} has no course step`);
    assert.ok(playbook, `${article.slug} has no playbook`);
  }
  assert.equal(articleCourseStep(post('saas-invitation-delivered-not-joined'))?.id, 'first-session');
  assert.equal(articlePlaybook(post('saas-invitation-delivered-not-joined'))?.slug, 'onboarding');
  assert.equal(articlePlaybook(post('google-play-halt-staged-rollout'))?.slug, 'app-review');
});

test('the two articles Google found no referring page for get a contextual glossary link', () => {
  for (const [slug, term] of [['first-paying-customer-from-bing', 'indexnow'], ['saas-invitation-delivered-not-joined', 'activation-rate']] as const) {
    assert.ok(termArticles(getTerm(term)!, published).some(a => a.slug === slug), `${slug} missing from /glossary/${term}`);
  }
});

test('glossary mentor matches come from a decision that uses the term', () => {
  for (const term of GLOSSARY) {
    const match = termMentor(term);
    if (!match) continue;
    assert.notEqual(match.founder.slug, 'david-attias');
    assert.ok(termMentions(term, match.decision.question + ' ' + match.decision.guidance) > 0, term.slug);
  }
});

test('every sitemap page has a real content date', () => {
  for (const date of [...Object.values(PAGE_UPDATED), ...Object.values(SECTION_UPDATED), ...Object.values(COURSE_UPDATED)]) {
    assert.match(date, ISO);
    assert.ok(date <= new Date().toISOString().slice(0, 10), `${date} is in the future`);
  }
  assert.deepEqual(Object.keys(COURSE_UPDATED).sort(), [...COURSE_IDS].sort());
  assert.deepEqual(Object.keys(CHAPTERS).sort(), [...COURSE_IDS].sort());
  for (const founder of FOUNDERS) assert.match(mentorUpdated(founder) ?? '', ISO, founder.slug);
  const generated = 'src/data/search-paths.generated.json';
  if (!existsSync(generated)) return;
  const indexPaths = new Set<string>(DATA_INDEX_PATHS);
  for (const path of JSON.parse(readFileSync(generated, 'utf8')) as string[]) {
    if (path.startsWith('/chat/')) continue;
    const tool = /^\/tools\/([a-z0-9-]+)$/.exec(path);
    if (tool) { assert.match(toolUpdated(tool[1]) ?? '', ISO, path); continue; }
    assert.ok(indexPaths.has(path) || PAGE_UPDATED[path], `${path} needs a date in src/lib/seo/sitemap-dates.ts`);
  }
});

test('articles, mentors and glossary terms link to question hubs that exist', async () => {
  const { keepLearning: kl, mentorHubs, playbookArticles, playbookHub } = await import('../src/lib/seo/keep-learning');
  const { QUESTIONS, questionTopics, topicHubPath } = await import('../src/lib/seo/questions');
  const { PLAYBOOKS } = await import('../src/lib/seo/playbooks');
  const hubPaths = new Set(questionTopics().map(p => topicHubPath(p.slug)));
  for (const article of published) {
    const { hub, playbook } = kl(article);
    if (hub) { assert.ok(hubPaths.has(hub.path), article.slug); assert.equal(hub.path, topicHubPath(playbook!.slug)); assert.ok(hub.count > 0); }
  }
  assert.ok(published.filter(a => kl(a).hub).length >= published.length * 0.9, 'most articles link a question hub');
  // A mentor's hub links point at one of the mentor's own answers, and cover all of them.
  for (const founder of FOUNDERS) {
    const hubs = mentorHubs(founder.slug);
    const mine = QUESTIONS.filter(q => q.founder.slug === founder.slug);
    assert.equal(hubs.reduce((n, h) => n + h.count, 0), mine.length, founder.slug);
    for (const h of hubs) {
      const [path, anchor] = h.path.split('#');
      assert.ok(hubPaths.has(path), h.path);
      assert.ok(mine.some(q => q.slug === anchor && topicHubPath(q.playbook.slug) === path), h.path);
    }
  }
  assert.equal(mentorHubs('david-attias').length, 0);
  // Each hub lists only field notes whose own playbook is the hub's, newest first.
  for (const playbook of PLAYBOOKS) {
    const notes = playbookArticles(playbook, published);
    assert.ok(notes.length <= 6);
    for (const [i, note] of notes.entries()) {
      assert.equal(articlePlaybook(note)?.slug, playbook.slug);
      if (i) assert.ok(notes[i - 1].date >= note.date);
    }
  }
  for (const term of GLOSSARY) for (const slug of term.playbooks) {
    const hub = playbookHub(PLAYBOOKS.find(p => p.slug === slug));
    if (hub) assert.ok(hubPaths.has(hub.path));
  }
});

// Google left the pages that only one page links to at "Discovered – currently not indexed" (Nov 28 crawl:
// 57 app pages linked from /apps alone, 8 idea pages, 4 comparisons, and /newsletter linked from nowhere).
test('app, idea and newsletter pages are linked from related pages, not only from their index', async () => {
  const { APP_ENTITIES, appForFounder, founderAppProfile, relatedApps } = await import('../src/lib/seo/apps');
  const { APP_IDEAS, moreIdeas } = await import('../src/lib/ideas');
  const { FOOTER_EXTRA, NAV_GROUPS } = await import('../src/lib/site-nav');

  const fromApps = new Map(APP_ENTITIES.map(app => [app.slug, 0]));
  for (const app of APP_ENTITIES) {
    const related = relatedApps(app);
    assert.equal(related.length, 4, app.slug);
    assert.ok(!related.includes(app), app.slug);
    assert.equal(new Set(related).size, related.length, app.slug);
    for (const other of related) fromApps.set(other.slug, fromApps.get(other.slug)! + 1);
  }
  for (const [slug, n] of fromApps) assert.ok(n >= 2, `/apps/${slug} is linked from ${n} other app page(s)`);

  // Every app page is also linked from the page of a mentor who built it.
  const fromMentors = new Set(FOUNDERS.flatMap(founder => founder.apps.map(app => founderAppProfile(founder, app.name)?.slug)));
  for (const app of APP_ENTITIES) assert.ok(fromMentors.has(app.slug), `/apps/${app.slug} has no link from a mentor page`);
  const levels = FOUNDERS.find(f => f.slug === 'pieter-levels')!;
  assert.ok(appForFounder(levels).length > 0);
  assert.equal(founderAppProfile(levels, 'An app nobody built'), undefined);

  const fromIdeas = new Map(APP_IDEAS.map(idea => [idea.slug, 0]));
  for (const idea of APP_IDEAS) {
    const more = moreIdeas(idea);
    assert.equal(more.length, 3, idea.slug);
    assert.ok(more.every(other => other.slug !== idea.slug), idea.slug);
    for (const other of more) fromIdeas.set(other.slug, fromIdeas.get(other.slug)! + 1);
  }
  for (const [slug, n] of fromIdeas) assert.ok(n >= 1, `/ideas/${slug} is linked from no other idea page`);

  const menu = [...NAV_GROUPS, ...FOOTER_EXTRA].flatMap(group => group.links.map(link => link.href));
  assert.ok(menu.includes('/newsletter'));
});

test('a glossary term no article mentions yet is listed as a related term of another term', () => {
  for (const slug of ['net-revenue-retention']) {
    assert.ok(getTerm(slug), slug);
    assert.ok(GLOSSARY.some(t => t.slug !== slug && t.related.includes(slug)), `${slug} is only linked from /glossary`);
  }
});
