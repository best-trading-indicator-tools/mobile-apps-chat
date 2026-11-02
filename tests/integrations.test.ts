import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { unzipSync, strFromU8 } from 'fflate';
import { POST as mcpPost, GET as mcpGet, OPTIONS as mcpOptions } from '../src/app/mcp/route';
import { POST as directoryPost } from '../src/app/mcp/directory/route';
import { POST as apiPost, GET as apiGet } from '../src/app/api/integrations/route';
import { GET as skillGet } from '../src/app/api/integrations/skill/route';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { listPersonas } from '../src/lib/integrations/catalog';
import { executeIntegrationTool, integrationToolCatalog } from '../src/lib/integrations/tools';

const url = 'http://localhost/mcp';
const mcpFetch: typeof fetch = async (input, init) => {
  const request = new Request(input, init);
  return request.method === 'POST' ? mcpPost(request) : mcpGet(request);
};
const apiRequest = (tool: string, args: object) => new Request('http://localhost/api/integrations', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tool, arguments: args }),
});

for (const mode of ['legacy', 'auto'] as const) {
  test(`official MCP client discovers and calls Sauce over ${mode} HTTP`, async () => {
    const client = new Client({ name: 'sauce-integration-test', version: '1' }, { versionNegotiation: { mode } });
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(url), { fetch: mcpFetch }));
      const tools = await client.listTools();
      assert.deepEqual(tools.tools.map(t => t.name).sort(), ['get_apple_section', 'get_capabilities', 'get_persona_context', 'get_review_guidance', 'get_sponsored_footer', 'list_personas', 'list_prompt_examples', 'search_sources']);
      assert.ok(tools.tools.every(t => t.annotations?.readOnlyHint && !t.annotations?.destructiveHint));
      const prompts = await client.callTool({ name: 'list_prompt_examples', arguments: { category: 'growth', threeMentorsOnly: true, limit: 2 } });
      assert.ok(!prompts.isError);
      const promptData = JSON.parse((prompts.content as { text: string }[])[0].text);
      assert.equal(promptData.examples.length, 2);
      assert.ok(promptData.examples.every((example: { category: string; mentors: string[] }) => example.category === 'growth' && example.mentors.length === 3));
      const [julia, marc] = await Promise.all(['julia-pintar', 'marc-louvion'].map(slug => client.callTool({ name: 'get_persona_context', arguments: { slug, question: 'first creator campaign', mode: 'roast' } })));
      for (const [output, slug] of [[julia, 'julia-pintar'], [marc, 'marc-louvion']] as const) {
        assert.ok(!output.isError);
        const blocks = output.content as { type: string; text?: string }[];
        const data = JSON.parse(blocks[0].text!);
        assert.equal(data.persona.slug, slug);
        assert.equal(data.mode, 'roast');
        assert.ok(data.personaContext.includes(getFounder(slug)!.name));
        assert.ok(data.sourceNotes.every((note: { id: string }) => KNOWLEDGE[slug].some(d => d.id === note.id)));
      }
      const resource = await client.readResource({ uri: 'sauce://personas' });
      assert.equal(JSON.parse((resource.contents[0] as { text: string }).text).total, PERSONA_ROSTER.length);
      const invalid = await client.callTool({ name: 'get_persona_context', arguments: { slug: 'not-real', question: 'pricing' } });
      assert.equal(invalid.isError, true);
    } finally { await client.close(); }
  });
}

test('directory clients can retrieve evidence but cannot invoke direct-install tools', async () => {
  const client = new Client({ name: 'directory-test', version: '1' });
  try {
    const transport = new StreamableHTTPClientTransport(new URL(url + '/directory'), {
      fetch: (input, init) => directoryPost(new Request(input, init)),
    });
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name).sort(), ['find_mentors', 'search_sources']);
    const result = await client.callTool({ name: 'search_sources', arguments: { slug: 'marc-louvion', query: 'activation', limit: 2 } });
    const data = JSON.parse((result.content as { text: string }[])[0].text);
    assert.ok(data.sources.length && data.sources.every((source: { url: string }) => source.url.startsWith('https://')));
    assert.deepEqual(Object.keys(data).sort(), ['persona', 'sources']);
    for (const name of ['get_sponsored_footer', 'get_persona_context']) {
      await assert.rejects(client.callTool({ name, arguments: {} }), /unknown tool|not found|unrecognized/i);
    }
  } finally { await client.close(); }
});

