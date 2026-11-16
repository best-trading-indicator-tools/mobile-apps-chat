import 'server-only';
import { createHash } from 'node:crypto';
import { BENCHMARK_TABLES as T, REPORTS, getTable, type TableRef } from '../seo/benchmarks';
import { TRACKS, type TrackId } from './tracks';

// Growth IQ questions are computed from the same dated report tables as /benchmarks, so an answer
// can't drift from its source. The answer key stays on the server; the browser only gets prompts.

export type Question = { id: string; prompt: string; options: string[]; answer: number; explanation: string; href: string; source: string };

const rows = (ref: TableRef) => getTable(ref).rows;
const col = (ref: TableRef, name: string) => getTable(ref).header.indexOf(name);
const num = (s: string) => Number(String(s).replace(/[^\d.-]/g, ''));
const lead = (s: string) => s.split(' (')[0].trim();

/** Stable order per question id, so the right answer isn't always first and reloads don't reshuffle. */
function shuffle(id: string, options: string[], correct: string): { options: string[]; answer: number } {
  const keyed = options.map(o => ({ o, k: createHash('sha256').update(id + '|' + o).digest('hex') }));
  const sorted = keyed.sort((a, b) => a.k.localeCompare(b.k)).map(x => x.o);
  return { options: sorted, answer: sorted.indexOf(correct) };
}

function q(id: string, prompt: string, correct: string, distractors: string[], explanation: string, href: string, ref: TableRef): Question {
  const all = [...new Set([correct, ...distractors])];
  if (all.length < 3) throw new Error(`Growth IQ ${id}: not enough distinct options`);
  return { id, prompt, ...shuffle(id, all.slice(0, 4), correct), explanation, href: '/benchmarks/' + href, source: REPORTS[ref.report].name };
}

/** The unique best (or worst) row by a numeric column; a tie would make the question unfair, so it throws. */
function extreme(list: { label: string; value: number }[], dir: 'max' | 'min', id: string) {
  const sorted = [...list].sort((a, b) => dir === 'max' ? b.value - a.value : a.value - b.value);
  if (sorted[0].value === sorted[1]?.value) throw new Error(`Growth IQ ${id}: tie for ${dir}`);
  return { best: sorted[0], others: sorted.slice(1) };
}
/** Three plausible but wrong labels: spread across the rest of the list, not just the runners-up. */
const spread = <X,>(xs: X[]) => [xs[0], xs[Math.floor(xs.length / 2)], xs[xs.length - 1]].filter((x, i, a) => x !== undefined && a.indexOf(x) === i);

function numeric(value: string, fmt: (n: number) => string): string[] {
  const v = num(value);
  return [0.35, 2.2, 3.6].map(f => fmt(v * f));
}
const pctFmt = (digits: number) => (n: number) => n.toFixed(digits) + '%';
const usd = (n: number) => '$' + n.toFixed(2);

