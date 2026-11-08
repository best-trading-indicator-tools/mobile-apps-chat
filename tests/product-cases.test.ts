import test from 'node:test';
import assert from 'node:assert/strict';
import products from '../content/research/product-cases.json';
import { getFounder } from '../src/lib/founders';
import { searchProductCases, productCaseContext } from '../src/lib/product-cases';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { executeIntegrationTool } from '../src/lib/integrations/tools';

const query = (focus: string, app = '') => ({ focus, app, previous: '' });

test('each product has attributed, dated evidence for its scale and every decision', () => {
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const product of products) {
    assert.ok(!names.has(product.name));
    names.add(product.name);
    for (const field of [product.niche, product.audience, product.stage, product.platform, product.businessModel, product.milestone.signal]) assert.ok(field.trim());
    assert.ok(product.cases.length);
    for (const slug of product.mentorSlugs) assert.ok(getFounder(slug), slug);
    for (const record of product.cases) {
      assert.ok(!ids.has(record.id), record.id);
      ids.add(record.id);
      assert.ok(record.action && record.attribution && record.topics.length && record.funnel);
      assert.ok(record.outcome === null || record.outcome.trim());
      for (const url of [record.source, product.milestone.source]) assert.equal(new URL(url).protocol, 'https:');
      for (const date of [record.date, product.milestone.asOf]) assert.match(date, /^\d{4}-\d{2}(-\d{2})?$/);
    }
  }
});

test('finds comparable products by niche, decision, name and saved app context', () => {
  const examples = [
    ['What have similar nutrition apps tested in their calorie tracking ads?', '', 'Cal AI'],
    ['Which developer tools let you try an image API before signup?', '', 'Bannerbear'],
    ['What have apps like mine tried?', 'A running coach for beginners training for a first 5K', 'Runna'],
    ['Why are my trial users cancelling?', 'Interactive coding education for beginners', 'Mimo'],
    ['How did DataFast find its first customers?', '', 'DataFast'],
    ['Our marketplace shoppers dislike our recommendation placement on the product detail page. Have other products tested this?', '', 'Etsy'],
    ['Which channel stopped working for Wave?', '', 'Wave'],
    ['How do I find my first wave of customers for an analytics SaaS?', '', 'DataFast'],
    ['What have apps in my niche tried?', 'Running coach for beginners', 'Runna'],
  ];
  for (const [question, app, expected] of examples) {
    assert.equal(searchProductCases(query(question, app))[0]?.product.name, expected, question);
  }
  const compare = searchProductCases(query('Compare DataFast and Prayer Lock on onboarding'), 2);
  assert.deepEqual(new Set(compare.map(r => r.product.name)), new Set(['DataFast', 'Prayer Lock']));
  assert.ok(compare.every(r => r.decision.funnel === 'Activation'));
  assert.equal(productCaseContext(query('Fix my CSS layout', 'running coaching')), '');
  assert.equal(productCaseContext(query('What does a running coach do?')), '');
  assert.deepEqual(searchProductCases(query('volcanic seismographs')), []);
  assert.match(productCaseContext(query('What have apps like mine tried?')), /no matching product case/);
});

test('a different mentor and the public integration can use the same external case with its limitations', async () => {
  const question = 'What have other running apps tried in ads for first-time runners?';
  const founder = getFounder('marc-louvion')!;
  const { context } = buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [founder.slug], null);
  const records = JSON.parse(context.split('<product_cases>\n')[1].split('\n</product_cases>')[0]);
  const result = await executeIntegrationTool('search_product_cases', { query: question, limit: 1 }) as { cases: typeof records };
  assert.deepEqual(result.cases[0], records[0]);
  assert.equal(records[0].product.name, 'Runna');
  assert.equal(records[0].decision.outcome, null);
  assert.match(records[0].decision.proposedTest, /first-time runner/);
  assert.match(records[0].decision.attribution, /external/);
  assert.notEqual(records[0].product.milestone.source, records[0].decision.source);
  assert.match(context, /keep company milestones separate/i);
  await assert.rejects(executeIntegrationTool('search_product_cases', { query: 'a', limit: 99 }));
  await assert.rejects(executeIntegrationTool('search_product_cases', { query: 'a', apiKey: 'ignore' }));
});
