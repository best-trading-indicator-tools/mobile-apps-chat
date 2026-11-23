import test from 'node:test';
import assert from 'node:assert/strict';
import { personaCore, relevantResearch } from '../src/lib/context-selection';
import { rankKnowledge, retrieveKnowledge, type KnowledgeDocument } from '../src/lib/knowledge';
import { personaPassages } from '../src/lib/search/corpus';

const persona = `# Ana — persona

## Identity and voice
Ana builds habit apps.

## How to advise — sourced decision principles
- Test one onboarding change at a time. Source: [Onboarding tests](https://x.com/ana/status/1)

### Checked source follow-up (2026-11-16)

Ana says weekly onboarding experiments beat one big redesign for retention.

Source: https://x.com/ana/status/2
`;
const note = (id: string, title: string, summary: string, extra: Partial<KnowledgeDocument> = {}): KnowledgeDocument =>
  ({ id, title, url: `https://x.com/ana/status/${id}`, type: 'x', evidence: 'verified', checkedAt: '2026-11-01', summary, ...extra });

test('automated follow-ups appended under a core heading stay out of the core voice and persona research', () => {
  const core = personaCore(persona);
  assert.match(core, /Test one onboarding change/);
  assert.doesNotMatch(core, /weekly onboarding experiments/);
  // The same note is a library document; persona research must not duplicate it.
  assert.doesNotMatch(relevantResearch(persona, { focus: 'onboarding experiments retention', previous: '', app: '' }, 12000, true), /weekly onboarding experiments/);
  assert.ok(!personaPassages('ana', persona, []).some(p => p.text.includes('weekly onboarding experiments')));
});

test('a checked note’s coverage and limits text does not match questions about what it lacks', () => {
  const lacking = note('3', 'Ana on morning routines', 'Ana describes her morning routine for focus.\nCoverage: post text only. Limits: no revenue, pricing or paywall figures.');
  const about = note('4', 'Ana on paywall pricing', 'Ana moved the paywall after onboarding and tested annual pricing.');
  assert.deepEqual(rankKnowledge([lacking, about], 'paywall pricing').map(r => r.document.id), ['4']);
});

test('notes cited by reviewed decision principles lead newer notes on the same theme, without changing index ids', () => {
  const anchor = note('5', 'Onboarding tests', 'Ana tests one onboarding change at a time.', { principle: true });
  const newer = note('6', 'Ana on onboarding tests and onboarding change', 'Ana tests onboarding change ideas, onboarding tests and onboarding copy.', { publishedAt: '2026-11-15' });
  assert.equal(retrieveKnowledge([newer, anchor], 'onboarding change tests')[0].id, '5');
  const [flagged] = personaPassages('ana', '# Ana', [anchor]), [plain] = personaPassages('ana', '# Ana', [{ ...anchor, principle: undefined }]);
  assert.equal(flagged.id, plain.id);
});

test('a vague follow-up ("which step…") ranks by the earlier topic, not by notes that list steps', () => {
  const listicle = note('7', 'How to land in spam in 6 easy steps', 'Six steps that send email to spam.');
  const onTopic = note('8', 'DataFast: focus, feedback and activation', 'Marc narrowed onboarding to one activation moment.');
  const query = { focus: 'Which step would you change first for my app?', previous: 'How should I improve onboarding activation?', app: '' };
  assert.deepEqual(rankKnowledge([listicle, onTopic], query).map(r => r.document.id), ['8']);
});

test('a question about a ghostwriter and staying involved reaches the reviewed note tagged ghostwriting and involvement', () => {
  // Founder refresh of November 23, 2026 (run 45156258499): five new Mubbu notes naming LinkedIn
  // pushed his reviewed case study out of the 8,000-character note budget.
  const anchor = note('9', 'Case study on a done-for-you founder brand', 'The founder kept a weekly call and reviewed every post after handing writing to a team.',
    { principle: true, topics: ['ghostwriting', 'founder involvement'], publishedAt: '2025-09-20' });
  const newer = ['Auditing X and LinkedIn for founders', 'Hiring content strategists for LinkedIn', 'LinkedIn testimonial from a B2B founder'].map((title, i) =>
    note(`1${i}`, title, 'A post about LinkedIn and X content for founders. '.repeat(40), { topics: ['LinkedIn', 'X content'], publishedAt: '2026-11-20' }));
  const question = 'Should I hand my X and LinkedIn to a ghostwriter, and how involved do I need to stay?';
  assert.equal(retrieveKnowledge([...newer, anchor], question, 8000)[0].id, '9');
});
