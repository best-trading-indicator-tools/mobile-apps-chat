// Finds what people search before anything is written (docs/seo-keyword-research.md).
//   npm run blog:research                                   candidates waiting for a measurement, strongest first
//   npm run blog:research -- suggest "seed" "seed"          Google autocomplete for each seed (shown, not saved)
//   npm run blog:research -- reddit [subreddit…] [--days=30]   the month's most discussed posts, from a free public archive (shown, not saved)
//   npm run blog:research -- hn "seed" "seed"               Ask HN questions about each seed, by points (shown, not saved)
//   npm run blog:research -- add <source> [--google=1K-10K] [--signal="361 followers"] "phrase" "phrase"
//   npm run blog:research -- measure <kind> "phrase" <volume|-> <difficulty|-> [--note="..."] [--skip] [--target=/ideas]
//   npm run blog:research -- drop "phrase" "phrase"         off topic, stop proposing it
//   npm run blog:research -- live </path> "phrase" "phrase"   the page that answers these measured keywords is published
import { readFile, writeFile } from 'node:fs/promises';
import { GOOGLE_FLOOR, SOURCES, clearsBar, parisDay, searches } from './keyword-demand.mjs';

const demandFile = new URL('../content/seo-keywords.json', import.meta.url);
const candidateFile = new URL('../docs/seo-keyword-candidates.json', import.meta.url);
const KINDS = ['article', 'tool', 'glossary', 'page', 'mentor'];
const [command, ...rest] = process.argv.slice(2);
const flags = Object.fromEntries(rest.filter(arg => arg.startsWith('--')).map(arg => { const [name, ...value] = arg.slice(2).split('='); return [name, value.join('=') || true]; }));
const args = rest.filter(arg => !arg.startsWith('--'));
const clean = phrase => phrase.toLowerCase().replace(/\s+/g, ' ').trim();
const fail = message => { console.error(message); process.exit(1); };

const demandText = await readFile(demandFile, 'utf8');
const demand = JSON.parse(demandText);
const store = JSON.parse(await readFile(candidateFile, 'utf8'));
const measured = new Set([...demand.keywords.map(entry => entry.keyword), ...demand.noDemand.keywords]);
const known = phrase => measured.has(phrase) || store.dropped.includes(phrase);
const saveCandidates = () => writeFile(candidateFile, JSON.stringify({ ...store, candidates: store.candidates.sort((a, b) => a.keyword.localeCompare(b.keyword)), dropped: [...new Set(store.dropped)].sort() }, null, 2) + '\n');

// One more piece of evidence for a phrase. A phrase seen in two places is stronger than one seen twice in one.
function note(phrase, source, extra = {}) {
  if (phrase.length < 4 || phrase.length > 80 || known(phrase)) return false;
  let item = store.candidates.find(candidate => candidate.keyword === phrase);
  if (!item) store.candidates.push(item = { keyword: phrase, sources: [], seen: parisDay() });
  if (!item.sources.includes(source)) item.sources.push(source);
  if (extra.google) item.google = extra.google;
  if (extra.signal) item.signal = [item.signal, extra.signal].filter(Boolean).join('; ');
  return true;
}
const strength = item => (GOOGLE_FLOOR[item.google] ?? 0) + item.sources.length * 50;
const ORDER = ['keyword', 'volume', 'difficulty', 'google', 'measured', 'kind', 'target', 'status', 'note'];
const entryLine = entry => '    {' + ORDER.filter(key => entry[key] !== undefined).map(key => JSON.stringify(key) + ': ' + JSON.stringify(entry[key])).join(', ') + '}';
const lines = demandText.split('\n');
const saveDemand = async () => { JSON.parse(lines.join('\n')); await writeFile(demandFile, lines.join('\n')); };

