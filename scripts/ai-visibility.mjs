// Weekly AI visibility round: is GimmeTheSauce named or linked when a maker asks an AI assistant?
// The procedure and the decision rules are in docs/ai-visibility.md. The data file keeps numbers,
// product names and cited domains only: no answer text, no chat export, nothing personal.
//
//   node scripts/ai-visibility.mjs add <results.jsonl> [--date YYYY-MM-DD] [--label text] [--replace]
//   node scripts/ai-visibility.mjs report [--md] [--round YYYY-MM-DD]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const DATA_FILE = fileURLToPath(new URL('../docs/ai-visibility.json', import.meta.url));
export const ENGINES = ['chatgpt', 'claude', 'gemini', 'grok', 'perplexity'];
export const OWN_HOST = 'gimmethesauce.com';
const KNOWS = ['yes', 'partly', 'no', 'wrong'];
// An answer built with a connector installed in the account that asks is not what a stranger gets.
// 'sauce' = the account's own GimmeTheSauce connector answered: the mention is recorded but never counted.
// 'other' = another connector of the account took part in the answer.
const CONNECTOR = ['sauce', 'other'];
const HOST = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
// Links that belong to the assistant's own page (its search button, account pages), not to a source.
const INTERFACE = /^(google\.[a-z.]{2,6}|accounts\.google\.com|policies\.google\.com|chatgpt\.com|openai\.com|claude\.ai|anthropic\.com|gemini\.google\.com|grok\.com|x\.ai|perplexity\.ai)$/;

// Where a cited page lives. A hostname cannot tell a vendor's blog from a "best tools" list, so both are "site".
const TYPES = [
  ['own', /^gimmethesauce\.com$/],
  ['reddit', /(^|\.)reddit\.com$/],
  ['youtube', /(^|\.)(youtube\.com|youtu\.be)$/],
  ['x', /(^|\.)(x\.com|twitter\.com)$/],
  ['github', /(^|\.)(github\.com|github\.io)$/],
  ['wikipedia', /(^|\.)wikipedia\.org$/],
  ['store', /^(apps\.apple\.com|play\.google\.com|chromewebstore\.google\.com)$/],
  ['directory', /(^|\.)(producthunt\.com|hunted\.space|g2\.com|capterra\.com|trustradius\.com|alternativeto\.net|saashub\.com|futurepedia\.io|theresanaiforthat\.com|toolify\.ai|aitoolsdirectory\.com|betalist\.com|uneed\.best|peerlist\.io|microlaunch\.net|indiehackers\.com|mcpservers\.org|mcp\.so|glama\.ai|smithery\.ai|pulsemcp\.com|mcpmarket\.com|lobehub\.com|slashdot\.org|sourceforge\.net|toolradar\.com|peerpush\.com|twelve\.tools|getapp\.com|softwareadvice\.com|crunchbase\.com|trustmrr\.com|starterstory\.com)$/],
  ['social', /(^|\.)(linkedin\.com|medium\.com|substack\.com|quora\.com|facebook\.com|instagram\.com|tiktok\.com|threads\.net|threads\.com|news\.ycombinator\.com|dev\.to|hashnode\.dev|beehiiv\.com)$/],
  ['docs', /^(docs|developer|developers|support|help|learn)\./],
];
export function hostType(host) {
  return (TYPES.find(([, rx]) => rx.test(host)) ?? ['site'])[0];
}

/** One recorded answer, reduced to what the repository may keep. Throws on anything malformed. */
export function cleanResult(raw, promptIds) {
  const fail = why => { throw new Error(`${raw?.id ?? '?'} / ${raw?.engine ?? '?'}: ${why}`); };
  if (!raw || typeof raw !== 'object') fail('not an object');
  if (!promptIds.includes(raw.id)) fail('unknown prompt id');
  if (!ENGINES.includes(raw.engine)) fail('unknown engine');
  if (typeof raw.status !== 'string' || !/^[a-z-]{2,20}$/.test(raw.status)) fail('status must be a short word');
  const hosts = {};
  for (const [host, count] of Object.entries(raw.hosts ?? {})) {
    const h = String(host).toLowerCase().replace(/^www\./, '');
    if (!HOST.test(h)) fail(`"${host}" is not a hostname`);
    if (INTERFACE.test(h)) continue;
    hosts[h] = (hosts[h] ?? 0) + (Number.isInteger(count) && count > 0 ? count : 1);
  }
  const recommended = (raw.recommended ?? []).map(name => String(name).replace(/\s+/g, ' ').trim().slice(0, 60)).filter(Boolean).slice(0, 6);
  const knows = raw.knows ?? null;
  if (knows !== null && !KNOWS.includes(knows)) fail('knows must be yes, partly, no, wrong or null');
  const connector = raw.connector ?? null;
  if (connector !== null && !CONNECTOR.includes(connector)) fail('connector must be sauce, other or absent');
  const ok = raw.status === 'ok';
  return {
    id: raw.id, engine: raw.engine, status: raw.status,
    searched: typeof raw.searched === 'boolean' ? raw.searched : null,
    named: ok && raw.named === true, linked: ok && (raw.linked === true || OWN_HOST in hosts),
    knows, hosts: Object.fromEntries(Object.entries(hosts).sort(([a], [b]) => a.localeCompare(b))), recommended,
    ...(ok && connector ? { connector } : {}),
  };
}

