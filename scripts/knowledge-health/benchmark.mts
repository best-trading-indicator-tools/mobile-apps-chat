import { readFileSync, statSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

// This child receives no provider credentials. A mistaken fetch must fail,
// never turn the free benchmark into a paid request.
globalThis.fetch = async () => { throw new Error('Network is disabled in the knowledge benchmark'); };
const start = performance.now();
const [{ PERSONAS }, { KNOWLEDGE }, { FOUNDERS }, { personaPassages }, { hybridSelect },
  { retrieveKnowledge }, { relevantResearch }, { buildChatPrompt }, { personaContext, searchSources }, { createIndexReader },
  { sharedKnowledgePassages, sharedSemanticScores }, { retrieveMarketingKnowledge }] = await Promise.all([
  import('../../src/data/personas.generated'), import('../../src/data/knowledge.generated'), import('../../src/data/founders.generated'),
  import('../../src/lib/search/corpus'), import('../../src/lib/search/hybrid'), import('../../src/lib/knowledge'),
  import('../../src/lib/context-selection'), import('../../src/lib/chat-prompt'), import('../../src/lib/integrations/context'),
  import('../../src/lib/search/index-store'),
  import('../../src/lib/search/shared'), import('../../src/lib/marketing-knowledge'),
]);
const moduleLoadMs = performance.now() - start;
const loadStart = performance.now(), index = createIndexReader()();
const indexLoadMs = performance.now() - loadStart;
if (!index || index.version !== 1 || index.dimensions !== 512 || !Object.keys(index.vectors || {}).length)
  throw new Error('Missing or incompatible search index');
const baseline = JSON.parse(readFileSync('content/research/mentor-quality-baseline.json', 'utf8')) as {
  entries: { slug: string; decisions: { question: string }[] }[];
};
const p95 = (values: number[]) => [...values].sort((a, b) => a - b)[Math.ceil(values.length * .95) - 1];
const samples = { hybrid: [] as number[], lexical: [] as number[], web: [] as number[], integration: [] as number[] };
const sharedStart = performance.now();
let passages = sharedKnowledgePassages().length, corpusPrepareMs = performance.now() - sharedStart;
const mentors = [];
for (const founder of FOUNDERS) {
  const slug = founder.slug, raw = PERSONAS[slug], docs = KNOWLEDGE[slug] || [];
  const begin = performance.now(), corpus = personaPassages(slug, raw, docs);
  corpusPrepareMs += performance.now() - begin; passages += corpus.length;
  const questions = baseline.entries.find(e => e.slug === slug)?.decisions.slice(0, 3).map(d => d.question);
  if (!questions?.length) throw new Error(`Missing benchmark scenarios: ${slug}`);
  // Reuse a stored vector to exercise dot products and semantic candidate
  // merging without asking an embedding provider. No relevance claim is made.
  const vector = corpus.map(p => index.vectors[p.id]).find(v => v?.length === index.dimensions) ?? Array(index.dimensions).fill(1);
  const times = { hybrid: [] as number[], lexical: [] as number[], web: [] as number[], integration: [] as number[] };
  for (let i = -3; i < 20; i++) {
    const question = questions[(i + 3) % questions.length], query = { focus: question, previous: '', app: '' };
    const operations = {
      hybrid: () => { hybridSelect(corpus, slug, query, vector, index.vectors); retrieveMarketingKnowledge(query, undefined, sharedSemanticScores(vector, index.vectors)); },
      lexical: () => { relevantResearch(raw, query, 12000, true); retrieveKnowledge(docs, query, 8000); },
      web: () => buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [slug], null),
      integration: () => { personaContext({ slug, question, mode: 'normal' }); searchSources({ slug, query: question, limit: 5 }); },
    };
    for (const key of Object.keys(operations) as (keyof typeof operations)[]) {
      const tick = performance.now(); operations[key](); const duration = performance.now() - tick;
      if (i >= 0) { times[key].push(duration); samples[key].push(duration); }
    }
  }
  mentors.push({ slug, passages: corpus.length, hybridP95Ms: p95(times.hybrid), lexicalP95Ms: p95(times.lexical),
    webContextP95Ms: p95(times.web), integrationP95Ms: p95(times.integration) });
}
const bytes = (path: string) => statSync(path).size;
console.log(JSON.stringify({
  cohort: `v1-shared-${process.platform}-${process.arch}-node${process.versions.node.split('.')[0]}`,
  metrics: { indexBytes: bytes('content/search/index.json'),
    generatedDataBytes: bytes('src/data/personas.generated.ts') + bytes('src/data/knowledge.generated.ts'),
    publicCatalogBytes: bytes('src/data/founders.generated.ts'), passages, vectors: Object.keys(index.vectors).length, mentors: FOUNDERS.length,
    indexLoadMs, moduleLoadMs, corpusPrepareMs, rssBytes: process.memoryUsage().rss,
    hybridP95Ms: p95(samples.hybrid), lexicalP95Ms: p95(samples.lexical), webContextP95Ms: p95(samples.web),
    integrationP95Ms: p95(samples.integration), worstFounderHybridP95Ms: Math.max(...mentors.map(m => m.hybridP95Ms)),
  }, samplesPerMentor: 20, warmupPerMentor: 3, mentors,
}));
