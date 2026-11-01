import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanAppProfile, cleanAppContext, appContextText, cleanProductWebsite, withStoreListing, type AppProfile, type StoreListing } from '../src/lib/app-profile';
import { AppProfileLibrary } from '../src/lib/app-profile-library';
import { knowledgeQuery } from '../src/lib/knowledge';
import { inferProblemProduct, recommendMentors } from '../src/lib/problem-brief';
import { appleRulesApply } from '../src/lib/apple-guidelines';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { savedMessages } from '../src/lib/chat-history';

const profile: AppProfile = { id: 'saas-test', name: 'Schedule Studio', productType: 'saas', website: 'https://example.com', description: 'Scheduling for freelance designers.', audience: '', goals: 'Improve activation', notes: '', stage: 'launched', listings: [], selectedScreenshots: [], includeScreenshots: false, updatedAt: '2026-11-01T09:00:00.000Z' };

test('SaaS profiles need no store listing and retain product context across storage and chat history', () => {
  const records = new Map<string, string>();
  const storage = { get length() { return records.size; }, key: (i: number) => [...records.keys()][i] ?? null, getItem: (key: string) => records.get(key) ?? null, setItem: (key: string, value: string) => { records.set(key, value); }, removeItem: (key: string) => { records.delete(key); } };
  const library = new AppProfileLibrary(storage);
  const saved = library.save(profile); library.select(saved.id);
  const reloaded = new AppProfileLibrary(storage).getSnapshot();
  assert.equal(reloaded.defaultId, profile.id);
  assert.equal(reloaded.profiles[0].productType, 'saas');
  assert.equal(reloaded.profiles[0].website, 'https://example.com/');
  assert.equal(reloaded.profiles[0].description, profile.description);
  const context = cleanAppContext({ ...reloaded.profiles[0], attachedScreenshots: [], screenshotNote: '' });
  const text = appContextText(context);
  assert.ok(text.includes(profile.description!));
  assert.match(text, /has not been fetched or analyzed/);
  assert.match(text, /do not use mobile store policies/);
  const messages = [{ role: 'user' as const, content: 'How do I find customers?', appContext: context }];
  assert.equal(savedMessages(messages)[0].appContext?.productType, 'saas');
  assert.match(knowledgeQuery(messages).app, /Scheduling for freelance designers/);
});

test('product fields are bounded and old manual profiles stay unclassified', () => {
  const clean = cleanAppProfile({ ...profile, description: 'x'.repeat(6000), secret: 'do not save' });
  assert.equal(clean.description?.length, 5000);
  assert.equal('secret' in clean, false);
  assert.equal(cleanAppProfile({ ...profile, productType: undefined }).productType, undefined);
  assert.equal(cleanAppProfile({ ...profile, productType: '__proto__' }).productType, undefined);
  for (const value of ['javascript:alert(1)', 'http://example.com', 'https://user:password@example.com', 'not a URL', 123]) assert.throws(() => cleanProductWebsite(value), /https/);
  assert.equal(cleanProductWebsite('  '), '');
  assert.equal(cleanProductWebsite(' https://example.com/pricing '), 'https://example.com/pricing');
  assert.equal(withStoreListing(profile, { platform: 'apple', screenshots: [], name: 'Companion' } as unknown as StoreListing).productType, 'both');
});

test('a short brief uses the saved SaaS type for matching, with explicit mobile questions overriding it', () => {
  assert.equal(inferProblemProduct('no sales', profile), 'saas');
  assert.equal(inferProblemProduct('Help with my iOS app onboarding', profile), 'mobile');
  assert.equal(inferProblemProduct('Launch my SaaS'), 'saas');
  const mentors = recommendMentors({ problem: 'no sales', topicId: 'sales', outcome: '', constraints: '', stage: '', product: inferProblemProduct('no sales', profile), team: true }, PERSONA_ROSTER);
  assert.ok(mentors.some(m => m.slug === 'marc-louvion'));
  assert.ok(mentors.some(m => m.slug === 'pieter-levels'));
});

test('SaaS context excludes Apple requirements for onboarding, pricing and UGC, including specialist chats', () => {
  const appContext = cleanAppContext(profile);
  for (const slug of ['marc-louvion', 'tibo-maker', 'adapty', 'julia-pintar']) {
    const founder = getFounder(slug)!;
    for (const content of ['Review my onboarding', 'How should I price my subscription?', 'Review this UGC']) {
      assert.equal(appleRulesApply(founder, [{ role: 'user', content, appContext }]), false, `${slug}: ${content}`);
    }
    assert.equal(appleRulesApply(founder, [{ role: 'user', content: 'What about my iOS companion app?', appContext }]), true);
  }
});