/** True when the answer found Sauce by itself, not through the asking account's own GimmeTheSauce connector. */
const web = r => r.connector !== 'sauce';

/** Per assistant: answers obtained, and on how many Sauce was named or linked. Brand prompts are counted apart. */
export function summarize(data, round) {
  const brand = new Set(data.prompts.filter(p => p.brand).map(p => p.id));
  const engines = Object.fromEntries(ENGINES.map(engine => {
    const rows = round.results.filter(r => r.engine === engine && r.status === 'ok');
    const open = rows.filter(r => !brand.has(r.id));
    const own = rows.filter(r => brand.has(r.id));
    return [engine, {
      asked: round.results.filter(r => r.engine === engine).length, answered: rows.length,
      generic: open.length, named: open.filter(r => r.named && web(r)).length, linked: open.filter(r => r.linked && web(r)).length,
      namedIds: open.filter(r => r.named && web(r)).map(r => r.id), searched: open.filter(r => r.searched).length,
      brand: Object.fromEntries(KNOWS.map(k => [k, own.filter(r => r.knows === k && web(r)).length])), brandAsked: own.length,
      connector: rows.filter(r => r.connector).length, ownConnector: rows.filter(r => r.connector === 'sauce').length,
    }];
  }));
  // A host counts once per answer, however many links the answer carried.
  const hosts = new Map();
  for (const r of round.results) {
    if (r.status !== 'ok' || brand.has(r.id) || !web(r)) continue;
    for (const host of Object.keys(r.hosts)) {
      const entry = hosts.get(host) ?? { host, type: hostType(host), answers: 0, engines: new Set(), prompts: new Set() };
      entry.answers += 1; entry.engines.add(r.engine); entry.prompts.add(r.id);
      hosts.set(host, entry);
    }
  }
  const cited = [...hosts.values()].map(h => ({ host: h.host, type: h.type, answers: h.answers, engines: [...h.engines].sort(), prompts: [...h.prompts].sort() }))
    .sort((a, b) => b.answers - a.answers || b.prompts.length - a.prompts.length || a.host.localeCompare(b.host));
  const types = {};
  for (const h of cited) types[h.type] = (types[h.type] ?? 0) + h.answers;
  const names = new Map();
  for (const r of round.results) {
    if (r.status !== 'ok' || brand.has(r.id)) continue;
    for (const name of r.recommended) names.set(name, (names.get(name) ?? 0) + 1);
  }
  const recommended = [...names].map(([name, answers]) => ({ name, answers })).sort((a, b) => b.answers - a.answers || a.name.localeCompare(b.name));
  const perPrompt = data.prompts.map(p => ({ id: p.id, brand: !!p.brand, named: ENGINES.filter(e => round.results.some(r => r.id === p.id && r.engine === e && r.named && web(r))), linked: ENGINES.filter(e => round.results.some(r => r.id === p.id && r.engine === e && r.linked && web(r))) }));
  return { date: round.date, engines, cited, types, recommended, perPrompt };
}

const share = (n, d) => d ? `${n}/${d} (${Math.round(100 * n / d)}%)` : 'n/a';
const load = () => JSON.parse(readFileSync(DATA_FILE, 'utf8'));

