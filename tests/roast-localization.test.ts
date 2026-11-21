import { test } from 'node:test';
import assert from 'node:assert/strict';
import { affordability, currencyOf, detectLanguage, matchIap, parseIaps, parsePrice, planAmount, PRICING, storeLocalization, toUsd, type Storefront } from '../src/lib/roast/localization';
import { checkBareCounts, checkBigNumbers, checkSpelledCounts, dropBareFactIds, fillEmpty, noEmDash, numbersIn } from '../src/lib/roast/strict';
import { applicableRules, capHouseCitations, HOUSE_RULES, HOUSE_RULES_META, houseRuleSources, PAYWALL_HOUSE_RULES, PAYWALL_RULES_META, repeatedKeywords } from '../src/lib/roast/house-rules';
import { cleanGuidelineRisks, metadataRules, STORE_GUIDELINES } from '../src/lib/roast/guidelines';
import { checkPriceGaps, mainPlan, paywallLocalization, priceFacts, readLocale, cleanObserved } from '../src/lib/roast/paywall';
import { headlineType, keywordPhrases, overLimit } from '../src/lib/roast/app-store';
import { cleanReviewInsights, feedReviews, findQuote, pageReviews, reviewFacts, reviewsForPrompt, reviewStats, starCounts, type Review } from '../src/lib/roast/reviews';
import { contradiction, dropContradictions } from '../src/lib/roast/contradictions';
import { regionalPriceMedian } from '../src/lib/paywall-reference';
import { numberFacts } from '../src/lib/roast/verify';