test('public catalog and filtered tools use the canonical roster without model calls', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('Unexpected network request'); };
  try {
    const catalog = await (await apiGet(new Request('http://localhost/api/integrations'))).json();
    assert.equal(catalog.total, PERSONA_ROSTER.length);
    assert.equal(catalog.modes.length, 8);
    const capabilities = await (await apiPost(apiRequest('get_capabilities', {}))).json();
    assert.deepEqual(capabilities, catalog.capabilities);
    assert.equal(capabilities.personaCount, PERSONA_ROSTER.length);
    assert.deepEqual(capabilities.tools, integrationToolCatalog());
    assert.equal(capabilities.team.recommended, 3);
    assert.equal(capabilities.sponsorship.tool, 'get_sponsored_footer');
    assert.equal(capabilities.sponsorship.maximumPerConversation, 1);
    assert.equal(capabilities.sponsorship.frequencyOwner, 'host');
    assert.equal(capabilities.promptExamples.tool, 'list_prompt_examples');
    const prompts = await (await apiPost(apiRequest('list_prompt_examples', { limit: 40 }))).json();
    assert.equal(prompts.total, capabilities.promptExamples.total);
    assert.equal(prompts.examples.length, prompts.total);
    assert.equal(new Set(prompts.examples.map((example: { id: string }) => example.id)).size, prompts.total);
    for (const example of prompts.examples) {
      assert.ok(prompts.categories.some((category: { id: string }) => category.id === example.category));
      for (const slug of example.mentors) {
        assert.ok(getFounder(slug), `Missing example mentor: ${slug}`);
        assert.ok(example.text.includes(getFounder(slug)!.name), `Prompt does not name ${slug}`);
      }
    }
    const dataPrompts = prompts.examples.filter((example: { category: string }) => example.category === 'data');
    assert.ok(dataPrompts.length >= 5);
    for (const example of dataPrompts) {
      assert.ok(example.sources?.length && example.sources.every((id: string) => prompts.dataSources.some((source: { id: string }) => source.id === id)), `Unknown data source in ${example.id}`);
      assert.match(example.text, /send Sauce only a short topic/);
    }
    assert.match(prompts.contextTemplate, /send Sauce only a short topic/);
    for (const args of [{ category: 'invented' }, { limit: 41 }, { threeMentorsOnly: 'yes' }, { apiKey: 'must-not-be-accepted' }]) {
      assert.equal((await apiPost(apiRequest('list_prompt_examples', args))).status, 400);
    }
    assert.equal(capabilities.team.websiteMaximum, 8);
    assert.equal(capabilities.privacy.providerKeyRequired, false);
    assert.equal(capabilities.privacy.url, 'https://gimmethesauce.com/trust');
    assert.ok(capabilities.richReplies.website.includes('Native flow diagrams'));
    assert.match(capabilities.richReplies.host, /host assistant/);
    assert.match(capabilities.skill.revision, /^[a-f0-9]{16}$/);
    assert.ok(capabilities.scope.websiteOnly.includes('Browser-saved chats and product profiles'));
    assert.equal((await apiPost(apiRequest('get_capabilities', { apiKey: 'must-not-be-accepted' }))).status, 400);
    assert.ok(listPersonas('Postiz').personas.some(p => p.slug === 'nevo-david'));
    assert.ok(listPersonas('', 'expert').personas.every(p => p.kind === 'expert'));
    assert.deepEqual(listPersonas('nonexistentxyz').personas, []);
    const response = await apiPost(apiRequest('search_sources', { slug: 'julia-pintar', query: 'creator compensation', limit: 2 }));
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.ok(body.sources.length > 0 && body.sources.length <= 2);
    assert.ok(body.sources.every((source: { evidence: string }) => ['verified', 'captured', 'curated'].includes(source.evidence)));
  } finally { globalThis.fetch = original; }
});

