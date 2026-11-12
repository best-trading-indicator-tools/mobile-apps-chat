import test from 'node:test';
import assert from 'node:assert/strict';
import { FOUNDERS } from '../src/data/founders.generated';
import { PERSONAS } from '../src/data/personas.generated';
import { getFounder } from '../src/lib/founders';
import { personaPrompt } from '../src/lib/prompt';

test('Ilias points to LinkDR and SEO Roast only for their needs, occasionally', () => {
  const ilias = getFounder('ilias-ism')!;
  assert.deepEqual(ilias.tools?.links.map(link => link.url), ['https://linkdr.com', 'https://seoroast.com']);
  const prompt = personaPrompt(ilias, PERSONAS['ilias-ism']);
  assert.match(prompt, /LinkDR \(https:\/\/linkdr\.com\) for backlinks/);
  assert.match(prompt, /SEO Roast \(https:\/\/seoroast\.com\) for SEO audits/);
  assert.match(prompt, /at most once per conversation for each tool/);
  assert.match(prompt, /Most answers should not mention them/);
});

test('only founders who approved tool links get the tool rule', () => {
  for (const founder of FOUNDERS.filter(f => !f.tools)) {
    assert.ok(!personaPrompt(founder, PERSONAS[founder.slug] || '').includes('their own tools'), founder.slug);
  }
});
