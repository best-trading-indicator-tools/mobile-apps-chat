// Lists the measured search demand the editorial desk writes for (content/seo-keywords.json).
//   npm run blog:keywords               open keywords, best first
//   npm run blog:keywords -- "a" "b"    says what is already known about each phrase
import { readFile } from 'node:fs/promises';

const demand = JSON.parse(await readFile(new URL('../content/seo-keywords.json', import.meta.url), 'utf8'));
const asked = process.argv.slice(2).map(phrase => phrase.toLowerCase().trim()).filter(Boolean);
const line = item => String(item.volume).padStart(7) + '  ' + String(item.difficulty ?? '-').padStart(3) + '  ' + item.keyword + (item.note ? '   (' + item.note + ')' : '');

if (asked.length) {
  for (const phrase of asked) {
    const item = demand.keywords.find(entry => entry.keyword === phrase);
    if (item) console.log(phrase + ': ' + item.volume + ' searches a month, difficulty ' + (item.difficulty ?? 'unknown') + ', ' + item.status + (item.target ? ' at ' + item.target : '') + ' (measured ' + item.measured + ')');
    else if (demand.noDemand.keywords.includes(phrase)) console.log(phrase + ': no measurable demand (asked ' + demand.noDemand.measured + ')');
    else console.log(phrase + ': not measured yet');
  }
} else {
  // Easy and searched first: volume counts, and each difficulty point costs more on a site with few links.
  const score = item => item.volume / (10 + (item.difficulty ?? 10));
  for (const kind of ['article', 'tool', 'glossary']) {
    const open = demand.keywords.filter(item => item.status === 'open' && item.kind === kind).sort((a, b) => score(b) - score(a));
    console.log('\nOpen ' + kind + ' keywords (' + open.length + '), ' + demand.market + ':');
    console.log(' volume   kd  keyword');
    for (const item of open) console.log(line(item));
  }
  const left = demand.keywords.filter(item => item.status === 'open' && item.kind === 'article').length;
  if (left < 7) {
    console.log('\nFewer than 7 open article keywords: measure new candidates this week (docs/blog-editorial.md, "Demand first").');
    process.exitCode = 1;
  }
}
