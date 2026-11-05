import { FORMATS, DEFAULTS, MONTHS, PLAN_INTERVALS, convRate, simulate, normalizeScenario, subscriptionPlans, setPlanShare } from "@/lib/revenue-simulator-model";

export function mountRevenueSimulator(root, onChange) {
  const $ = (id) => root.querySelector(`#${id}`);

  const RES = 1000;

  const STORE_KEY = "sauce.views-to-mrr.v1";

  // Formatting
  const fmtInt = (n) => Math.round(n).toLocaleString("en-US");
  const money = (n) => (Math.round(n) < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
  const money2 = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function compact(n) {
    const a = Math.abs(n);
    for (const [v, s] of [[1e9, "B"], [1e6, "M"], [1e3, "K"]]) {
      if (a >= v * 0.9995) { const x = n / v; return (+x.toFixed(Math.abs(x) < 100 ? 1 : 0)).toString() + s; }
    }
    return Math.round(n).toString();
  }
  const moneyC = (n) => (n < 0 ? "−$" : "$") + compact(Math.abs(n));
  const subsFmt = (n) => (n < 10 ? (Math.round(n * 10) / 10).toString() : fmtInt(n));
  const sig2 = (v) => { if (v <= 0) return 0; const p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
  const fmtField = (d, v) => v.toLocaleString("en-US", { minimumFractionDigits: d.minDec || 0, maximumFractionDigits: d.dec });
  const fmtX = (r) => (r >= 10 ? Math.round(r).toString() : r.toFixed(1)) + "×";
  const parseNum = (str) => Number(String(str).replace(/[,$%\s]/g, ""));
  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // Slider controls
  const DEFS = {
    conv: { label: "Download to paid conversion", suf: "%", w: 4, min: 0.1, max: 20, hmin: 0, hmax: 100, snap: (v) => Math.round(v * 10) / 10, dec: 2,
      hint: () => "Downloads that become paying subscribers." },
    tStart: { label: "Download to trial start", suf: "%", w: 4, min: 1, max: 60, hmin: 0, hmax: 100, snap: (v) => Math.round(v * 2) / 2, dec: 1,
      hint: () => "Downloads that start a free trial." },
    tPaid: { label: "Trial to paid", suf: "%", w: 4, min: 5, max: 90, hmin: 0, hmax: 100, snap: Math.round, dec: 1,
      hint: (v, s) => `So ${(s.tStart * v / 100).toFixed(2)}% of downloads end up paying.` },
    churn: { label: "Monthly churn", suf: "%", w: 4, min: 1, max: 60, hmin: 0.1, hmax: 100, snap: (v) => Math.round(v * 2) / 2, dec: 1,
      hint: (v, s) => `Blended monthly loss across your active subscribers. At a fixed plan mix, estimated lifetime revenue is ${money(s.price / (v / 100))} per subscriber.` }
  };
  const ORDER = ["conv", "tStart", "tPaid", "churn"];
  const VIEW_DEF = { min: 1000, max: 50000000, hmin: 0, hmax: 1e12, dec: 0 };
  const RATE_DEF = { hmin: 0, hmax: 100, dec: 3, minDec: 2 };
  const CPM_DEF = { hmin: 0, hmax: 1e5, dec: 2, minDec: 2 };
  const TGT_DEF = { hmin: 1, hmax: 1e10, dec: 0 };

  let disposeResize = () => {};
  let copyTimer;
  let S = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && typeof saved === "object") S = normalizeScenario(saved);
  } catch { /* storage unavailable */ }
  S = normalizeScenario(S);

  const toPos = (d, v) => Math.round(RES * (Math.min(d.max, Math.max(d.min, v)) - d.min) / (d.max - d.min));
  const fromPos = (d, p) => Math.min(d.max, Math.max(d.min, d.snap(d.min + (p / RES) * (d.max - d.min))));
  // Views slider: position 0 is zero views, the rest is log scale
  function viewToPos(v) {
    if (v <= 0) return 0;
    const c = Math.min(VIEW_DEF.max, Math.max(VIEW_DEF.min, v));
    return 1 + Math.round((RES - 1) * (Math.log(c) - Math.log(VIEW_DEF.min)) / (Math.log(VIEW_DEF.max) - Math.log(VIEW_DEF.min)));
  }
  function posToView(p) {
    if (p <= 0) return 0;
    const t = (p - 1) / (RES - 1);
    return sig2(Math.exp(Math.log(VIEW_DEF.min) + t * (Math.log(VIEW_DEF.max) - Math.log(VIEW_DEF.min))));
  }

  // Wire a free-typed number field to a state key
  function bindField(input, key, def, after) {
    input.addEventListener("input", () => {
      const v = parseNum(input.value);
      if (!isFinite(v) || v < def.hmin || v > def.hmax) return;
      S[key] = v; if (after) after(); render();
    });
    input.addEventListener("change", () => {
      let v = parseNum(input.value); if (!isFinite(v)) v = S[key];
      S[key] = Math.min(def.hmax, Math.max(def.hmin, v));
      input.value = fmtField(def, S[key]); if (after) after(); render();
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
  }

  // Build format rows
  const fmtEls = {};
  for (const f of FORMATS) {
    const row = document.createElement("div");
    row.className = "fmt";
    row.innerHTML =
      `<div class="fmt-top"><span class="sw" style="background:${f.color}"></span>` +
      `<div class="fmt-name"><label for="fv-${f.key}">${f.label}</label><span class="fmt-note">${f.note}</span></div>` +
      `<span class="num" style="--w:10ch"><input id="fv-${f.key}" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="${f.label} views a month"></span></div>` +
      `<input type="range" id="rv-${f.key}" min="0" max="${RES}" step="1" style="--c:${f.color}" aria-label="${f.label} views a month">` +
      `<div class="fmt-fields">` +
      `<span class="fmt-field"><label for="fr-${f.key}">Download rate</label><span class="num" style="--w:4.5ch"><input id="fr-${f.key}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"><span>%</span></span></span>` +
      `<span class="fmt-field"><label for="fc-${f.key}">Cost per 1K views</label><span class="num" style="--w:5ch"><span>$</span><input id="fc-${f.key}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"></span></span>` +
      `</div><div class="fmt-out"><span id="fo-${f.key}"></span><span class="roi" id="fx-${f.key}"></span></div>`;
    $("g-mix").appendChild(row);
    fmtEls[f.key] = { row, views: $(`fv-${f.key}`), range: $(`rv-${f.key}`), rate: $(`fr-${f.key}`), cpm: $(`fc-${f.key}`), out: $(`fo-${f.key}`), roi: $(`fx-${f.key}`) };
  }
  const totalEl = document.createElement("div");
  totalEl.className = "total";
  totalEl.innerHTML = `<span>Total views a month</span><b id="tViews"></b><span>Downloads a month</span><b id="tDl"></b><span>Content cost a month</span><b id="tCost"></b>`;
  $("g-mix").appendChild(totalEl);

  // Build subscription controls
  const sub = $("g-sub");
  const trialToggle = document.createElement("div");
  trialToggle.className = "ctl";
  trialToggle.innerHTML = `<div class="ctl-head"><span class="lab">Free trial</span>
    <div class="seg" role="radiogroup" aria-label="Free trial">
      <label><input type="radio" name="trial" id="trial-0" value="0">No trial</label>
      <label><input type="radio" name="trial" id="trial-1" value="1">Free trial</label>
    </div></div>`;
  sub.appendChild(trialToggle);
  const trialBox = el("div", "trial-box");
  const ctlEls = {};
  for (const id of ORDER) {
    const d = DEFS[id];
    const wrap = document.createElement("div");
    wrap.className = "ctl";
    wrap.innerHTML =
      `<div class="ctl-head"><label for="f-${id}">${d.label}</label>` +
      `<span class="num" style="--w:${d.w}ch">${d.pre ? `<span>${d.pre}</span>` : ""}<input id="f-${id}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false">${d.suf ? `<span>${d.suf}</span>` : ""}</span></div>` +
      `<input type="range" id="r-${id}" min="0" max="${RES}" step="1" aria-label="${d.label}">` +
      `<p class="hint" id="h-${id}"></p>`;
    if (id === "tStart" || id === "tPaid") trialBox.appendChild(wrap);
    else sub.appendChild(wrap);
    if (id === "conv") sub.appendChild(trialBox);
    ctlEls[id] = { wrap, field: $(`f-${id}`), range: $(`r-${id}`), hint: $(`h-${id}`) };
  }
  const tLenEl = document.createElement("div");
  tLenEl.className = "ctl";
  tLenEl.innerHTML = `<div class="ctl-head"><span class="lab">Trial length</span>
    <div class="seg" role="radiogroup" aria-label="Trial length">
      ${[3, 7, 14, 30].map((d) => `<label><input type="radio" name="tlen" id="tlen-${d}" value="${d}">${d} days</label>`).join("")}
    </div></div><p class="hint">A trial that ends after the month closes pays in the next month.</p>`;
  trialBox.appendChild(tLenEl);
  const feeEl = document.createElement("div");
  feeEl.className = "ctl";
  feeEl.innerHTML = `<div class="ctl-head"><span class="lab">Store fee</span>
    <div class="seg" role="radiogroup" aria-label="Store fee">
      <label><input type="radio" name="fee" id="fee-15" value="15">15%</label>
      <label><input type="radio" name="fee" id="fee-30" value="30">30%</label>
      <label><input type="radio" name="fee" id="fee-0" value="0">0%</label>
    </div></div>
    <p class="hint">Choose the effective fee for your scenario. Eligibility, subscription tenure and region can change it. 0% excludes payment processing; it does not mean checkout is free.</p>`;
  sub.appendChild(feeEl);

  const planBox = el('section', 'plan-mix');
  planBox.setAttribute('aria-label', 'Subscription offers');
  sub.insertBefore(planBox, ctlEls.churn.wrap);
  const planTitle = el('h3', null, 'Your subscription offers');
  const planIntro = el('p', 'hint', 'Add weekly, monthly or annual offers, including different tiers. Enter the full price and your expected share of active paying subscribers.');
  const planRows = el('div', 'plan-rows');
  const planSummary = el('p', 'plan-summary');
  planSummary.setAttribute('role', 'status');
  const addPlan = el('button', 'btn-ghost', '+ Add another offer');
  addPlan.type = 'button';
  planBox.append(planTitle, planIntro, planRows, addPlan, planSummary,
    el('p', 'hint', 'Shares always total 100%; editing one redistributes the others. Annual ÷ 12; weekly × 52 ÷ 12. This estimates MRR with a fixed active plan mix and blended monthly churn, not renewal dates or upfront cash. Lifetime purchases are excluded from MRR.'));
  let planFields = [];
  function buildPlans() {
    planRows.textContent = '';
    planFields = subscriptionPlans(S).map((plan, i) => {
      const row = el('fieldset', 'plan-offer');
      row.append(el('legend', null, `Offer ${i+1}`));
      const fields = {};
      for (const [key, label] of [['interval','Billing'], ['price','Full price ($)'], ['share','Active subscribers (%)']]) {
        const wrap = el('label', 'plan-field', label);
        const input = document.createElement(key === 'interval' ? 'select' : 'input');
        input.setAttribute('aria-label', `Offer ${i+1} ${label}`);
        if (key === 'interval') {
          PLAN_INTERVALS.forEach(period => { const option = el('option', null, period.label); option.value = period.value; input.append(option); });
        } else {
          input.type = 'number'; input.inputMode = 'decimal'; input.min = 0;
          input.max = key === 'share' ? 100 : 100000; input.step = key === 'share' ? 'any' : 0.01;
        }
        input.value = plan[key];
        input.addEventListener(key === 'interval' ? 'change' : 'input', () => {
          if (input.value === '' || !input.validity.valid) return;
          const v = Number(input.value);
          S = key === 'share' ? setPlanShare(S, i, v) : { ...S, ['p'+i+'_'+key]: v };
          render();
        });
        input.addEventListener('change', () => { syncPlans(); });
        input.addEventListener('blur', () => { input.value = key === 'share' ? +S['p'+i+'_'+key].toFixed(2) : S['p'+i+'_'+key]; });
        fields[key] = input; wrap.append(input); row.append(wrap);
      }
      if (S.planCount > 1) {
        const remove = el('button', 'btn-ghost', 'Remove'); remove.type = 'button';
        remove.setAttribute('aria-label', `Remove offer ${i+1}`);
        remove.addEventListener('click', () => {
          const remaining = subscriptionPlans(S).filter((_, n) => n !== i);
          S.planCount = remaining.length;
          remaining.forEach((p, n) => { for (const key of ['price','interval','share']) S['p'+n+'_'+key] = p[key]; });
          S = normalizeScenario(S); buildPlans(); render();
        });
        row.append(remove);
      }
      planRows.append(row); return fields;
    });
    syncPlans();
  }
  function syncPlans() {
    subscriptionPlans(S).forEach((p, i) => { for (const key of ['price','interval','share']) {
      const field = planFields[i]?.[key];
      if (field && document.activeElement !== field) field.value = key === 'share' ? +p[key].toFixed(2) : p[key];
    } });
    addPlan.disabled = S.planCount >= 4;
    planSummary.textContent = `${money2(S.price)} blended monthly revenue per subscriber · ${S.planCount} ${S.planCount === 1 ? 'offer' : 'offers'}`;
  }
  addPlan.addEventListener('click', () => {
    if (S.planCount >= 4) return;
    const i = S.planCount++;
    S['p'+i+'_price'] = 59.99; S['p'+i+'_interval'] = 2; S['p'+i+'_share'] = 0;
    S = normalizeScenario(setPlanShare(S, i, 50)); buildPlans(); render();
    planFields[i].price.focus();
  });
  buildPlans();

  // Sync inputs from state
  function syncFormat(f) {
    const e = fmtEls[f.key];
    const pos = viewToPos(S["v_" + f.key]);
    e.range.value = pos;
    e.range.style.setProperty("--p", (pos / RES * 100) + "%");
    if (document.activeElement !== e.views) e.views.value = fmtField(VIEW_DEF, S["v_" + f.key]);
    if (document.activeElement !== e.rate) e.rate.value = fmtField(RATE_DEF, S["r_" + f.key]);
    if (document.activeElement !== e.cpm) e.cpm.value = fmtField(CPM_DEF, S["c_" + f.key]);
  }
  function syncControl(id) {
    const d = DEFS[id], e = ctlEls[id];
    const pos = toPos(d, S[id]);
    e.range.value = pos;
    e.range.style.setProperty("--p", (pos / RES * 100) + "%");
    if (document.activeElement !== e.field) e.field.value = fmtField(d, S[id]);
  }
  function syncAll() {
    S = normalizeScenario(S);
    buildPlans();
    FORMATS.forEach(syncFormat);
    ORDER.forEach(syncControl);
    for (const [name, val] of [["fee", S.fee], ["trial", S.trial ? 1 : 0], ["tlen", S.tLen]]) { const r = $(`${name}-${val}`); if (r) r.checked = true; }
    if (document.activeElement !== $("tgt")) $("tgt").value = fmtField(TGT_DEF, S.target);
  }

  // Wire format rows
  for (const f of FORMATS) {
    const e = fmtEls[f.key], vk = "v_" + f.key;
    e.range.addEventListener("input", () => {
      S[vk] = posToView(+e.range.value);
      e.range.style.setProperty("--p", (e.range.value / RES * 100) + "%");
      e.views.value = fmtField(VIEW_DEF, S[vk]);
      render();
    });
    bindField(e.views, vk, VIEW_DEF, () => syncFormat(f));
    bindField(e.rate, "r_" + f.key, RATE_DEF);
    bindField(e.cpm, "c_" + f.key, CPM_DEF);
  }
  for (const id of ORDER) {
    const d = DEFS[id], e = ctlEls[id];
    e.range.addEventListener("input", () => {
      S[id] = fromPos(d, +e.range.value);
      e.range.style.setProperty("--p", (e.range.value / RES * 100) + "%");
      e.field.value = fmtField(d, S[id]);
      render();
    });
    bindField(e.field, id, d, () => syncControl(id));
  }
  bindField($("tgt"), "target", TGT_DEF);
  root.querySelectorAll('input[name="fee"]').forEach((r) => r.addEventListener("change", () => { S.fee = +r.value; render(); }));
  root.querySelectorAll('input[name="trial"]').forEach((r) => r.addEventListener("change", () => { S.trial = +r.value; render(); }));
  root.querySelectorAll('input[name="tlen"]').forEach((r) => r.addEventListener("change", () => { S.tLen = +r.value; render(); }));
  $("reset").addEventListener("click", () => { S = { ...DEFAULTS }; syncAll(); render(); });

  // Model. Month 0 is the start (nothing posted yet); month 1 is the first 30 days of posting.
  // Each format's subscribers are tracked separately, then summed.
  const MILESTONES = [500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6, 2.5e6, 5e6, 1e7];
  const ICONS = {
    good: '<svg viewBox="0 0 14 14"><path d="M3 7.4l2.6 2.6L11 4.4"/></svg>',
    warn: '<svg viewBox="0 0 14 14"><path d="M7 3.2v4.6M7 10.6v.1"/></svg>',
    bad: '<svg viewBox="0 0 14 14"><path d="M4 4l6 6M10 4l-6 6"/></svg>'
  };
  let last = null;

  function render() {
    S = normalizeScenario(S);
    const s = S;
    syncPlans();
    onChange?.({ ...s });
    const rows = simulate(s);
    const cv = convRate(s), ch = s.churn / 100, keep = 1 - s.fee / 100;
    const ltvNet = (s.price * keep) / ch;
    let totalViews = 0, totalDl = 0;
    for (const f of FORMATS) { totalViews += s["v_" + f.key]; totalDl += s["v_" + f.key] * s["r_" + f.key] / 100; }
    const steadyNew = totalDl * cv;
    const plateau = (steadyNew / ch) * s.price;
    const blended = totalViews > 0 ? totalDl / totalViews : 0;
    const worth1k = blended * 1000 * cv * ltvNet;
    const cost = rows[1].cost;
    const viewsPer1kMrr = blended > 0 && cv > 0 ? (1000 * ch / s.price) / (cv * blended) : Infinity;
    const months95 = Math.max(1, Math.ceil(Math.log(0.05) / Math.log(1 - ch)));

    // Trial visibility
    ctlEls.conv.wrap.hidden = !!s.trial;
    trialBox.hidden = !s.trial;

    // Format rows
    for (const f of FORMATS) {
      const v = s["v_" + f.key], rate = s["r_" + f.key] / 100, cpm = s["c_" + f.key];
      const worth = rate * 1000 * cv * ltvNet;
      const e = fmtEls[f.key];
      e.row.classList.toggle("off", v <= 0);
      e.out.textContent = `${fmtInt(v * rate)} downloads · worth ${money2(worth)} per 1K views`;
      if (cpm <= 0) { e.roi.className = "roi free"; e.roi.textContent = "No cost"; }
      else {
        const r = worth / cpm;
        e.roi.className = r >= 1 ? "roi" : "roi bad";
        e.roi.textContent = r >= 1 ? `Returns ${fmtX(r)} its cost` : `Loses money (${fmtX(r)})`;
      }
    }
    $("tViews").textContent = fmtInt(totalViews);
    $("tDl").textContent = fmtInt(totalDl);
    $("tCost").textContent = money(cost);
    for (const id of ORDER) ctlEls[id].hint.textContent = DEFS[id].hint(s[id], s);

    // Answer
    const active = FORMATS.filter((f) => s["v_" + f.key] > 0);
    $("aViews").textContent = `${compact(totalViews)} views`;
    $("aMrr").textContent = money(rows[1].mrr);
    $("aNote").textContent = `Your first 30 days of posting: ${fmtInt(rows[1].active)} paying subscribers, ${money(rows[1].net)} after the store fee.`;
    const sn = $("snaps"); sn.textContent = "";
    for (const mo of [3, 6, 12]) {
      const r = rows[mo];
      const d = el("div", "snap");
      d.append(el("span", "k", `Month ${mo}`), el("span", "v", money(r.mrr)), el("span", "x", `${fmtInt(r.active)} paying subs · ${money(r.net)} net`));
      sn.appendChild(d);
    }
    $("aPlateau").textContent = ch > 0
      ? `After that, revenue levels off at about ${money(plateau)} a month (95% of the way by month ${months95}), because new subscribers only replace the ones who cancel.`
      : "With zero churn, revenue keeps growing every month.";

    // Milestones
    const reached = [];
    let next = null;
    for (const lvl of MILESTONES) {
      const m = rows.findIndex((r) => r.mrr >= lvl);
      if (m >= 0) reached.push({ lvl, m });
      else { next = lvl; break; }
    }
    const mi = $("miles"); mi.textContent = "";
    mi.appendChild(el("span", "eyebrow", "Time to MRR"));
    for (const r of reached.slice(-4)) {
      const d = el("span", "mile done");
      d.innerHTML = '<svg class="chk" viewBox="0 0 12 12"><path d="M2.5 6.3l2.3 2.3L9.5 3.6"/></svg>';
      d.append(el("b", null, moneyC(r.lvl)), document.createTextNode(`by month ${r.m}`));
      mi.appendChild(d);
    }
    if (next != null) {
      const d = el("span", "mile");
      d.append(el("b", null, moneyC(next)), document.createTextNode(plateau >= next ? "after month 21" : "not at this pace"));
      mi.appendChild(d);
    }

    // Views needed for the target by month 12, keeping the same mix
    const tr = $("tRest"); tr.textContent = "";
    const hitTarget = rows.findIndex((r) => r.mrr >= s.target);
    if (totalViews <= 0) tr.append(document.createTextNode(": add views to at least one format to see this."));
    else if (rows[12].mrr <= 0) tr.append(document.createTextNode(": with these rates your views bring in no revenue."));
    else if (hitTarget >= 1 && hitTarget <= 12) {
      tr.append(document.createTextNode(", your current views already get there in "), el("b", null, `month ${hitTarget}`), document.createTextNode("."));
    } else {
      const k = s.target / rows[12].mrr;
      tr.append(document.createTextNode(", you'd need about "), el("b", null, `${compact(totalViews * k)} views a month`),
        document.createTextNode(` with this mix (${fmtX(k)} what you have now)`));
      if (cost > 0) tr.append(document.createTextNode(", costing about "), el("b", null, `${money(cost * k)} a month`), document.createTextNode("."));
      else tr.append(document.createTextNode("."));
    }

    // Payback
    const pb = rows.findIndex((r) => r.m >= 1 && r.cumProfit >= 0);
    const posMonth = rows.findIndex((r) => r.m >= 1 && r.profit >= 0);
    const maxNet = plateau * keep;
    let state, pill, text;
    if (cost <= 0) {
      state = "good"; pill = "No content cost";
      text = "With no content cost, proceeds after the store fee are available for other costs.";
    } else if (pb >= 1) {
      state = "good"; pill = `Earns back its cost by month ${pb}`;
      text = posMonth === 1
        ? `Revenue after the store fee beats the ${money(cost)} monthly content cost from month 1.`
        : `Monthly revenue after the store fee overtakes the ${money(cost)} monthly content cost in month ${posMonth}. By month ${pb} it has also covered everything spent before that.`;
    } else if (maxNet > cost) {
      state = "warn"; pill = "Earns back its cost after month 21";
      text = (posMonth >= 1 ? `Monthly revenue after the store fee overtakes the ${money(cost)} monthly content cost in month ${posMonth}, ` : `Monthly revenue only overtakes the ${money(cost)} monthly content cost after month 21, `) +
        `but by month 21 you're still ${money(-rows[MONTHS].cumProfit)} short of what you spent.`;
    } else {
      state = "bad"; pill = "Never pays back at these rates";
      text = `At most these views bring in ${money(maxNet)} a month after the store fee, less than the ${money(cost)} they cost. Get your cost per 1K views below ${money2(worth1k)} across the mix, or raise conversion or price.`;
    }
    $("pay").dataset.state = state;
    $("payIcon").innerHTML = ICONS[state];
    $("payPill").textContent = pill;
    $("payText").textContent = text;
    const stats = [
      { k: "Content cost a month", v: money(cost), x: `${totalViews > 0 ? money2(cost / totalViews * 1000) : "$0.00"} per 1K views, across your mix` },
      { k: "Contribution in month 12", v: money(rows[12].profit), x: "Net revenue minus content cost that month" },
      { k: "Total contribution by month 12", v: money(rows[12].cumProfit), x: "After store fees and content cost; excludes other expenses" },
      { k: "Break-even cost per 1K views", v: money2(worth1k), x: "Maximum before other operating costs, at these assumptions" }
    ];
    const ps = $("payStats"); ps.textContent = "";
    for (const t of stats) { const d = el("div", "pay-stat"); d.append(el("span", "k", t.k), el("span", "v", t.v), el("span", "x", t.x)); ps.appendChild(d); }

    // KPIs
    const kpis = [
      { label: "Downloads a month", value: fmtInt(totalDl), sub: `${(blended * 100).toFixed(2)}% of views, across your mix` },
      { label: "New paying subs a month", value: subsFmt(steadyNew),
        sub: s.trial ? `${fmtField(DEFS.tStart, s.tStart)}% start a trial, ${fmtField(DEFS.tPaid, s.tPaid)}% of those pay` : `${fmtField(DEFS.conv, s.conv)}% of downloads` },
      { label: "Lifetime value per subscriber", value: money(ltvNet), sub: `After the store fee. ${money(s.price / ch)} before it.` },
      { label: "Views a month per $1K MRR", value: isFinite(viewsPer1kMrr) ? compact(viewsPer1kMrr) : "–", sub: "What it takes to hold each $1K of MRR long term" }
    ];
    const kEl = $("kpis"); kEl.textContent = "";
    for (const k of kpis) { const d = el("div", "kpi card"); d.append(el("span", "label", k.label), el("span", "value", k.value), el("span", "sub", k.sub)); kEl.appendChild(d); }

    // Legend
    const lg = $("legend"); lg.textContent = "";
    for (const f of active) { const sp = el("span"); const i = el("i"); i.style.background = f.color; sp.append(i, document.createTextNode(f.label)); lg.appendChild(sp); }
    if (plateau > 0) {
      const sp = el("span");
      sp.innerHTML = '<svg viewBox="0 0 18 8"><line x1="0" y1="4" x2="18" y2="4" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="4 3"/></svg>';
      sp.appendChild(document.createTextNode("Where MRR levels off"));
      lg.appendChild(sp);
    }

    $("mb1").textContent = money(rows[1].mrr);
    $("mb2").textContent = money(rows[12].mrr);

    last = { s, rows, plateau, active, reached, pb };
    drawChart();
    drawJ();
    renderTable();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch { /* ignore */ }
  }

  // Shared chart helpers
  const NS = "http://www.w3.org/2000/svg";
  function niceStep(raw) {
    if (!(raw > 0)) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function mountSvg(box, tipEl, W, H, label, inner) {
    let svg = box.querySelector("svg.plot");
    if (!svg) {
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "plot");
      svg.setAttribute("role", "img");
      box.insertBefore(svg, tipEl);
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("aria-label", label);
    svg.innerHTML = inner;
    return svg;
  }
  function placeTip(box, tipEl, cx, W, top) {
    tipEl.hidden = false;
    const scale = box.clientWidth / W;
    const tw = tipEl.offsetWidth;
    let left = cx * scale + 14;
    if (left + tw > box.clientWidth) left = cx * scale - 14 - tw;
    tipEl.style.left = Math.max(0, left) + "px";
    tipEl.style.top = top * scale + "px";
  }
  function bindHover(box, svg, geo, pickMonth, show) {
    const hit = svg.querySelector(".hitarea");
    const handler = (evt) => {
      const r = svg.getBoundingClientRect();
      box._hover = pickMonth((evt.clientX - r.left) * (geo.W / r.width));
      show();
    };
    hit.addEventListener("pointermove", handler);
    hit.addEventListener("pointerdown", handler);
    hit.addEventListener("pointerleave", () => { box._hover = null; show(); });
  }
  function bindKeys(box, minM, show) {
    box.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      if (box._hover == null) box._hover = 12;
      else if (e.key === "ArrowLeft") box._hover = Math.max(minM, box._hover - 1);
      else if (e.key === "ArrowRight") box._hover = Math.min(MONTHS, box._hover + 1);
      if (e.key === "Home") box._hover = minM;
      if (e.key === "End") box._hover = MONTHS;
      show();
    });
    box.addEventListener("blur", () => { box._hover = null; show(); });
  }

  // MRR chart, stacked by format
  const box = $("chartBox"), tip = $("tip");
  box._hover = null;
  function drawChart() {
    if (!last) return;
    const { rows, plateau, active } = last;
    const W = Math.max(280, box.clientWidth);
    const narrow = W < 560;
    const H = narrow ? 250 : 310;
    const m = { l: 52, r: narrow ? 14 : 70, t: 20, b: 32 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const maxMrr = Math.max(...rows.map((r) => r.mrr));
    const showPlateau = plateau > 0 && plateau <= maxMrr * 1.4;
    const maxV = Math.max(maxMrr, showPlateau ? plateau : 0, 1) * 1.06;
    const step = niceStep(maxV / 4);
    const top = Math.ceil(maxV / step) * step;
    const x = (mo) => m.l + (mo / MONTHS) * iw;
    const y = (val) => m.t + ih - (val / top) * ih;

    let g = "";
    for (let t = 0; t <= top + step / 2; t += step) {
      const yy = y(t).toFixed(1);
      g += `<line x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"/>`;
      g += `<text x="${m.l - 8}" y="${(+yy + 4).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-family="var(--font-mono)" font-size="11">${moneyC(t)}</text>`;
    }
    for (let mo = 0; mo <= MONTHS; mo += 3) {
      g += `<text x="${x(mo).toFixed(1)}" y="${H - m.b + 18}" text-anchor="middle" fill="var(--muted)" font-family="var(--font-mono)" font-size="11">${mo}</text>`;
    }
    g += `<text x="${W - m.r}" y="${H - 1}" text-anchor="end" fill="var(--muted)" font-size="11">month</text>`;

    const base = rows.map(() => 0);
    const tops = [];
    for (const f of active) {
      const upper = rows.map((r, i) => base[i] + r.byFmt[f.key]);
      let d = upper.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
      for (let i = MONTHS; i >= 0; i--) d += `L${x(i).toFixed(1)},${y(base[i]).toFixed(1)}`;
      g += `<path d="${d}Z" fill="${f.color}" fill-opacity="0.85"/>`;
      tops.push(upper.slice());
      for (let i = 0; i <= MONTHS; i++) base[i] = upper[i];
    }
    for (let k = 0; k < tops.length - 1; k++) {
      g += `<path d="${tops[k].map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("")}" fill="none" stroke="var(--surface)" stroke-width="2" stroke-linejoin="round"/>`;
    }
    if (showPlateau) {
      const yp = y(plateau);
      g += `<line x1="${m.l}" x2="${W - m.r}" y1="${yp.toFixed(1)}" y2="${yp.toFixed(1)}" stroke="var(--ink-2)" stroke-width="1.25" stroke-dasharray="4 3"/>`;
      g += `<text x="${m.l + 6}" y="${(yp - 7).toFixed(1)}" fill="var(--ink-2)" font-size="11.5" font-weight="600">Levels off at ${moneyC(plateau)}</text>`;
    }
    if (!narrow && maxMrr > 0) {
      g += `<text x="${x(MONTHS) + 8}" y="${(y(rows[MONTHS].mrr) + 4).toFixed(1)}" fill="var(--ink)" font-size="12" font-weight="700">${moneyC(rows[MONTHS].mrr)}</text>`;
    }
    g += `<g class="xh" visibility="hidden"><line class="xhl" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-width="1"/>` +
      `<circle class="xhd" r="4.5" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"/></g>`;
    g += `<rect class="hitarea" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent"/>`;

    const svg = mountSvg(box, tip, W, H, `MRR by month, stacked by content format. ${money(rows[MONTHS].mrr)} in month 21.`, g);
    const geo = { x, y, m, W, H };
    box._geo = geo;
    bindHover(box, svg, geo, (px) => Math.max(0, Math.min(MONTHS, Math.round(((px - m.l) / iw) * MONTHS))), showCross);
    showCross();
  }
  function showCross() {
    const svg = box.querySelector("svg.plot");
    if (!svg || !last || !box._geo) return;
    const geo = box._geo, xh = svg.querySelector(".xh"), mo = box._hover;
    if (mo == null) { xh.setAttribute("visibility", "hidden"); tip.hidden = true; return; }
    const { rows, active } = last;
    const r = rows[mo], cx = geo.x(mo);
    const line = svg.querySelector(".xhl"); line.setAttribute("x1", cx); line.setAttribute("x2", cx);
    const dot = svg.querySelector(".xhd"); dot.setAttribute("cx", cx); dot.setAttribute("cy", geo.y(r.mrr));
    xh.setAttribute("visibility", "visible");
    tip.textContent = "";
    tip.appendChild(el("div", "t", mo === 0 ? "Month 0 · before posting" : mo === 1 ? "Month 1 · first 30 days" : `Month ${mo}`));
    for (const f of [...active].reverse()) {
      const row = el("div", "row"); const i = el("i"); i.style.background = f.color;
      row.append(i, el("strong", null, money(r.byFmt[f.key])), el("em", null, f.label));
      tip.appendChild(row);
    }
    const tot = el("div", "row total-row");
    tot.append(el("i"), el("strong", null, money(r.mrr)), el("em", null, `Total · ${fmtInt(r.active)} subs`));
    tip.appendChild(tot);
    placeTip(box, tip, cx, geo.W, geo.m.t + 4);
  }
  bindKeys(box, 0, showCross);

  // Cumulative contribution chart (months 1–21)
  const jBox = $("jBox"), jTip = $("jTip");
  jBox._hover = null;
  function drawJ() {
    if (!last) return;
    const { rows } = last;
    const W = Math.max(280, jBox.clientWidth);
    const H = W < 560 ? 160 : 180;
    const m = { l: 56, r: 8, t: 10, b: 26 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const vals = rows.slice(1).map((r) => r.cumProfit);
    let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
    if (lo === 0 && hi === 0) hi = 1;
    const step = niceStep((hi - lo) / 3);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    const y = (v) => m.t + ((hi - v) / (hi - lo)) * ih;
    const band = iw / MONTHS;
    const bw = Math.min(24, band * 0.68);
    const cxm = (mo) => m.l + band * (mo - 0.5);

    let g = `<rect class="jhl" x="0" y="${m.t}" width="${band.toFixed(1)}" height="${ih}" fill="var(--surface-2)" visibility="hidden"/>`;
    for (let t = lo; t <= hi + step / 2; t += step) {
      const yy = y(t).toFixed(1);
      if (Math.abs(t) > step / 1000) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-width="1"/>`;
      g += `<text x="${m.l - 8}" y="${(+yy + 4).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-family="var(--font-mono)" font-size="11">${moneyC(Math.abs(t) < step / 1000 ? 0 : t)}</text>`;
    }
    const y0 = y(0);
    for (let mo = 1; mo <= MONTHS; mo++) {
      const v = vals[mo - 1];
      const x0 = cxm(mo) - bw / 2, y1 = y(v);
      const h = Math.abs(y1 - y0);
      if (h < 0.5) continue;
      const r = Math.min(4, h / 2, bw / 2);
      const up = v >= 0;
      const d = up
        ? `M${x0},${y0}V${y1 + r}Q${x0},${y1} ${x0 + r},${y1}H${x0 + bw - r}Q${x0 + bw},${y1} ${x0 + bw},${y1 + r}V${y0}Z`
        : `M${x0},${y0}V${y1 - r}Q${x0},${y1} ${x0 + r},${y1}H${x0 + bw - r}Q${x0 + bw},${y1} ${x0 + bw},${y1 - r}V${y0}Z`;
      g += `<path d="${d}" fill="${up ? "var(--good)" : "var(--bad)"}"/>`;
    }
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y0.toFixed(1)}" y2="${y0.toFixed(1)}" stroke="var(--ink-2)" stroke-width="1"/>`;
    for (const mo of [1, 3, 6, 9, 12, 15, 18, 21]) {
      g += `<text x="${cxm(mo).toFixed(1)}" y="${H - m.b + 17}" text-anchor="middle" fill="var(--muted)" font-family="var(--font-mono)" font-size="11">${mo}</text>`;
    }
    g += `<rect class="hitarea" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent"/>`;

    const svg = mountSvg(jBox, jTip, W, H, `Cumulative contribution by month. ${money(rows[MONTHS].cumProfit)} by month 21.`, g);
    const geo = { x: cxm, m, W, H, band };
    jBox._geo = geo;
    bindHover(jBox, svg, geo, (px) => Math.max(1, Math.min(MONTHS, Math.ceil((px - m.l) / band))), showJ);
    showJ();
  }
  function showJ() {
    const svg = jBox.querySelector("svg.plot");
    if (!svg || !last || !jBox._geo) return;
    const geo = jBox._geo, hl = svg.querySelector(".jhl"), mo = jBox._hover;
    if (mo == null) { hl.setAttribute("visibility", "hidden"); jTip.hidden = true; return; }
    const r = last.rows[mo];
    hl.setAttribute("x", (geo.x(mo) - geo.band / 2).toFixed(1));
    hl.setAttribute("visibility", "visible");
    jTip.textContent = "";
    jTip.appendChild(el("div", "t", `Month ${mo}`));
    const rowA = el("div", "row"); const i = el("i"); i.style.background = r.cumProfit >= 0 ? "var(--good)" : "var(--bad)";
    rowA.append(i, el("strong", null, money(r.cumProfit)), el("em", null, "total contribution so far"));
    const rowB = el("div", "row total-row");
    rowB.append(el("i"), el("strong", null, money(r.profit)), el("em", null, `this month (${money(r.net)} − ${money(r.cost)})`));
    jTip.append(rowA, rowB);
    placeTip(jBox, jTip, geo.x(mo), geo.W, geo.m.t);
  }
  bindKeys(jBox, 1, showJ);

  if ("ResizeObserver" in window) {
    const widths = new WeakMap();
    const ro = new ResizeObserver((entries) => {
      for (const en of entries) {
        const t = en.target;
        if (widths.get(t) === t.clientWidth) continue;
        widths.set(t, t.clientWidth);
        if (t === box) drawChart(); else drawJ();
      }
    });
    ro.observe(box); ro.observe(jBox);
    disposeResize = () => ro.disconnect();
  } else {
    const resize = () => { drawChart(); drawJ(); };
    window.addEventListener("resize", resize);
    disposeResize = () => window.removeEventListener("resize", resize);
  }

  // Table
  function columns() {
    const r2 = (n) => Math.round(n * 100) / 100;
    const cols = [
      { h: "Views", v: (r) => fmtInt(r.views), c: "dim", raw: (r) => Math.round(r.views) },
      { h: "Downloads", v: (r) => fmtInt(r.downloads), raw: (r) => r2(r.downloads) }
    ];
    if (S.trial) cols.push({ h: "Trials started", v: (r) => fmtInt(r.trials), c: "dim", raw: (r) => r2(r.trials) });
    cols.push(
      { h: "New paying subs", v: (r) => subsFmt(r.newSubs), raw: (r) => r2(r.newSubs) },
      { h: "Churned", v: (r) => subsFmt(r.churned), c: "dim", raw: (r) => r2(r.churned) },
      { h: "Paying subs", v: (r) => fmtInt(r.active), raw: (r) => r2(r.active) },
      { h: "MRR (monthly equivalent)", v: (r) => money(r.mrr), c: "money", raw: (r) => r2(r.mrr) },
      { h: "Net proceeds", v: (r) => money(r.net), c: "dim", raw: (r) => r2(r.net) },
      { h: "Content cost", v: (r) => money(r.cost), c: "dim", raw: (r) => r2(r.cost) },
      { h: "Contribution", v: (r) => money(r.profit), c: (r) => (r.profit < -0.5 ? "neg" : ""), raw: (r) => r2(r.profit) },
      { h: "Total contribution so far", v: (r) => money(r.cumProfit), c: (r) => (r.cumProfit < -0.5 ? "money neg" : "money"), raw: (r) => r2(r.cumProfit) }
    );
    return cols;
  }
  function renderTable() {
    if (!last) return;
    const { rows, reached, pb } = last;
    const cols = columns();
    const head = $("thead"); head.textContent = "";
    const hr = el("tr");
    for (const h of ["Month", ...cols.map((c) => c.h)]) { const th = el("th", null, h); th.scope = "col"; hr.appendChild(th); }
    head.appendChild(hr);
    const tags = {};
    for (const r of reached) (tags[r.m] = tags[r.m] || []).push(moneyC(r.lvl));
    if (pb >= 1 && last.s && rows[1].cost > 0) (tags[pb] = tags[pb] || []).push("paid back");
    const tb = $("tbody"); tb.textContent = "";
    for (const r of rows) {
      const tr = el("tr");
      if (tags[r.m]) tr.className = "hit";
      const first = el("td", null, String(r.m));
      if (r.m === 0) first.appendChild(el("span", "tag start", "start"));
      if (tags[r.m]) first.appendChild(el("span", "tag", tags[r.m].join(" · ")));
      tr.appendChild(first);
      for (const c of cols) tr.appendChild(el("td", (typeof c.c === "function" ? c.c(r) : c.c) || null, c.v(r)));
      tb.appendChild(tr);
    }
  }

  $("copy").addEventListener("click", () => {
    if (!last) return;
    const cols = columns();
    const lines = [["Month", ...cols.map((c) => c.h)].join("\t")].concat(last.rows.map((r) => [r.m, ...cols.map((c) => c.raw(r))].join("\t")));
    const msg = $("copyMsg");
    const fallback = () => {
      const sel = window.getSelection(); const range = document.createRange();
      range.selectNodeContents($("table")); sel.removeAllRanges(); sel.addRange(range);
      msg.textContent = "Table selected. Press Cmd+C or Ctrl+C to copy.";
    };
    try {
      navigator.clipboard.writeText(lines.join("\n")).then(() => { msg.textContent = "Copied. Paste into any spreadsheet."; }, fallback);
    } catch { fallback(); }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { msg.textContent = ""; }, 4000);
  });

  syncAll();
  render();
  return { destroy: () => { disposeResize(); clearTimeout(copyTimer); }, loadScenario: (values) => { S = normalizeScenario(values); syncAll(); render(); } };
}