function report(data, round, md) {
  const s = summarize(data, round);
  const lines = [];
  const row = cells => md ? `| ${cells.join(' | ')} |` : cells.join('  ·  ');
  lines.push(md ? `### Round ${round.date}${round.label ? ` (${round.label})` : ''}\n` : `Round ${round.date}${round.label ? ` (${round.label})` : ''}`);
  if (md) lines.push(row(['Assistant', 'Answers', 'Named (generic prompts)', 'Linked (generic prompts)', 'Searched the web', 'Brand prompts: knows Sauce']), '|---|---|---|---|---|---|');
  for (const engine of ENGINES) {
    const e = s.engines[engine];
    lines.push(row([engine, `${e.answered}/${e.asked}`, share(e.named, e.generic), share(e.linked, e.generic), `${e.searched}/${e.generic}`,
      `yes ${e.brand.yes}, partly ${e.brand.partly}, no ${e.brand.no}, wrong ${e.brand.wrong} of ${e.brandAsked}`]));
  }
  const all = Object.values(s.engines).reduce((t, e) => ({ named: t.named + e.named, linked: t.linked + e.linked, generic: t.generic + e.generic }), { named: 0, linked: 0, generic: 0 });
  lines.push('', `All assistants, generic prompts: named ${share(all.named, all.generic)}, linked ${share(all.linked, all.generic)}.`);
  const viaConnector = ENGINES.filter(e => s.engines[e].connector).map(e => `${e} ${s.engines[e].connector}${s.engines[e].ownConnector ? ` (${s.engines[e].ownConnector} through the GimmeTheSauce connector: not counted as named or linked)` : ''}`);
  if (viaConnector.length) lines.push('', `Answers built with a connector of the asking account, which a stranger does not have: ${viaConnector.join(', ')}.`);
  const hit = s.perPrompt.filter(p => !p.brand && (p.named.length || p.linked.length));
  lines.push('', 'Prompts where Sauce appears: ' + (hit.length ? hit.map(p => `${p.id} (${[...new Set([...p.named, ...p.linked])].join(', ')})`).join('; ') : 'none') + '.');
  lines.push('', 'Source types, counted once per answer: ' + Object.entries(s.types).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} ${n}`).join(', ') + '.');
  lines.push('', md ? '#### Most cited domains (generic prompts)\n' : 'Most cited domains (generic prompts):');
  if (md) lines.push(row(['Domain', 'Type', 'Answers', 'Assistants', 'Prompts']), '|---|---|---|---|---|');
  for (const h of s.cited.filter(h => h.type !== 'own').slice(0, 30)) lines.push(row([h.host, h.type, String(h.answers), h.engines.join(', '), h.prompts.join(' ')]));
  lines.push('', md ? '#### Most recommended names (generic prompts)\n' : 'Most recommended names (generic prompts):');
  lines.push(s.recommended.slice(0, 25).map(n => `${n.name} (${n.answers})`).join(', ') + '.');
  const previous = data.rounds.filter(r => r.date < round.date).at(-1);
  if (previous) {
    const p = summarize(data, previous);
    lines.push('', `Change since ${previous.date}: ` + ENGINES.map(e => `${e} named ${p.engines[e].named}→${s.engines[e].named}, linked ${p.engines[e].linked}→${s.engines[e].linked}`).join('; ') + '.');
  }
  return lines.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [command, ...rest] = process.argv.slice(2);
  const flag = name => { const i = rest.indexOf('--' + name); return i < 0 ? null : rest[i + 1] ?? ''; };
  const data = load();
  if (command === 'add') {
    const file = rest.find(a => !a.startsWith('--') && a !== flag('date') && a !== flag('label'));
    if (!file) throw new Error('Give the results file: one JSON object per line.');
    const date = flag('date') || new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('--date must be YYYY-MM-DD');
    const ids = data.prompts.map(p => p.id);
    const results = readFileSync(file, 'utf8').split('\n').filter(l => l.trim()).map(l => cleanResult(JSON.parse(l), ids));
    const seen = new Set();
    for (const r of results) { const k = r.id + '/' + r.engine; if (seen.has(k)) throw new Error(`${k} appears twice`); seen.add(k); }
    const missing = ids.flatMap(id => ENGINES.filter(e => !seen.has(id + '/' + e)).map(e => id + '/' + e));
    if (data.rounds.some(r => r.date === date) && !rest.includes('--replace')) throw new Error(`A round dated ${date} exists; pass --replace to overwrite it.`);
    results.sort((a, b) => a.id.localeCompare(b.id) || ENGINES.indexOf(a.engine) - ENGINES.indexOf(b.engine));
    const round = { date, ...(flag('label') ? { label: flag('label') } : {}), ...(missing.length ? { missing } : {}), results };
    data.rounds = [...data.rounds.filter(r => r.date !== date), round].sort((a, b) => a.date.localeCompare(b.date));
    writeFileSync(DATA_FILE, JSON.stringify(data, null, 1) + '\n');
    console.log(`Saved ${results.length} answers for ${date}${missing.length ? `; not recorded: ${missing.join(', ')}` : ''}.\n`);
    console.log(report(data, round, false));
  } else if (command === 'report') {
    const round = flag('round') ? data.rounds.find(r => r.date === flag('round')) : data.rounds.at(-1);
    if (!round) throw new Error('No such round.');
    console.log(report(data, round, rest.includes('--md')));
  } else {
    console.log('Usage: node scripts/ai-visibility.mjs add <results.jsonl> [--date YYYY-MM-DD] [--label text] [--replace] | report [--md] [--round YYYY-MM-DD]');
    process.exitCode = 1;
  }
}
