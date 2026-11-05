// Original arithmetic from Dave’s Views → MRR artifact; shared by the website and its arithmetic checks.
export const MONTHS = 21;
export const FORMATS = [
    { key: "slides", label: "Slideshows", note: "TikTok and Instagram photo carousels", color: "var(--s1)", views: 500000, rate: 0.10, cpm: 1 },
    { key: "short", label: "Short-form videos", note: "TikToks, Reels and Shorts you post yourself", color: "var(--s2)", views: 300000, rate: 0.20, cpm: 2 },
    { key: "ugc", label: "UGC creator videos", note: "Paid creators posting on their own accounts", color: "var(--s3)", views: 100000, rate: 0.30, cpm: 4 },
    { key: "yt", label: "Long-form YouTube", note: "Reviews, tutorials and sponsorships", color: "var(--s4)", views: 0, rate: 0.60, cpm: 15 }
  ];

/** @type {Record<string, number>} */
export const DEFAULTS = { conv: 3, trial: 0, tStart: 10, tPaid: 30, tLen: 7, price: 9.99, churn: 12, fee: 15, target: 10000 };
  for (const f of FORMATS) { DEFAULTS["v_" + f.key] = f.views; DEFAULTS["r_" + f.key] = f.rate; DEFAULTS["c_" + f.key] = f.cpm; }
export const convRate = (s) => (s.trial ? (s.tStart / 100) * (s.tPaid / 100) : s.conv / 100);
export const PLAN_INTERVALS = [
  { value: 0, label: 'Weekly', months: 12 / 52 },
  { value: 1, label: 'Monthly', months: 1 },
  { value: 2, label: 'Annual', months: 12 },
];
// Shares describe the active paying subscriber mix. One blended monthly churn
// assumption is used by this monthly-equivalent MRR model, not renewal cash flows.
export function subscriptionPlans(s) {
  return Array.from({ length: s.planCount || 1 }, (_, i) => ({
    price: s['p'+i+'_price'] ?? s.price,
    interval: s['p'+i+'_interval'] ?? 1,
    share: s['p'+i+'_share'] ?? 100,
  }));
}
export function setPlanShare(s, index, value) {
  const plans = subscriptionPlans(s), share = Math.max(0, Math.min(100, value));
  if (plans.length === 1) return { ...s, p0_share: 100 };
  const others = plans.reduce((sum, p, i) => sum + (i === index ? 0 : p.share), 0);
  const next = { ...s, ['p'+index+'_share']: share };
  plans.forEach((p, i) => { if (i !== index) next['p'+i+'_share'] = others > 0 ? (100-share)*p.share/others : (100-share)/(plans.length-1); });
  return next;
}
export function normalizeScenario(input) {
  const clean = { ...DEFAULTS };
  const ranges = { conv: [0, 100], trial: [0, 1], tStart: [0, 100], tPaid: [0, 100], tLen: [0, 30], price: [0, 100000], churn: [0.1, 100], fee: [0, 100], target: [1, 1e10] };
  for (const f of FORMATS) { ranges['v_'+f.key] = [0, 1e12]; ranges['r_'+f.key] = [0, 100]; ranges['c_'+f.key] = [0, 100000]; }
  for (const [key, [min, max]] of Object.entries(ranges)) {
    if (typeof input?.[key] === 'number' && Number.isFinite(input[key])) clean[key] = Math.max(min, Math.min(max, input[key]));
  }
  clean.trial = clean.trial === 1 ? 1 : 0;
  if (![3, 7, 14, 30].includes(clean.tLen)) clean.tLen = DEFAULTS.tLen;
  if (![0, 15, 30].includes(clean.fee)) clean.fee = DEFAULTS.fee;
  clean.planCount = Number.isInteger(input?.planCount) ? Math.max(1, Math.min(4, input.planCount)) : 1;
  let shareTotal = 0;
  for (let i = 0; i < clean.planCount; i++) {
    const number = (key, fallback, max) => typeof input?.[key] === 'number' && Number.isFinite(input[key]) ? Math.max(0, Math.min(max, input[key])) : fallback;
    clean['p'+i+'_price'] = number('p'+i+'_price', clean.price, 100000);
    clean['p'+i+'_interval'] = [0,1,2].includes(input?.['p'+i+'_interval']) ? input['p'+i+'_interval'] : 1;
    clean['p'+i+'_share'] = number('p'+i+'_share', 100 / clean.planCount, 100);
    shareTotal += clean['p'+i+'_share'];
  }
  clean.price = 0;
  for (let i = 0; i < clean.planCount; i++) {
    clean['p'+i+'_share'] = shareTotal > 0 ? clean['p'+i+'_share'] / shareTotal * 100 : 100 / clean.planCount;
    clean.price += clean['p'+i+'_price'] / PLAN_INTERVALS[clean['p'+i+'_interval']].months * clean['p'+i+'_share'] / 100;
  }
  return clean;
}

export function exampleScenario(kind) {
  const noViews = Object.fromEntries(FORMATS.map(f => ['v_'+f.key, 0]));
  const values = kind === 'creator' ? { v_ugc: 100000, r_ugc: 0.3, c_ugc: 5 }
    : kind === 'trial' ? { v_short: 1000000, r_short: 0.2, trial: 1, tStart: 10, tPaid: 20 }
      : { v_short: 1000000, r_short: 0.2, target: 10000 };
  return normalizeScenario({ ...DEFAULTS, ...noViews, ...values });
}
export function simulate(input) {
    const s = normalizeScenario(input);
    const cv = convRate(s), delay = s.trial ? Math.min(1, s.tLen / 30) : 0;
    const ch = s.churn / 100, keep = 1 - s.fee / 100;
    const active = {}, prevDl = {}, zeroFmt = {};
    for (const f of FORMATS) { active[f.key] = 0; prevDl[f.key] = 0; zeroFmt[f.key] = 0; }
    const rows = [{ m: 0, views: 0, downloads: 0, trials: 0, newSubs: 0, churned: 0, active: 0, mrr: 0, net: 0, cost: 0, profit: 0, cumProfit: 0, byFmt: zeroFmt }];
    let cumProfit = 0;
    for (let m = 1; m <= MONTHS; m++) {
      let views = 0, downloads = 0, newSubs = 0, churned = 0, total = 0, cost = 0;
      const byFmt = {};
      for (const f of FORMATS) {
        const v = s["v_" + f.key], d = v * s["r_" + f.key] / 100;
        const n = cv * (d * (1 - delay) + prevDl[f.key] * delay);
        prevDl[f.key] = d;
        const c = active[f.key] * ch;
        active[f.key] += n - c;
        views += v; downloads += d; newSubs += n; churned += c; total += active[f.key];
        cost += (v / 1000) * s["c_" + f.key];
        byFmt[f.key] = active[f.key] * s.price;
      }
      const mrr = total * s.price, net = mrr * keep, profit = net - cost;
      cumProfit += profit;
      rows.push({ m, views, downloads, trials: s.trial ? downloads * s.tStart / 100 : 0, newSubs, churned, active: total, mrr, net, cost, profit, cumProfit, byFmt });
    }
    return rows;
  }

