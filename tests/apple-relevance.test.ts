import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../content/policies/apple-review.json';
import { appleRulesApply, marketingClaimsCheck } from '../src/lib/apple-guidelines';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import type { ChatTurn } from '../src/lib/chat-types';
import type { AppContext } from '../src/lib/app-profile';

const listing = { platform: 'apple' as const, appId: '1', url: 'https://apps.apple.com/us/app/fitcal/id1', country: 'us', language: 'en', fetchedAt: '2026-10-29', name: 'FitCal', developer: 'Dev',
  description: 'Track calories with AI. Free trial, then $9.99/week.', category: 'Health & Fitness', icon: '', screenshots: [], downloadPrice: 'Free', purchases: ['$9.99 weekly'], pricingNote: '', rating: '', version: '', warnings: [] };
const iosApp: AppContext = { id: 'a1', name: 'FitCal', audience: '', goals: '', notes: '', listings: [listing], selectedScreenshots: [], includeScreenshots: false, updatedAt: '2026-10-29', attachedScreenshots: [], screenshotNote: '' };
const androidApp: AppContext = { ...iosApp, listings: [{ ...listing, platform: 'google' }] };
const video = { name: 'ugc.mp4', times: [0], frames: [], transcript: 'This app changed my life', transcriptSource: 'automatic' } as unknown as ChatTurn['video'];
const ask = (content: string, extra: Partial<ChatTurn> = {}): ChatTurn[] => [{ role: 'user', content, ...extra }];
const apple = { policy: snapshot, check: { status: 'live' as const, checkedAt: '2026-10-29T12:00:00Z', fetchedAt: snapshot.fetchedAt, sourceDate: snapshot.sourceDate } };

test('Apple rules apply to App Store app topics and their marketing, not to web products or unrelated growth', () => {
  const cases: [string, ChatTurn[], boolean][] = [
    ['matt-epstein', ask("What do you recommend to help me launch gimmethesauce.com aka this SaaS I've created?"), false],
    ['matt-epstein', ask('Write a 60-second launch script with a scene-by-scene storyboard.'), false],
    ['matt-epstein', ask('Plan a launch video for my habit tracker app'), true],
    ['matt-epstein', ask('Give me three launch-video concepts', { appContext: iosApp }), true],
    ['julia-pintar', ask('Review this video.', { video }), true],
    ['julia-pintar', ask('Review this UGC for my website', { video }), false],
    ['rob-hallam', ask('How do I grow on X with better hooks?'), false],
    ['ilias-ism', ask('How do I rank my landing page on Google?'), false],
    ['tibo-maker', ask('Should my paywall show a weekly plan?'), true],
    ['tibo-maker', ask('Review my onboarding flow'), true],
    ['tibo-maker', ask('Should my paywall show a weekly plan?', { appContext: androidApp }), false],
    ['tibo-maker', ask('Will my paywall pass App Store review?', { appContext: androidApp }), true],
    ['tibo-maker', ask('How do I find my first customers?'), false],
    ['apple-reviewer', ask('hello'), true],
    ['adapty', ask('hello'), true],
  ];
  for (const [slug, messages, expected] of cases) assert.equal(appleRulesApply(getFounder(slug)!, messages), expected, `${slug}: ${messages[0].content}`);
});

test('marketing assets get the claims check; skipped Apple rules leave no policy context', () => {
  const julia = getFounder('julia-pintar')!;
  const ugc = ask('Review this video.', { video, appContext: iosApp });
  assert.match(marketingClaimsCheck(julia, ugc), /2\.3\.1/);
  assert.equal(marketingClaimsCheck(getFounder('tibo-maker')!, ask('Should my paywall show a weekly plan?')), '');
  assert.match(buildChatPrompt(julia, ugc, 'normal', ['julia-pintar'], apple).context, /MARKETING CLAIMS CHECK/);
  const matt = getFounder('matt-epstein')!;
  const saas = buildChatPrompt(matt, ask('How should I launch my SaaS website?'), 'normal', ['matt-epstein'], null);
  assert.doesNotMatch(saas.context, /APPLE APP REVIEW|MARKETING CLAIMS CHECK/);
  assert.equal(saas.persona, buildChatPrompt(matt, ask('How should I launch my SaaS website?'), 'normal', ['matt-epstein'], apple).persona, 'stable cache prefix is unchanged');
});