function paywalls(): Question[] {
  const drop = rows(T.drop), dropHead = getTable(T.drop).header;
  const vp = drop.find(r => r[0].startsWith('View → paid'))!;
  const regions = dropHead.slice(2).map((label, i) => ({ label, value: num(vp[i + 2]) }));
  const r = extreme(regions, 'max', 'pw-region');
  const cats = rows(T.viewPaid()).filter(x => x[0] !== 'All categories').map(x => ({ label: x[0], value: num(lead(x[col(T.viewPaid(), 'All')])) }));
  const c = extreme(cats, 'max', 'pw-category');
  const share = (ref: TableRef, row: string, labels: string[]) => { const t = getTable(ref); const x = t.rows.find(y => y[0] === row)!; return labels.map(l => ({ label: l, value: num(x[t.header.indexOf(l)]) })); };
  const plans = ['Weekly', 'Monthly', 'Annual', 'Lifetime'];
  const rev = extreme(share(T.revenueShare, 'Overall', plans), 'max', 'pw-revenue');
  const revHf = extreme(share(T.revenueShare, 'Health & Fitness', plans), 'max', 'pw-revenue-hf');
  const pre = extreme(share(T.preselected, 'Overall', plans), 'max', 'pw-preselected');
  const counts = extreme(share(T.planCount, 'All categories', ['1', '2', '3', '4+']), 'max', 'pw-plan-count');
  const lengths = ['1–3 days', '4–7 days', '8+ days'];
  const trial = extreme(share(T.trialLength, 'Overall', lengths), 'max', 'pw-trial');
  const trialEdu = extreme(share(T.trialLength, 'Education', lengths), 'max', 'pw-trial-edu');
  const weekly = rows(T.price('Weekly')).filter(x => x[0] !== 'All categories').map(x => ({ label: x[0], value: num(lead(x[col(T.price('Weekly'), 'US')])) }));
  const w = extreme(weekly, 'max', 'pw-weekly');
  const planLabel = (n: string) => n === '1' ? 'One plan' : n === '4+' ? 'Four or more' : `${n} plans`;
  return [
    q('pw-view-paid', 'What is the median 30-day paywall view → paid rate for subscription apps, all regions?', lead(vp[1]), numeric(vp[1], pctFmt(2)),
      `The median app converts ${lead(vp[1])} of paywall viewers into payers within 30 days, with or without a trial.`, 'paywall-conversion-rate', T.drop),
    q('pw-region', 'Which region has the highest median paywall view → paid rate?', r.best.label, spread(r.others).map(x => x.label),
      `${r.best.label} leads at ${r.best.value}%; the all-region median is ${lead(vp[1])}.`, 'paywall-conversion-rate', T.drop),
    q('pw-category', 'Which app category has the highest median paywall view → paid rate (all regions)?', c.best.label, spread(c.others).map(x => x.label),
      `${c.best.label} apps convert a median ${c.best.value}% of paywall viewers within 30 days.`, 'paywall-conversion-rate', T.viewPaid()),
    q('pw-revenue', 'Which plan length earns the largest share of subscription revenue overall?', rev.best.label, rev.others.map(x => x.label),
      `${rev.best.label} plans bring ${rev.best.value}% of revenue across all apps.`, 'subscription-plan-mix', T.revenueShare),
    q('pw-revenue-hf', 'In Health & Fitness apps, which plan length earns the most revenue?', revHf.best.label, revHf.others.map(x => x.label),
      `Unlike most categories, Health & Fitness earns ${revHf.best.value}% of revenue from ${revHf.best.label.toLowerCase()} plans.`, 'subscription-plan-mix', T.revenueShare),
    q('pw-preselected', 'Which plan do paywalls pre-select most often?', pre.best.label, pre.others.map(x => x.label),
      `${pre.best.value}% of paywalls pre-select the ${pre.best.label.toLowerCase()} plan.`, 'subscription-plan-mix', T.preselected),
    q('pw-plan-count', 'How many plan lengths does the most common main paywall show?', planLabel(counts.best.label), counts.others.map(x => planLabel(x.label)),
      `${counts.best.value}% of main paywalls show ${planLabel(counts.best.label).toLowerCase()}.`, 'subscription-plan-mix', T.planCount),
    q('pw-trial', 'Which trial length gets the most trial starts across all apps?', trial.best.label, trial.others.map(x => x.label),
      `${trial.best.value}% of trial starts are ${trial.best.label} trials.`, 'trial-length', T.trialLength),
    q('pw-trial-edu', 'In Education apps, which trial length gets the most trial starts?', trialEdu.best.label, trialEdu.others.map(x => x.label),
      `Education is an exception: ${trialEdu.best.value}% of its trial starts are ${trialEdu.best.label}.`, 'trial-length', T.trialLength),
    q('pw-weekly', 'Which category has the highest median weekly price in the US?', w.best.label, spread(w.others).map(x => x.label),
      `${w.best.label} apps charge a median $${w.best.value.toFixed(2)} a week in the US.`, 'subscription-prices', T.price('Weekly')),
  ];
}

