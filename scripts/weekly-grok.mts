import { readFile } from 'node:fs/promises';
import { realPeople } from './research/evidence.mjs';
import { cycleAt, grokQuestion, grokTopicQuestion, parseGrokTopic, earlierGrokWeeks, readGrokWeek } from './research/grok-news.mjs';

const content = new URL('../content/', import.meta.url);
const read = async (path: string) => JSON.parse(await readFile(new URL(path, content), 'utf8'));
const roster = realPeople(await read('roster.json') as {slug: string; name: string; handle?: string}[]);
const now = new Date(), week = cycleAt('knowledge', now);
const answers = await readGrokWeek(week);
const pending = roster.filter(p => !answers.has(p.slug));
if (process.argv.includes('--check')) {
  console.log(JSON.stringify({ week, founders: roster.length, answered: roster.length - pending.length, missing: pending.map(p => p.slug) }, null, 2));
  if (pending.length) process.exitCode = 1;
} else {
  const last = new Map<string, string>();
  for (const rows of await earlierGrokWeeks(week)) for (const [slug, result] of rows) last.set(slug, result.askedAt);
  const requests = await Promise.all(pending.map(async p => {
    const meta = await read('founders/' + p.slug + '/meta.json');
    const topic = parseGrokTopic(meta.grokTopic);
    return { slug: p.slug, ...(topic ? { topic: topic.label } : {}), question: topic ? grokTopicQuestion(topic, last.get(p.slug), now) : grokQuestion(p, meta.apps.map((a: {name: string}) => a.name), last.get(p.slug), now) };
  }));
  console.log(JSON.stringify({ week, requests }, null, 2));
}
