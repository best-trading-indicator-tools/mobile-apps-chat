import assert from 'node:assert/strict';
import test from 'node:test';
import { readMentorRevenue } from '../src/lib/mentor-revenue';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { personaContext } from '../src/lib/integrations/context';

const later = Date.parse('2026-11-12T12:00:00Z');
const response = (body: string) => async () => new Response(body, { headers: { date: new Date(later).toUTCString() } });
const markdown = `## Profile
- Founder: [Robby Frank](https://trustmrr.com/founder/robbyfrank)
## Verification Sources
- Revenue last synced: 2026-11-12T02:00:00.000Z
## Revenue
| Last 30 days | $1,234 |
| All time | $33,333 |
### Monthly revenue timeline
| November 2026 | $900 |
## Metric snapshots
- MRR: $3,456`;

test('read only the owned startup’s explicitly rolling revenue row, including disclosed zero', async () => {
  const lookup = (data: string) => readMentorRevenue('robby-frank', later, response(data));
  assert.equal((await lookup(markdown))?.amount, 1234);
  assert.equal((await lookup(markdown.replace('$1,234', '$0')))?.amount, 0);
  for (const altered of [markdown.replace('robbyfrank)', 'another)'), markdown.replace('Last 30 days', 'Previous month'),
    markdown.replace('2026-11-12T', '2026-09-12T'), markdown.replace('2026-11-12T', '2026-12-12T')]) {
    assert.equal(await lookup(altered), null);
  }
});

test('sum distinct startup disclosures on Marc’s dashboard, excluding exits and investments', async () => {
  const html = '<section id="startups"><div>$999,000 in 12 months</div><ul><li><h3>TrustMRR</h3>$1,100/mo in the last 30 days</li><li><h3>DataFast</h3>$25/mo in the last 30 days</li></ul><ul><li><h3>Exit</h3>Sold for $35K</li></ul></section>';
  const result = await readMentorRevenue('marc-louvion', later, response(html));
  assert.equal(result?.amount, 1125);
  assert.equal(result?.asOf, '2026-11-12');
  assert.equal(await readMentorRevenue('marc-louvion', later, response(html.replace('DataFast', 'TrustMRR'))), null);
  assert.equal(await readMentorRevenue('marc-louvion', later, response(html.replace('$25/mo', 'Private'))), null);
  for (const delivery of [undefined, 'voice'] as const) {
    const founder = { ...getFounder('marc-louvion')!, revenueLast30Days: result };
    const prompt = buildChatPrompt(founder, [{ role: 'user', content: 'How much did your startups sell?' }], 'normal', [], null, false, undefined, delivery);
    assert.match(prompt.context, /Revenue last 30 days: \$1,125/);
  }
  assert.deepEqual(personaContext({ slug: 'marc-louvion', question: 'sales', mode: 'normal' }, result).revenueLast30Days, result);
});

test('brief outage uses only a recent dated observation and never substitutes historical MRR or ARR', async () => {
  const down = async () => { throw new Error('dashboard offline'); };
  const fresh = await readMentorRevenue('marc-louvion', Date.parse('2026-11-08T12:00Z'), down);
  assert.equal(fresh?.amount, 88843);
  assert.equal(await readMentorRevenue('marc-louvion', later, down), null);
  let attempted = false;
  for (const slug of ['matt-moss', 'toString', 'missing-mentor']) {
    assert.equal(await readMentorRevenue(slug, later, async () => { attempted = true; throw new Error(); }), null);
  }
  assert.equal(attempted, false);
});