// Keyword Planner shows a range for a keyword that is already measured: keep Google's number next to
// the database's, and reopen a keyword that was set aside only for its volume.
function recordGoogle(phrase, google) {
  const index = lines.findIndex(line => line.startsWith('    {"keyword": ' + JSON.stringify(phrase) + ','));
  const entry = JSON.parse(lines[index].replace(/,$/, ''));
  entry.google = google;
  let reopened = false;
  if (entry.status === 'skip' && /^Under \d+ searches/.test(entry.note ?? '') && clearsBar(entry, demand)) { entry.status = 'open'; delete entry.note; reopened = true; }
  lines[index] = entryLine(entry) + (lines[index].endsWith(',') ? ',' : '');
  return reopened;
}

if (!command) {
  const waiting = [...store.candidates].sort((a, b) => strength(b) - strength(a));
  console.log(waiting.length + ' candidates wait for a measurement (Google range from Keyword Planner, then where each was seen):\n');
  for (const item of waiting) console.log((item.google ?? '-').padStart(9) + '  ' + item.keyword.padEnd(42) + ' ' + item.sources.join(', ') + (item.signal ? '   (' + item.signal + ')' : ''));
  console.log('\nMeasure the strongest 30 to 50 (docs/seo-keyword-research.md, step 6), then record each with `npm run blog:research -- measure`.');
} else if (command === 'suggest') {
  if (!args.length) fail('Give at least one seed, for example: npm run blog:research -- suggest "app ideas" "saas pricing"');
  // Google's public suggestion endpoint: what people type after the seed. It proves the wording exists, not its volume.
  const ask = async query => {
    const url = 'https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=' + encodeURIComponent(query);
    const response = await fetch(url, { headers: { 'User-Agent': 'GimmeTheSauce-KeywordResearch/1.0' }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Google autocomplete returned HTTP ' + response.status + ' for "' + query + '"');
    return (await response.json())[1].map(clean);
  };
  let added = 0;
  for (const seed of args.map(clean)) {
    const found = new Set();
    for (const query of [seed, seed + ' for', seed + ' vs', 'how to ' + seed, 'best ' + seed, seed + ' example', seed + ' calculator', seed + ' template']) {
      for (const phrase of await ask(query)) if (phrase !== seed) found.add(phrase);
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    // Most suggestions are off topic (jobs, agencies, other countries): show them, save only on request.
    const fresh = [...found].filter(phrase => !known(phrase) && !store.candidates.some(item => item.keyword === phrase));
    if (flags.save) for (const phrase of fresh) if (note(phrase, 'autocomplete')) added += 1;
    console.log(seed + ': ' + found.size + ' suggestions, ' + fresh.length + ' new' + (fresh.length ? '\n  ' + fresh.join('\n  ') : ''));
  }
  if (flags.save) { await saveCandidates(); console.log('\n' + added + ' candidates saved.'); }
  else console.log('\nNothing saved. Keep the ones a maker would search: npm run blog:research -- add autocomplete "phrase" "phrase"');
} else if (command === 'reddit') {
  // Arctic Shift: a free public archive of Reddit posts, no key and no account. reddit.com itself refuses
  // direct requests. A post shows what people ask; it proves the wording, not the search volume.
  const subs = args.length ? args : ['SaaS', 'startups', 'SideProject', 'iOSProgramming', 'microsaas', 'AppBusiness', 'indiehackers'];
  const days = Number(flags.days) || 30;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const day = offset => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
  for (const sub of subs) {
    const posts = new Map();
    // The archive returns the newest 100 of a window: one window per five days keeps old, well-voted posts in.
    for (let start = days; start > 0; start -= 5) {
      const url = 'https://arctic-shift.photon-reddit.com/api/posts/search?limit=100&sort=desc&subreddit=' + encodeURIComponent(sub) + '&after=' + day(start) + '&before=' + day(Math.max(start - 5, 0));
      const response = await fetch(url, { headers: { 'User-Agent': 'keyword-research/1.0' }, signal: AbortSignal.timeout(40000) }).catch(() => null);
      const data = response?.ok ? (await response.json().catch(() => ({}))).data : null;
      for (const post of data || []) if (!post.removed_by_category && post.title) posts.set(post.id, post);
      await pause(1500);
    }
    const top = [...posts.values()].sort((a, b) => (b.score + b.num_comments) - (a.score + a.num_comments)).slice(0, Number(flags.top) || 15);
    console.log('r/' + sub + ': ' + posts.size + ' posts in ' + days + ' days' + (posts.size ? '' : ' (archive did not answer)'));
    for (const post of top) console.log('  ' + String(post.score).padStart(4) + ' votes ' + String(post.num_comments).padStart(4) + ' comments  ' + post.title.replace(/\s+/g, ' ').slice(0, 110));
  }
  console.log('\nSave the search wording of a recurring question: npm run blog:research -- add reddit --signal="84 votes" "phrase"');
} else if (command === 'hn') {
  if (!args.length) fail('Give at least one seed, for example: npm run blog:research -- hn "app marketing" "saas pricing"');
  // Hacker News search (Algolia), free and without a key: Ask HN questions of the last two years, by points.
  const since = Math.floor(Date.now() / 1000) - 2 * 365 * 86400;
  for (const seed of args) {
    const url = 'https://hn.algolia.com/api/v1/search?tags=ask_hn&hitsPerPage=10&numericFilters=created_at_i>' + since + '&query=' + encodeURIComponent(seed);
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) }).catch(() => null);
    const hits = response?.ok ? (await response.json()).hits : [];
    console.log(seed + ': ' + hits.length + ' questions');
    for (const hit of hits) console.log('  ' + String(hit.points).padStart(4) + ' points ' + String(hit.num_comments).padStart(4) + ' comments  ' + hit.title.slice(0, 110));
  }
  console.log('\nSave useful wording: npm run blog:research -- add hn --signal="120 points" "phrase"');
} else if (command === 'add') {
  const [source, ...phrases] = args;
  if (!SOURCES.includes(source)) fail('Source must be one of: ' + SOURCES.join(', '));
  if (flags.google && !GOOGLE_FLOOR[flags.google]) fail('--google must be one of: ' + Object.keys(GOOGLE_FLOOR).join(', '));
  if (!phrases.length) fail('Give at least one phrase.');
  for (const phrase of phrases.map(clean)) {
    if (flags.google && demand.keywords.some(entry => entry.keyword === phrase)) {
      console.log(phrase + ': already measured, Google range ' + flags.google + ' recorded' + (recordGoogle(phrase, flags.google) ? ' and reopened' : ''));
      continue;
    }
    if (flags.google && demand.noDemand.keywords.includes(phrase) && GOOGLE_FLOOR[flags.google] >= demand.minVolume) {
      // The database did not know it, Google does: back to the candidates until its difficulty is measured.
      const at = lines.findIndex(line => line.trim().replace(/,$/, '') === JSON.stringify(phrase));
      lines.splice(at, 1);
      if (!lines[at].startsWith('    "')) lines[at - 1] = lines[at - 1].replace(/,$/, '');
      measured.delete(phrase);
    }
    const saved = note(phrase, source, { google: flags.google, signal: typeof flags.signal === 'string' ? flags.signal : undefined });
    console.log(phrase + ': ' + (saved ? 'saved' : measured.has(phrase) ? 'already measured (npm run blog:keywords -- "' + phrase + '")' : 'dropped earlier or not a usable phrase'));
  }
  await saveDemand();
  await saveCandidates();
} else if (command === 'drop') {
  for (const phrase of args.map(clean)) {
    store.candidates = store.candidates.filter(candidate => candidate.keyword !== phrase);
    store.dropped.push(phrase);
  }
  await saveCandidates();
  console.log(args.length + ' dropped.');
} else if (command === 'measure') {
  const [kind, rawPhrase, volumeText, difficultyText] = args;
  const phrase = clean(rawPhrase ?? '');
  if (!KINDS.includes(kind) || !phrase || volumeText === undefined || difficultyText === undefined) fail('Usage: npm run blog:research -- measure <' + KINDS.join('|') + '> "phrase" <volume|-> <difficulty|-> [--note="..."] [--skip] [--target=/ideas]');
  if (measured.has(phrase)) fail(phrase + ' is already measured: npm run blog:keywords -- "' + phrase + '"');
  const candidate = store.candidates.find(item => item.keyword === phrase);
  const google = typeof flags.google === 'string' ? flags.google : candidate?.google;
  if (google && !GOOGLE_FLOOR[google]) fail('--google must be one of: ' + Object.keys(GOOGLE_FLOOR).join(', '));
  const number = text => { const value = Number(text); if (!Number.isInteger(value) || value < 0) fail('"' + text + '" is not a whole number; write - when the database does not know the keyword.'); return value; };
  let report;
  if (volumeText === '-' && !google) {
    // Unknown to the keyword database and never seen in Keyword Planner: no measurable demand.
    const start = lines.findIndex(line => line.startsWith('  "noDemand"'));
    const end = lines.findIndex((line, index) => index > start && line.startsWith('  ]}'));
    const list = [...demand.noDemand.keywords, phrase].sort();
    lines.splice(start + 1, end - start - 1, ...list.map((item, index) => '    ' + JSON.stringify(item) + (index < list.length - 1 ? ',' : '')));
    report = phrase + ': no measurable demand, listed so nobody asks again.';
  } else {
    const entry = { keyword: phrase, volume: volumeText === '-' ? 0 : number(volumeText), difficulty: difficultyText === '-' ? null : number(difficultyText), ...(google ? { google } : {}), measured: parisDay(), kind };
    if (typeof flags.target === 'string') entry.target = flags.target;
    entry.status = entry.target ? 'live' : !flags.skip && clearsBar(entry, demand) ? 'open' : 'skip';
    if (typeof flags.note === 'string') entry.note = flags.note;
    else if (entry.status === 'skip') entry.note = searches(entry) < demand.minVolume ? 'Under ' + demand.minVolume + ' searches a month.' : 'Difficulty above ' + demand.maxDifficulty + '.';
    const last = lines.findIndex(line => line === '  ],') - 1;
    lines[last] += ',';
    lines.splice(last + 1, 0, entryLine(entry));
    report = phrase + ': ' + searches(entry) + ' searches a month' + (google ? ' (Google range ' + google + ')' : '') + ', difficulty ' + (entry.difficulty ?? 'unknown') + ' -> ' + entry.status + (entry.target ? ' at ' + entry.target : '');
  }
  await saveDemand();
  store.candidates = store.candidates.filter(item => item.keyword !== phrase);
  await saveCandidates();
  console.log(report);
} else if (command === 'live') {
  // The page that answers a measured keyword is published: record where, so nobody builds it twice.
  const [target, ...phrases] = args;
  if (!/^\/[a-z0-9/-]*$/.test(target ?? '') || !phrases.length) fail('Usage: npm run blog:research -- live </path> "phrase" "phrase" [--note="..."]');
  for (const phrase of phrases.map(clean)) {
    const index = lines.findIndex(line => line.startsWith('    {"keyword": ' + JSON.stringify(phrase) + ','));
    if (index < 0) fail(phrase + ' is not measured yet: npm run blog:research -- measure');
    const entry = JSON.parse(lines[index].replace(/,$/, ''));
    entry.target = target; entry.status = 'live';
    if (typeof flags.note === 'string') entry.note = flags.note;
    lines[index] = entryLine(entry) + (lines[index].endsWith(',') ? ',' : '');
    console.log(phrase + ': live at ' + target);
  }
  await saveDemand();
} else fail('Unknown command "' + command + '". Read the top of scripts/keyword-research.mjs.');
