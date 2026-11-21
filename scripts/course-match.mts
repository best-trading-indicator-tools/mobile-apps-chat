// Ranks course chapters and sub-chapters by how close they are to a knowledge note or a claim,
// so every knowledge addition gets a course decision (update a chapter, add one, or leave it out).
//   npm run course:match -- --note=live-2026-11-19        (id or id prefix: research notes or mentor library documents)
//   npm run course:match -- --text="weekly plans earn more than annual for low-intent traffic"
// Free and local: no model call. It proposes candidates; a person (or Claude) reads them and decides.
import marketingNotes from '../content/research/marketing-knowledge.json' with { type: 'json' };
import designNotes from '../content/research/product-design-knowledge.json' with { type: 'json' };
import epNotes from '../content/research/ep-marketing-knowledge.json' with { type: 'json' };
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { COURSE_STEPS } from '../src/lib/course';
import { CHAPTERS } from '../src/lib/course-chapters';

type Doc = { id: string; title: string; topics?: string[]; summary?: string; application?: string };
const arg = (name: string) => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const notePrefix = arg('note'), text = arg('text'), limit = Number(arg('limit') ?? 6);
if (!notePrefix && !text) { console.error('Pass --note=<id or prefix> and/or --text="..."'); process.exit(1); }

const STOP = new Set('a an the and or of to in on for with by at from as is are be it its this that your you their they them not no do does how what when why which who than then into over more most less very can will should would about after before per'.split(' '));
const words = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
const stem = (w: string) => w.replace(/(ings?|ed|es|s)$/, '');
const bag = (s: string) => { const m = new Map<string, number>(); for (const w of words(s).map(stem)) m.set(w, (m.get(w) ?? 0) + 1); return m; };

const docs: (Doc & { owner: string })[] = [
  ...([...marketingNotes, ...designNotes, ...epNotes.documents] as Doc[]).map(d => ({ ...d, owner: 'research note' })),
  ...Object.entries(KNOWLEDGE).flatMap(([mentor, list]) => (list as Doc[]).map(d => ({ ...d, owner: mentor }))),
];
const picked = notePrefix ? docs.filter(d => d.id.startsWith(notePrefix)) : [];
if (notePrefix && !picked.length) { console.error(`No note or library document starts with "${notePrefix}".`); process.exit(1); }
const queries = [...picked.map(d => ({ label: `${d.id} (${d.owner}): ${d.title}`, text: `${d.title} ${d.title} ${(d.topics ?? []).join(' ')} ${(d.topics ?? []).join(' ')} ${d.summary ?? ''} ${d.application ?? ''}` })), ...(text ? [{ label: `text: ${text}`, text }] : [])];

// Rarer words weigh more: inverse frequency across all course units.
const units = COURSE_STEPS.flatMap((s, i) => (CHAPTERS[s.id] ?? []).flatMap(c => [
  { where: `step ${i + 1} ${s.id} › ${c.id}`, title: c.title, kind: 'chapter', text: `${c.title} ${c.title} ${c.summary} ${c.sections.map(x => x.h).join(' ')}` },
  ...c.sections.map(x => ({ where: `step ${i + 1} ${s.id} › ${c.id} › ${x.h}`, title: x.h, kind: 'section', text: `${x.h} ${x.h} ${x.p.join(' ')}` })),
]));
const bags = units.map(u => bag(u.text));
const df = new Map<string, number>();
for (const b of bags) for (const w of b.keys()) df.set(w, (df.get(w) ?? 0) + 1);
const idf = (w: string) => Math.log(1 + units.length / (1 + (df.get(w) ?? 0)));

for (const q of queries) {
  const qb = bag(q.text);
  const scored = units.map((u, i) => {
    let score = 0; const shared: string[] = [];
    for (const [w, n] of qb) { const m = bags[i].get(w); if (m) { score += Math.min(n, 3) * Math.min(m, 3) * idf(w) ** 2; shared.push(w); } }
    return { ...u, score: score / Math.sqrt([...bags[i].values()].reduce((a, b) => a + b, 0) + 20), shared };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
  console.log(`\n${q.label}`);
  const top = scored.slice(0, limit);
  if (!top.length) { console.log('  No chapter shares meaningful words: probably a new chapter, or not course material.'); continue; }
  const best = top[0].score;
  for (const t of top) console.log(`  ${(t.score / best).toFixed(2)}  ${t.where}\n        shared: ${t.shared.sort((a, b) => idf(b) - idf(a)).slice(0, 8).join(', ')}`);
  console.log('  Read these, then decide: update a chapter, add a chapter or sub-chapter, or leave it out of the course (say why).');
}