test('pricing anchors are dated, sourced and complete', () => {
  assert.match(PRICING.fx.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(PRICING.bigMac.date, /^\d{4}-\d{2}-\d{2}$/);
  for (const c of ['us', 'fr', 'de', 'br', 'jp', 'kr']) assert.ok((PRICING.bigMac.prices as Record<string, unknown>)[c], c);
  assert.ok(PRICING.fx.url.startsWith('https://') && PRICING.bigMac.url.startsWith('https://') && PRICING.netflix.url.startsWith('https://'));
});

test('store prices parse in every storefront format', () => {
  assert.equal(parsePrice('34,99 €', 'EUR'), 34.99);
  assert.equal(parsePrice('¥4,500', 'JPY'), 4500);
  assert.equal(parsePrice('￦44,000', 'KRW'), 44000);
  assert.equal(parsePrice('R$ 149,90', 'BRL'), 149.9);
  assert.equal(parsePrice('$599.00', 'MXN'), 599);
  assert.equal(parsePrice('$1,299.99', 'USD'), 1299.99);
  assert.equal(parsePrice('1.299,99 €', 'EUR'), 1299.99);
  // Paywall plan text read by the model: the recurring amount, never the digits glued together.
  assert.equal(planAmount('$0 for 3 months, then $12.99 / month', 'USD'), 12.99);
  assert.equal(planAmount('R$0 por 3 meses, depois R$23,90/mês', 'BRL'), 23.9);
  assert.equal(planAmount('59,99 € par an', 'EUR'), 59.99);
  assert.equal(planAmount('$9/week', 'USD'), 9);
  assert.equal(planAmount('$79.99/yr. ($6.67/mo.)', 'USD'), 79.99);
  assert.equal(planAmount('$16.99/mo. ($203.88/yr.)', 'USD'), 16.99);
  assert.equal(planAmount('$4.99 first week, then $9.99/week', 'USD'), 9.99);
  assert.equal(planAmount('39.99', 'USD'), 39.99);
  assert.equal(planAmount('Free for 7 days', 'USD'), null);
  assert.equal(currencyOf('R$ 29,90'), 'BRL');
  assert.equal(currencyOf('29,99 €'), 'EUR');
  assert.equal(currencyOf('$9.99'), 'USD');
});

test('language detection reads real store descriptions', () => {
  assert.equal(detectLanguage('HOW TO USE CAL AI: 1) Answer lifestyle questions to build your plan 2) Snap a photo of your meal 3) Get your nutritional breakdown. If you want to get your dream body, Cal AI will help you get there with less time spent than anyone else.'), 'en');
  assert.equal(detectLanguage('Apprends une langue avec l’appli d’enseignement la plus téléchargée au monde ! Duolingo est une appli fun et gratuite pour apprendre plus de 40 langues avec des leçons courtes et des jeux.'), 'fr');
  assert.equal(detectLanguage('Lerne spielend leicht eine neue Sprache mit der beliebtesten Bildungs-App der Welt! Duolingo ist eine unterhaltsame und kostenlose App, mit der du mehr als 40 Sprachen lernen kannst.'), 'de');
  assert.equal(detectLanguage('Aprenda outro idioma com o aplicativo de educação mais baixado do mundo! O Duolingo é um aplicativo divertido e gratuito para você aprender mais de 40 idiomas com lições curtas.'), 'pt');
  assert.equal(detectLanguage('世界で最もダウンロードされている語学アプリDuolingo（デュオリンゴ）では、40以上もの言語が無料で学べます。'), 'ja');
  assert.equal(detectLanguage('전 세계 다운로드 횟수 1위 교육 앱으로 새로운 언어를 배워보세요!'), 'ko');
  assert.equal(detectLanguage('Short text'), null);
});

test('Big Mac burden does not depend on the exchange rate and matches a hand calculation', () => {
  // Cal AI "Unlimited Plan", 21 Nov 2026: 22,99 € in France, $19.99 in the US. Euro area Big Mac 6.19 €, US $6.22.
  const a = affordability(22.99, 'EUR', 'fr', 19.99)!;
  assert.equal(a.bigMacs, 3.7);
  assert.equal(a.usBigMacs, 3.2);
  assert.equal(a.parity, Math.round((22.99 / 6.19) / (19.99 / 6.22) * 100) / 100);
  assert.equal(a.verdict, 'parity');
  const jp = affordability(3000, 'JPY', 'jp', 19.99)!;
  assert.equal(jp.verdict, 'pricier');
  assert.equal(Math.round(toUsd(22.99, 'EUR')! * 100) / 100, Math.round(22.99 * PRICING.fx.rates.USD * 100) / 100);
});

test('only an unambiguous product is compared across storefronts', () => {
  const us = [{ name: 'Unlimited', price: '$29.99' }, { name: 'Unlimited Plan', price: '$19.99' }, { name: 'Unlimited', price: '$9.99' }, { name: 'Streak Restore', price: '$0.99' }];
  const fr = [{ name: 'Unlimited', price: '34,99 €' }, { name: 'Unlimited Plan', price: '22,99 €' }, { name: 'Streak Restore', price: '0,99 €' }];
  assert.equal(matchIap(us, fr)?.home.name, 'Unlimited Plan');
  // Duolingo: the first item differs by store and plans share a name: no comparison rather than a wrong one.
  const duoUs = [{ name: 'Barrel of Gems (1200)', price: '$4.99' }, { name: 'Super Duolingo', price: '$9.99' }, { name: 'Super Duolingo', price: '$83.99' }];
  const duoFr = [{ name: 'Super Duolingo', price: '137,99 €' }, { name: 'Super Duolingo', price: '94,99 €' }];
  assert.equal(matchIap(duoUs, duoFr), null);
  const html = '<div class="text-pair svelte-1"><span>Unlimited Plan</span> <span>22,99&nbsp;€</span> </div><div class="text-pair svelte-1"><span>Size</span> <span>120 MB</span> </div>';
  assert.deepEqual(parseIaps(html), [{ name: 'Unlimited Plan', price: '22,99 €' }]);
});

test('storefront rows flag untranslated pages and price outliers from code', () => {
  const desc = (t: string) => t.repeat(3);
  const fronts: Storefront[] = [
    { country: 'us', available: true, description: desc('Track your meals with the best app for you and your goals. '), shot: 'https://x/a/1.png/392x696bb.png', iaps: [{ name: 'Pro', price: '$19.99' }] },
    { country: 'fr', available: true, description: desc('Track your meals with the best app for you and your goals. '), shot: 'https://x/b/1.png/392x696bb.png', shotLang: 'fr', iaps: [{ name: 'Pro', price: '22,99 €' }] },
    { country: 'jp', available: true, description: desc('Track your meals with the best app for you and your goals. '), shot: 'https://x/a/1.png/300x0w.jpg', iaps: [{ name: 'Pro', price: '¥3,000' }] },
    { country: 'kr', available: false },
  ];
  const { localization, facts } = storeLocalization('us', fronts, ['en', 'fr', 'ja'], '2026-11-21');
  const fr = localization.rows.find(r => r.country === 'fr')!, jp = localization.rows.find(r => r.country === 'jp')!;
  assert.equal(fr.listing, 'untranslated');
  assert.equal(fr.shots, 'translated');
  assert.equal(fr.appSpeaks, true);
  assert.equal(jp.shots, 'same');
  assert.equal(jp.price?.verdict, 'pricier');
  assert.equal(localization.rows.find(r => r.country === 'kr')!.listing, 'unavailable');
  assert.ok(facts.some(f => f.startsWith('0 of 2 non-English storefronts')));
});

test('paywall locale: symbol beats the model on currency, plans are judged against the regional median', () => {
  const o = cleanObserved({ language: 'en', currency: 'USD', plans: [{ price: '59,99 €', period: 'year', preselected: true }, { price: '9,99 €', period: 'week' }] });
  assert.equal(o.currency, 'EUR');
  assert.equal(mainPlan(o.plans)?.period, 'year');
  const median = regionalPriceMedian('health-fitness', 'year', 'Europe')!;
  assert.equal(median.value, 36.16);
  const usd = 59.99 * PRICING.fx.rates.USD;
  const [line] = priceFacts(o, 'health-fitness');
  assert.ok(line.includes(`${Math.round((usd / 36.16 - 1) * 100)}% above`), line);
  const b = cleanObserved({ language: 'pt', currency: 'BRL', plans: [{ price: 'R$ 99,90', period: 'year', preselected: true }] });
  const loc = paywallLocalization(o, b, 'health-fitness', '2026-11-21')!;
  assert.equal(loc.localization.rows[1].name, 'Brazil');
  assert.equal(loc.localization.rows[1].listing, 'translated');
  assert.equal(loc.localization.rows[0].listing, 'unknown'); // English copy, euro prices: market not identifiable
  assert.ok(loc.facts.some(f => f.startsWith("Locale B's yearly plan costs")));
  assert.deepEqual(readLocale({ currency: 'MXN' }, [{ label: null, price: '$199', period: 'year', preselected: true, badge: null }]), { language: null, currency: 'MXN' });
});

test('strict checks drop invented counts, big numbers, price gaps and bare fact ids', () => {
  const facts = numberFacts(['3 of the top 8 grossing apps open screenshot 1 with a benefit caption.']);
  assert.equal(checkBareCounts('3 use a benefit line. 7 use a feature line. Ship it.', facts), '3 use a benefit line. Ship it.');
  assert.equal(dropBareFactIds('24+20 characters, but F2 says the median is 53.'), '24+20 characters, but the median is 53.');
  assert.equal(checkBigNumbers('Add “296 783 avis · 4,7★” to slide 1. Keep it.', [296265]), 'Keep it.');
  assert.equal(checkBigNumbers('Add “296,265 ratings” to slide 1.', [296265]), 'Add “296,265 ratings” to slide 1.');
  assert.equal(checkBigNumbers('226K ratings and no caption. 296K ratings hide. 0.3M fans.', [296265]), '296K ratings hide. 0.3M fans.');
  assert.equal(checkBigNumbers('5.6M ratings.', [5609493]), '5.6M ratings.');
  // The listing's own claims may be quoted back.
  assert.deepEqual(numbersIn('◆ 90 MILLIONS D’UTILISATEURS ◆ plus de 1,200 recettes'), [90e6, 1200]);
  assert.equal(checkBigNumbers('296K ratings and 90M users, none on screen one.', [296265, ...numbersIn('90 MILLIONS D’UTILISATEURS')]), '296K ratings and 90M users, none on screen one.');
  assert.equal(checkPriceGaps('Your yearly is 66% above the median. Fix the button.', [82]), 'Fix the button.');
  assert.equal(checkPriceGaps('Your yearly is 82% above the median.', [82]), 'Your yearly is 82% above the median.');
});

test('guidelines: measured metadata rules, and mislabeled AI flags are dropped', () => {
  assert.equal(metadataRules('Cal AI - Calorie Tracker', 'Food & Macro Counter').length, 0);
  assert.equal(metadataRules('Scanner App', 'Free PDF scanner')[0].id, '2.3.7');
  const risks = cleanGuidelineRisks([
    { id: '2.3.3', evidence: 'Description says analysis requires subscription, no price shown.', fix: 'State the price.' },
    { id: '2.3.3', evidence: 'Slide 3 is a stock casino photo, not the app in use.', fix: 'Replace it with the app.' },
    { id: '9.9', evidence: 'Something else entirely here.', fix: 'x' },
  ], STORE_GUIDELINES);
  // The price-notice flag filed under 2.3.3 is moved to 2.3.2; the unknown id is dropped.
  assert.deepEqual(risks.map(r => r.id), ['2.3.2', '2.3.3']);
  assert.match(risks[1].evidence, /casino/);
  assert.match(risks[1].url, /#2\.3\.3$/);
  const relabeled = cleanGuidelineRisks([{ id: '2.3.3', evidence: 'Screenshots show ratings but no subscription or per-scan pricing.', fix: 'State the price in a caption.' }], STORE_GUIDELINES);
  assert.equal(relabeled[0].id, '2.3.2');
});

test('keyword phrases come from the title descriptor and subtitle', () => {
  assert.deepEqual(keywordPhrases('Cal AI - Calorie Tracker', 'Food & Macro Counter'), ['calorie tracker', 'macro counter']);
  assert.deepEqual(keywordPhrases('Umax', 'Get your ratings'), ['get your ratings']);
});

test('reviews: stars are counted by code and every quote must be word for word in a review', () => {
  const html = `<script type="application/json" id="serialized-server-data">${JSON.stringify([{ data: { shelf: { items: [
    { review: { id: '1', rating: '1', title: 'Scam', contents: 'I HAVE TO INVITE 3 FRIENDS JUST TO SEE MY RATINGS, total waste.', date: '2026-11-11T10:00:00.000Z' } },
    { review: { id: '2', rating: 5, title: 'Love it', contents: 'It gives great advice on things you need to work on every day.', date: '2026-07-20T10:00:00.000Z' } },
    { review: { id: '1', rating: '1', title: 'Scam', contents: 'duplicate of the first', date: '2026-11-11T10:00:00.000Z' } },
  ] }, ratingCounts: [43268, 2730.0000001, 1201, 557, 4012] } }])}</script>`;
  const stars = starCounts(html)!;
  assert.deepEqual(stars, [43268, 2730, 1201, 557, 4012]);
  const page = pageReviews(html);
  assert.equal(page.length, 2);
  assert.equal(page[0].date, '2026-11-11');
  const recent: Review[] = feedReviews({ feed: { entry: Array.from({ length: 12 }, (_, i) => ({ id: { label: `r${i}` }, 'im:rating': { label: i < 9 ? '1' : '5' }, title: { label: 't' }, content: { label: 'Paid for image that never generated at all' }, updated: { label: `2026-10-${10 + i}T00:00:00-07:00` } })) } });
  const stats = reviewStats(stars, [...page, ...recent]);
  assert.equal(stats.total, 51768);
  assert.deepEqual(stats.low, { count: 4569, share: 8.8 });
  assert.deepEqual(stats.recent, { total: 12, low: 9, from: '2026-10-10', to: '2026-10-21' });
  assert.ok(reviewFacts(stats, [11.2, 3, 20]).some(f => f.startsWith('9 of the 12 most recent written reviews are 1–2★')));
  const list = reviewsForPrompt([...page, ...recent]);
  assert.ok(list[0].stars <= 3);
  // The quote is searched in the named review first, then in any; an invented quote drops the complaint.
  assert.equal(findQuote('i have to invite 3 friends', list, 0)?.id, list.find(r => r.id === '1')!.id);
  const clean = cleanReviewInsights({ complaints: [
    { theme: 'Invite gate', review: 'R1', quote: 'I HAVE TO INVITE 3 FRIENDS JUST TO SEE MY RATINGS', fix: 'Give one free scan.' },
    { theme: 'Crashes', review: 'R2', quote: 'the app crashes every single time', fix: 'Fix it.' },
    { theme: 'Praise is not a complaint', review: 'R9', quote: 'gives great advice on things you need', fix: 'x' },
  ], praise: { review: 'R3', quote: 'gives great advice on things you need to work on' }, caption: 'Advice on what to fix' }, list);
  assert.deepEqual(clean.complaints.map(c => c.theme), ['Invite gate']);
  assert.equal(clean.complaints[0].stars, 1);
  assert.equal(clean.praise?.stars, 5);
  assert.equal(clean.caption, 'Advice on what to fix');
  assert.equal(starCounts('<html></html>'), null);
});

test('where to localize first: what is missing, most existing ratings first', () => {
  const en = 'Track your meals with the best app for you and your goals. '.repeat(3), es = 'Controla tus comidas con la mejor app para ti y tus objetivos, más fácil que nunca para los que quieren. '.repeat(2);
  const fronts: Storefront[] = [
    { country: 'us', available: true, description: en, shot: 'https://x/a/1.png/392x696bb.png', ratings: 300000 },
    { country: 'fr', available: true, description: en, shot: 'https://x/b/1.png/392x696bb.png', shotLang: 'fr', ratings: 12144 },
    { country: 'es', available: true, description: es, shot: 'https://x/a/1.png/300x0w.jpg', ratings: 17320 },
    { country: 'de', available: true, description: en, shot: 'https://x/a/1.png/300x0w.jpg', ratings: 10380 },
    { country: 'jp', available: true, description: en, shot: 'https://x/a/1.png/300x0w.jpg' },
  ];
  const { localization, facts } = storeLocalization('us', fronts, [], '2026-11-21');
  assert.deepEqual(localization.priority?.map(p => [p.country, p.missing]), [['es', 'screenshots'], ['fr', 'description'], ['de', 'both']]);
  assert.ok(facts.some(f => f.startsWith('Storefronts still to localize, most existing ratings first: Spain (17,320 ratings; missing screenshots)')));
});

test('statements the listing facts prove false are dropped, and nothing else', () => {
  const fr = 'Yuka scanne les produits alimentaires et cosmétiques pour décrypter leur composition et évaluer leur impact sur la santé. Pour chaque produit, vous obtenez une note et une fiche détaillée avec les additifs.';
  const yuka = { name: 'Yuka - Scan de produits', subtitle: 'Analyse de produits', description: fr, hasDescriptor: true, hasVideo: false, ratings: 296265, screenshots: 10, daysSinceUpdate: 9 };
  // The three errors seen live on 21 Nov 2026.
  assert.ok(contradiction('Keyword-first title, then an English subtitle in a French store.', yuka));
  assert.ok(contradiction('The title is the brand only; the subtitle does the keyword work alone.', yuka));
  assert.ok(contradiction('It was last updated over a year ago and it shows.', yuka));
  assert.ok(contradiction('The listing looks abandoned.', yuka));
  assert.ok(contradiction('Only six screenshots for an app this big.', yuka));
  assert.ok(contradiction('A handful of ratings will not sell this.', yuka));
  // True or unprovable lines are left alone.
  for (const ok of ['296K ratings at 4.7★ and none of it is on screen one.', 'Screenshot 1 labels a feature instead of the outcome.', '0 of the top 8 open screenshot 1 with a brand-only caption.',
    'No preview video; test a 10 to 15 second one.', 'Every screenshot is in English.', 'Subtitle “Scan Food in English” would repeat the title.', 'The subtitle repeats “produits” for no reason.']) assert.equal(contradiction(ok, yuka), null, ok);
  // An English subtitle on a French page is a fact, not an error, when the subtitle really is English.
  assert.equal(contradiction('An English subtitle in a French store.', { ...yuka, subtitle: 'Check What’s in Your Products' }), null);
  assert.equal(contradiction('No preview video anywhere.', { ...yuka, hasVideo: true }) !== null, true);
  const out = dropContradictions('The title is the brand only. Put the ratings on screenshot 1.', yuka);
  assert.equal(out.text, 'Put the ratings on screenshot 1.');
  assert.equal(out.removed.length, 1);
});

test('caption types collapse to four stable ones', () => {
  assert.equal(headlineType('benefit', 'Predict your next period'), 'message');
  assert.equal(headlineType('feature', 'Routines that evolve'), 'message');
  assert.equal(headlineType('claim', 'The #1 app'), 'message');
  assert.equal(headlineType('social-proof', 'App of the Year'), 'social-proof');
  assert.equal(headlineType('benefit', ''), 'none');
  assert.equal(headlineType('none', 'x'), 'none');
  // Name and subtitle proposals must fit Apple's 30 characters.
  assert.equal(overLimit('Title “Yuka: scan de produits”, subtitle “Analysez alimentaire et cosmétique”.'), true);
  assert.equal(overLimit('Keep the name; subtitle “Snap a Meal, Count Macros”.'), false);
});

test('roast-session checklist: every rule has public session links and a plausible count', () => {
  assert.ok(HOUSE_RULES.length >= 12);
  assert.equal(HOUSE_RULES_META.sessions, 20);
  for (const r of HOUSE_RULES) {
    assert.ok(r.sessions >= 1 && r.sessions <= r.of, r.id);
    assert.equal(r.sessions, r.sources.length, r.id);
    assert.ok(r.sources.every(s => /^https:\/\/(x\.com\/david_attisaas\/status\/\d+|www\.youtube\.com\/watch\?v=[\w-]+)$/.test(s.url) && /^2026-\d\d-\d\d$/.test(s.date)), r.id);
    assert.ok(!/index/i.test(r.rule), 'no platform-behavior claim in a rule');
  }
  // Rules the listing already follows are not offered; the rest become sources numbered after the retrieved notes.
  const all = { repeatsKeyword: true, screenshots: 5, hasVideo: false, ratings: 12, toLocalize: 3, lowercaseName: false, emDashes: 0 };
  const done = { repeatsKeyword: false, screenshots: 10, hasVideo: true, ratings: 50000, toLocalize: 0, lowercaseName: false, emDashes: 0 };
  assert.equal(applicableRules(all).length, HOUSE_RULES.length);
  assert.deepEqual(HOUSE_RULES.filter(r => !applicableRules(done).includes(r)).map(r => r.id).sort(), ['localize', 'no-repeat', 'preview-video', 'ratings', 'ten-slots']);
  const sources = houseRuleSources(9, applicableRules(done));
  assert.equal(sources[0].id, 's10');
  assert.ok(sources.every(s => s.who === 'David Attias' && s.mentor === 'david-attias' && s.summary.includes('recorded sessions')));
});

test('repeated title keywords, em dashes and spelled-out counts are caught by code', () => {
  assert.deepEqual(repeatedKeywords('Fit Coach', 'Coach Fitness'), ['coach']);
  assert.deepEqual(repeatedKeywords('Yuka - Scan de produits', 'Analyse de produits'), ['produits']);
  assert.deepEqual(repeatedKeywords('Cal AI - Calorie Tracker', 'Food & Macro Counter'), []);
  assert.deepEqual(repeatedKeywords('Duolingo: Learn Languages', 'Spanish, French, Chess & Math'), []);
  assert.equal(noEmDash('Adding a preview video—only 1 of top 8 use one.'), 'Adding a preview video, only 1 of top 8 use one.');
  assert.equal(noEmDash('Slots 2–4 are fine — keep them.'), 'Slots 2-4 are fine, keep them.');
  const facts = numberFacts(['1 of the top 8 grossing apps have an app preview video.']);
  assert.equal(checkSpelledCounts('Three of eight top apps have one. One of the top eight has a video. Ship it.', facts), 'One of the top eight has a video. Ship it.');
  assert.equal(checkSpelledCounts('None of them hide the offer.', facts), 'None of them hide the offer.');
});

test('paywall checklist: sourced rules, nothing deceptive, one session rule per section, no empty boxes', () => {
  assert.ok(PAYWALL_HOUSE_RULES.length >= 12);
  assert.equal(PAYWALL_RULES_META.sessions, 20);
  for (const r of PAYWALL_HOUSE_RULES) {
    assert.ok(r.sessions >= 1 && r.sessions <= r.of && r.sessions === r.sources.length, r.id);
    assert.ok(r.sources.every(s => /^https:\/\/(x\.com\/david_attisaas\/status\/\d+|www\.youtube\.com\/watch\?v=[\w-]+)$/.test(s.url)), r.id);
    assert.ok(!/fake|invent|apple (forbids|requires|does not allow)/i.test(r.rule), r.id);
  }
  assert.ok(PAYWALL_RULES_META.limits.some(l => /invent reviews/.test(l)));
  const all = [{ id: 's1', title: 'Alex Slater: test plans on ARPU' }, { id: 's10', title: 'Roast My App sessions: Show two plans at most' }, { id: 's11', title: 'Roast My App sessions: If you keep a trial' }];
  assert.deepEqual(capHouseCitations([{ sources: ['s10', 's11', 's1'] }], all)[0].sources, ['s10', 's1']);
  const filled = fillEmpty({ verdict: '', leak: { issue: 'No trial.', why: '', fix: 'Add a 3-day trial on yearly.' }, actions: { fixNow: '', testNext: '', ignore: 'Icons.' } },
    [{ score: 7, roast: 'Fine.', fix: 'Keep.' }, { score: 2, roast: 'No proof anywhere.', fix: 'Add reviews.' }]);
  assert.equal(filled.verdict, 'No proof anywhere.');
  assert.equal(filled.actions.fixNow, 'Add a 3-day trial on yearly.');
  assert.ok(filled.actions.testNext.length > 10);
  assert.equal(filled.actions.ignore, 'Icons.');
});
