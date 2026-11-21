import { test } from 'node:test';
import assert from 'node:assert/strict';
import { affordability, currencyOf, detectLanguage, matchIap, parseIaps, parsePrice, planAmount, PRICING, storeLocalization, toUsd, type Storefront } from '../src/lib/roast/localization';
import { checkBareCounts, checkBigNumbers, dropBareFactIds } from '../src/lib/roast/strict';
import { cleanGuidelineRisks, metadataRules, STORE_GUIDELINES } from '../src/lib/roast/guidelines';
import { checkPriceGaps, mainPlan, paywallLocalization, priceFacts, readLocale, cleanObserved } from '../src/lib/roast/paywall';
import { keywordPhrases } from '../src/lib/roast/app-store';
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
  assert.equal(risks.length, 1);
  assert.match(risks[0].evidence, /casino/);
  assert.match(risks[0].url, /#2\.3\.3$/);
});

test('keyword phrases come from the title descriptor and subtitle', () => {
  assert.deepEqual(keywordPhrases('Cal AI - Calorie Tracker', 'Food & Macro Counter'), ['calorie tracker', 'macro counter']);
  assert.deepEqual(keywordPhrases('Umax', 'Get your ratings'), ['get your ratings']);
});