function subscriptions(): Question[] {
  const drop = rows(T.drop), head = getTable(T.drop).header;
  const tp = drop.find(r => r[0] === 'Trial → paid')!;
  const regions = head.slice(2).map((label, i) => ({ label, value: num(tp[i + 2]) }));
  const r = extreme(regions, 'max', 'sub-region');
  const c24 = drop.find(r => r[0] === 'Trials canceled within 24 hours')!;
  const cancelRegions = extreme(head.slice(2).map((label, i) => ({ label, value: num(c24[i + 2]) })), 'max', 'sub-cancel-region');
  const cancelCats = extreme(rows(T.cancel).filter(x => x[0].endsWith(', all regions')).map(x => ({ label: x[0].replace(', all regions', ''), value: num(x[2]) })), 'min', 'sub-cancel-cat');
  const install = extreme(rows(T.installLtv).map(x => ({ label: x[0], value: num(x[1]) })), 'max', 'sub-install-ltv');
  const country = extreme(rows(T.ltvCountry).map(x => ({ label: x[1], value: num(x[2]) })), 'max', 'sub-country');
  const disc = rows(T.discountRevenue);
  const deep = disc.find(x => x[0] === 'More than 60% off')!;
  const discUse = extreme(rows(T.discountUse).filter(x => ['Weekly', 'Monthly', 'Annual'].includes(x[0])).map(x => ({ label: x[0], value: num(x[1]) })), 'max', 'sub-discount-plan');
  const cats = extreme(rows(T.trialPaid()).filter(x => x[0] !== 'All categories').map(x => ({ label: x[0], value: num(lead(x[col(T.trialPaid(), 'All')])) })), 'max', 'sub-category');
  return [
    q('sub-trial-paid', 'What is the median trial → paid conversion rate, all regions?', tp[1], numeric(tp[1], pctFmt(1)),
      `A median ${tp[1]} of trials convert to a first payment.`, 'trial-to-paid-conversion', T.drop),
    q('sub-region', 'Which region converts the highest share of trials to paid?', r.best.label, spread(r.others).map(x => x.label),
      `${r.best.label}: ${r.best.value}% of trials convert, against ${tp[1]} across all regions.`, 'trial-to-paid-conversion', T.drop),
    q('sub-cancel', 'What share of trials are cancelled (auto-renew turned off) within 24 hours, all regions?', c24[1], numeric(c24[1], pctFmt(1)),
      `${c24[1]} of trials are cancelled within a day. Cancelled trials can still be won back before they end.`, 'trial-cancellation-rate', T.drop),
    q('sub-cancel-region', 'Where are trials cancelled fastest (share cancelled within 24 hours)?', cancelRegions.best.label, spread(cancelRegions.others).map(x => x.label),
      `${cancelRegions.best.label}: ${cancelRegions.best.value}% cancelled within 24 hours.`, 'trial-cancellation-rate', T.drop),
    q('sub-cancel-cat', 'Which category has the lowest share of trials cancelled within 24 hours?', cancelCats.best.label, spread(cancelCats.others).map(x => x.label),
      `${cancelCats.best.label}: ${cancelCats.best.value}% cancelled within 24 hours.`, 'trial-cancellation-rate', T.cancel),
    q('sub-install-ltv', 'Which category has the highest 12-month LTV per install?', install.best.label, spread(install.others).map(x => x.label),
      `${install.best.label} earns ${'$' + install.best.value.toFixed(2)} per install in 12 months (global median).`, 'subscription-ltv', T.installLtv),
    q('sub-country', 'Which country has the highest median one-year subscriber LTV?', country.best.label, spread(country.others).map(x => x.label),
      `${country.best.label} leads at $${country.best.value}; the US median is ${rows(T.ltvCountry).find(x => x[1] === 'US')?.[2] ?? 'lower'}.`, 'subscription-ltv', T.ltvCountry),
    q('sub-discount', 'With a first-payment discount above 60%, what is six-month revenue per subscriber when full price earns $100?', deep[1], disc.filter(x => x !== deep).map(x => x[1]),
      `Deep discounts left ${deep[1]} per subscriber after six months, in the same apps that earned $100 at full price.`, 'subscription-discounts', T.discountRevenue),
    q('sub-discount-plan', 'Which plan sells the largest share of first payments at a discount?', discUse.best.label, discUse.others.map(x => x.label),
      `${discUse.best.value}% of ${discUse.best.label.toLowerCase()} first payments are discounted.`, 'subscription-discounts', T.discountUse),
    q('sub-category', 'Which category has the highest median trial → paid rate (all regions)?', cats.best.label, spread(cats.others).map(x => x.label),
      `${cats.best.label} converts a median ${cats.best.value}% of trials.`, 'trial-to-paid-conversion', T.trialPaid()),
  ];
}

