// Lists the measured search demand the editorial desk writes for (content/seo-keywords.json).
//   npm run blog:keywords               open keywords, best first
//   npm run blog:keywords -- "a" "b"    says what is already known about each phrase
import { readFile } from 'node:fs/promises';
import { score, searches } from './keyword-demand.mjs';

const demand = JSON.parse(await readFile(new URL('../content/seo-keywords.json', import.meta.url), 'utf8'));
const candidates = JSON.parse(await readFile(new URL('../docs/seo-keyword-candidates.json', import.meta.url), 'utf8'));
const asked = process.argv.slice(2).map(phrase => phrase.toLowerCase().trim()).filter(Boolean);
const line = item => String(searches(item)).padStart(7) + '  ' + String(item.difficulty ?? '-').padStart(3) + '  ' + item.keyword + (item.note ? '   (' + item.note + ')' : '');

if (asked.length) {
  for (const phrase of asked) {
    const item = demand.keywords.find(entry => entry.keyword === phrase);
    if (item) console.log(phrase + ': ' + searches(item) + ' searches a month' + (item.google ? ' (Google range ' + item.google + ', database ' + item.volume + ')' : '') + ', difficulty ' + (item.difficulty ?? 'unknown') + ', ' + item.status + (item.target ? ' at ' + item.target : '') + ' (measured ' + item.measured + ')');
    else if (demand.noDemand.keywords.includes(phrase)) console.log(phrase + ': no measurable demand (asked ' + demand.noDemand.measured + ')');
    else if (candidates.candidates.some(entry => entry.keyword === phrase)) console.log(phrase + ': a candidate, not measured yet (npm run blog:research)');
    else console.log(phrase + ': not measured yet');
  }
} else {
  for (const kind of ['article', 'tool', 'glossary']) {
    const open = demand.keywords.filter(item => item.status === 'open' && item.kind === kind).sort((a, b) => score(b) - score(a));
    console.log('\nOpen ' + kind + ' keywords (' + open.length + '), ' + demand.market + ':');
    console.log(' volume   kd  keyword');
    for (const item of open) console.log(line(item));
  }
  const left = demand.keywords.filter(item => item.status === 'open' && item.kind === 'article').length;
  console.log('\n' + candidates.candidates.length + ' candidates wait for a measurement: npm run blog:research');
  if (left < 14) console.log('Fewer than 14 open article keywords: run the research round today (docs/seo-keyword-research.md).');
  if (left < 7) process.exitCode = 1;
}