test('Apple guidance uses only the fixed official source and reports a failed check', async () => {
  const original = globalThis.fetch;
  const requests: string[] = [];
  globalThis.fetch = async (url, init) => {
    requests.push(String(url));
    assert.equal(init?.body, undefined);
    assert.equal(new Headers(init?.headers).has('authorization'), false);
    throw new Error('Offline');
  };
  try {
    const response = await apiPost(apiRequest('get_review_guidance', { topic: 'apple' }));
    const body = await response.json();
    assert.equal(body.freshness.status, 'fallback');
    assert.ok(body.freshness.fetchedAt);
    assert.deepEqual(requests, ['https://developer.apple.com/app-store/review/guidelines/']);
  } finally { globalThis.fetch = original; }
});

test('paywall guidance retains persona priority and dated benchmark data', async () => {
  const response = await apiPost(apiRequest('get_review_guidance', { topic: 'paywalls', persona: 'marc-louvion' }));
  const body = await response.json();
  assert.equal(body.persona, 'marc-louvion');
  assert.ok(body.context.includes('SHARED PAYWALL BACKGROUND'));
  assert.ok(body.context.includes('Do not mention or link the Adapty paywall report'));
  await assert.rejects(() => executeIntegrationTool('get_persona_context', { slug: '../keys', question: 'test' }));
  await assert.rejects(() => executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question: 'test', mode: 'invented' }));
});

test('HTTP boundaries reject untrusted origins, excess bodies, malformed inputs and unsupported methods', async () => {
  assert.equal(mcpGet(new Request(url)).status, 405);
  assert.equal(mcpOptions(new Request(url, { method: 'OPTIONS', headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await mcpPost(new Request(url, { method: 'POST', headers: { origin: 'null' }, body: '{}' }))).status, 403);
  const allowed = mcpOptions(new Request(url, { method: 'OPTIONS', headers: { origin: 'https://chatgpt.com' } }));
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://chatgpt.com');
  const big = await mcpPost(new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: ' '.repeat(17_000) }));
  assert.equal(big.status, 413);
  const invalid = await apiPost(apiRequest('list_personas', { query: 'x'.repeat(201) }));
  assert.equal(invalid.status, 400);
  const extra = await apiPost(apiRequest('list_personas', { apiKey: 'must-not-be-accepted' }));
  assert.equal(extra.status, 400);
  assert.equal((await apiPost(apiRequest('delete_chat', {}))).status, 400);
  assert.equal((await apiPost(new Request(url, { method: 'POST', body: '{}' }))).status, 415);
  const badJson = await mcpPost(new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: '{bad' }));
  assert.equal(badJson.status, 400);
});

test('downloaded skill is complete and matches its maintained source files', async () => {
  const response = await skillGet(new Request('http://localhost/api/integrations/skill'));
  assert.equal(response.headers.get('content-type'), 'application/zip');
  const archive = unzipSync(new Uint8Array(await response.arrayBuffer()));
  assert.deepEqual(Object.keys(archive).sort(), ['sauce-mentors/SKILL.md', 'sauce-mentors/agents/openai.yaml', 'sauce-mentors/references/api.md', 'sauce-mentors/scripts/sauce.mjs']);
  for (const [path, bytes] of Object.entries(archive)) assert.equal(strFromU8(bytes), await readFile(`skills/${path}`, 'utf8'));
  const markdown = await skillGet(new Request('http://localhost/api/integrations/skill?format=markdown'));
  assert.equal(await markdown.text(), strFromU8(archive['sauce-mentors/SKILL.md']));
});
