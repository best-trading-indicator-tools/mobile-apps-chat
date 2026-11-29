import test from 'node:test';
import assert from 'node:assert/strict';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { DEFAULT_PERSONA_FILTERS, PERSONA_DISCOVERY, PERSONA_TOPICS, discoveryPersona, normalizePersonaFilters, filterPersonas } from '../src/lib/persona-discovery';

const personas = PERSONA_ROSTER.map(discoveryPersona);
const defaults = DEFAULT_PERSONA_FILTERS;
test('discovery covers the roster without exposing full research or losing default order', () => {
  assert.equal(personas.length, PERSONA_ROSTER.length);
  for (const persona of personas) {
    assert.ok(PERSONA_DISCOVERY[persona.slug], persona.slug);
    assert.ok(persona.topics.length > 0, persona.slug);
    assert.ok(persona.products.length > 0, persona.slug);
    assert.ok(persona.topics.every(topic => PERSONA_TOPICS.some(item => item.id === topic)));
    assert.ok(!('library' in persona)); assert.ok(!('sources' in persona));
  }
  const all = filterPersonas(personas, defaults);
  assert.deepEqual(all.map(persona => persona.slug), PERSONA_ROSTER.map(persona => persona.slug));
  assert.equal(all[0].slug, 'apple-reviewer');
  assert.equal(all[1].slug, 'pieter-levels');
  // SEO, then the Adapty experts close the list so Sauce does not read as an Adapty ad.
  assert.deepEqual(all.slice(-7).map(persona => persona.slug).sort(), ['adapty', 'adapty-meta-ads', 'adapty-onboarding', 'adapty-paywall-compliance', 'adapty-subscriptions', 'appsflyer', 'ilias-ism']);
});
test('expertise, product and type filters combine and never force an irrelevant pinned persona', () => {
  const seoExpert = filterPersonas(personas, { ...defaults, topic:'search', product:'saas', kind:'expert' });
  assert.deepEqual(seoExpert.map(persona => persona.slug), ['rob-hoffman', 'ilias-ism']);
  const creators = filterPersonas(personas, {...defaults, topic:'creators', kind:'expert', product:'mobile'});
  assert.deepEqual(creators.map(persona => persona.slug), ['joseph-choi', 'dawson-gibbs', 'alexxgrowth', 'karol-zdebel', 'yanme', 'antoine-bouganne', 'adam-mosseri', 'matt-gittleson', 'jake-motyl', 'mini-drama-director', 'julia-pintar', 'sean-cannell']);
  const paywalls = filterPersonas(personas, {...defaults, topic:'paywalls', product:'mobile'});
  assert.ok(paywalls.some(persona => persona.slug === 'adapty'));
  assert.ok(paywalls.some(persona => persona.slug === 'jake-mor'));
  assert.ok(!paywalls.some(persona => persona.slug === 'marc-louvion'));
  assert.equal(filterPersonas(personas, {...defaults, topic:'search', q:'Fitbod'}).length, 0);
});
test('search understands names, handles, aliases, app names and multiple topic terms', () => {
  for (const [q, slug] of [['MARC LOU', 'marc-louvion'], ['@illyism', 'ilias-ism'], ['Prayer Lock', 'mau-baron'], ['Fitbod','jesse-venticinque'], ['peter levels','pieter-levels'], ['tibo_maker','tibo-maker'], ['@JosephKChoi','joseph-choi'], ['Consumer Club','joseph-choi'], ['@jacobrodri_','jacob-rodri'], ['AppKittie','jacob-rodri'], ['viral app ideas','jacob-rodri']]) {
    assert.ok(filterPersonas(personas, {...defaults,q}).some(persona => persona.slug === slug), q);
  }
  assert.ok(filterPersonas(personas, {...defaults,q:'ugc hooks'}).some(persona => persona.slug === 'julia-pintar'));
  assert.deepEqual(filterPersonas(personas, {...defaults,q:'no-such-person-zzzz'}), []);
});
test('malformed filter preferences fall back and sorting never mutates the roster', () => {
  assert.deepEqual(normalizePersonaFilters({topic:'nope',kind:'admin',product:'other',sort:'profit'}), defaults);
  assert.deepEqual(normalizePersonaFilters(null), defaults);
  assert.equal(normalizePersonaFilters({q:'a'.repeat(200)}).q.length,120);
  const before = personas.map(persona => persona.slug);
  const alphabetical = filterPersonas(personas, {...defaults,sort:'name'});
  assert.equal(alphabetical[0].slug,'apple-reviewer');
  // Alphabetical order is not overridden for Adapty; only App Review stays pinned.
  assert.equal(alphabetical[1].name,'Aaron Paul');
  assert.deepEqual(personas.map(persona => persona.slug),before);
});

test('filter preferences survive a reload while search text stays only in memory', async () => {
  const { PersonaFilterState, PERSONA_FILTER_KEY } = await import('../src/lib/persona-filter-state');
  const saved = new Map<string,string>();
  const storage = { getItem:(key:string) => saved.get(key) ?? null, setItem:(key:string,value:string) => { saved.set(key,value); } };
  const state = new PersonaFilterState(storage);
  let notifications = 0;
  const unsubscribe = state.subscribe(() => notifications++);
  state.update({topic:'creators',product:'mobile',kind:'expert',q:'private draft words'});
  assert.equal(state.getSnapshot().q,'private draft words');
  assert.ok(!saved.get(PERSONA_FILTER_KEY)?.includes('private draft words'));
  const restored = new PersonaFilterState(storage);
  assert.deepEqual(restored.getSnapshot(),{...defaults,topic:'creators',product:'mobile',kind:'expert'});
  state.reset();
  assert.deepEqual(state.getSnapshot(),defaults);
  assert.equal(notifications,2);
  unsubscribe();
});
test('blocked or malformed filter storage cannot prevent switching or clearing filters', async () => {
  const { PersonaFilterState } = await import('../src/lib/persona-filter-state');
  for (const storage of [null,{getItem:()=>'{broken',setItem:()=>{throw new Error('blocked');}},{getItem:()=>{throw new Error('blocked');},setItem:()=>{throw new Error('blocked');}}]) {
    const state = new PersonaFilterState(storage);
    assert.deepEqual(state.getSnapshot(),defaults);
    state.update({topic:'search'});
    assert.equal(state.getSnapshot().topic,'search');
    state.reset(); assert.deepEqual(state.getSnapshot(),defaults);
  }
});

test('recently added sort puts the newest mentors first and is accepted from saved filters', () => {
  const newest = filterPersonas(personas, { ...defaults, sort: 'newest' });
  assert.equal(newest.length, personas.length);
  for (let i = 1; i < newest.length; i++) assert.ok(Date.parse(newest[i - 1].addedAt) >= Date.parse(newest[i].addedAt), newest[i].slug);
  const latest = Math.max(...PERSONA_ROSTER.map(persona => Date.parse(persona.addedAt)));
  assert.equal(Date.parse(newest[0].addedAt), latest);
  assert.equal(normalizePersonaFilters({ sort: 'newest' }).sort, 'newest');
  assert.equal(normalizePersonaFilters({ sort: 'oldest' }).sort, 'popular');
});

test('the mentor directory leads the Mentors menu and is featured', async () => {
  const { NAV_GROUPS } = await import('../src/lib/site-nav');
  const first = NAV_GROUPS[0].links[0];
  assert.equal(first.href, '/directory');
  assert.equal(first.featured, true);
});