function acquisition(): Question[] {
  const overall = rows(T.metaOverall);
  const m = (row: string) => overall.find(x => x[0] === row)![1];
  const fmt = (v: string) => v.includes('$') ? usd : pctFmt(v.includes('.') ? 1 : 0);
  const format = rows(T.metaFormat);
  const fCost = col(T.metaFormat, 'D7 cost per payer');
  const cheaper = [...format].sort((a, b) => num(a[fCost]) - num(b[fCost]))[0][0];
  const placements = rows(T.metaPlacements);
  const cpm = extreme(placements.map(x => ({ label: x[0], value: num(x[1]) })), 'min', 'acq-placement-cpm');
  const ctr = extreme(placements.map(x => ({ label: x[0], value: num(x[2]) })), 'max', 'acq-placement-ctr');
  const cat = extreme(rows(T.metaCategory).map(x => ({ label: x[0], value: num(x[2]) })), 'max', 'acq-category');
  const country = extreme(rows(T.metaCountryRoas).map(x => ({ label: x[0], value: num(x[1]) })), 'max', 'acq-country');
  const hook = getTable(T.metaHook); const hookRow = hook.rows.find(x => x[0].startsWith('D7 payer cost by hook'))!;
  const thirds = extreme(hook.header.slice(1).map((label, i) => ({ label, value: num(hookRow[i + 1]) })), 'min', 'acq-hook');
  return [
    q('acq-cpm', 'What is the median Meta CPM for subscription apps?', m('CPM'), numeric(m('CPM'), usd), `Median CPM: ${m('CPM')} per 1,000 impressions.`, 'meta-ads', T.metaOverall),
    q('acq-cpi', 'What is the median Meta cost per install for subscription apps?', m('CPI'), numeric(m('CPI'), usd), `Median CPI: ${m('CPI')}.`, 'meta-ads', T.metaOverall),
    q('acq-roas', 'What is the median day-7 gross ROAS on Meta for subscription apps?', m('D7 gross ROAS'), numeric(m('D7 gross ROAS'), fmt(m('D7 gross ROAS'))),
      `Median day-7 gross ROAS: ${m('D7 gross ROAS')}, so most campaigns pay back after the first week, if at all.`, 'meta-ads-roas', T.metaOverall),
    q('acq-hook-rate', 'What is the median 3-second video hook rate on Meta?', m('Video hook rate'), numeric(m('Video hook rate'), fmt(m('Video hook rate'))),
      `Median hook rate: ${m('Video hook rate')} of impressions.`, 'meta-ads', T.metaOverall),
    q('acq-format', 'Video or image ads: which had the lower day-7 cost per paying user?', cheaper, ['Video', 'Image', 'About the same'].filter(x => x !== cheaper),
      `${format.map(x => `${x[0]}: ${x[fCost]}`).join(', ')} per payer by day 7.`, 'meta-ads', T.metaFormat),
    q('acq-placement-cpm', 'Which Meta placement had the cheapest CPM?', cpm.best.label, spread(cpm.others).map(x => x.label),
      `${cpm.best.label}: $${cpm.best.value.toFixed(2)} CPM.`, 'meta-ads', T.metaPlacements),
    q('acq-placement-ctr', 'Which Meta placement had the highest link click-through rate?', ctr.best.label, spread(ctr.others).map(x => x.label),
      `${ctr.best.label}: ${ctr.best.value}% link CTR, though its CPM was also the highest.`, 'meta-ads', T.metaPlacements),
    q('acq-category', 'Which App Store category had the best day-7 ROAS on Meta?', cat.best.label, spread(cat.others).map(x => x.label),
      `${cat.best.label}: ${cat.best.value}% day-7 ROAS.`, 'meta-ads-roas', T.metaCategory),
    q('acq-country', 'Which country had the highest median day-7 ROAS on Meta?', country.best.label, spread(country.others).map(x => x.label),
      `${country.best.label}: ${country.best.value}% median day-7 ROAS.`, 'meta-ads-roas', T.metaCountryRoas),
    q('acq-hook', 'Grouping ads by hook rate, which third had the lowest day-7 cost per paying user?', thirds.best.label, thirds.others.map(x => x.label),
      `The ${thirds.best.label.toLowerCase()} of hook rates had the lowest payer cost ($${thirds.best.value}): the highest hook rates came with pricier auctions.`, 'meta-ads', T.metaHook),
  ];
}

let cache: Record<TrackId, Question[]> | undefined;
export function trackQuestions(track: TrackId): Question[] {
  cache ??= { paywalls: paywalls(), subscriptions: subscriptions(), acquisition: acquisition() };
  return cache[track];
}

/** What the browser may see before grading. */
export function publicQuestions(track: TrackId) {
  return trackQuestions(track).map(({ id, prompt, options }) => ({ id, prompt, options }));
}

export function grade(track: TrackId, answers: number[]) {
  const questions = trackQuestions(track);
  if (answers.length !== questions.length) throw new Error('Answer every question.');
  const results = questions.map((x, i) => ({ id: x.id, chosen: answers[i], correct: x.answer, right: answers[i] === x.answer, explanation: x.explanation, href: x.href, source: x.source }));
  const score = results.filter(r => r.right).length;
  return { track, score, total: questions.length, passed: score / questions.length >= TRACKS[track].pass, results };
}
