import test from 'node:test';
import assert from 'node:assert/strict';
import { mcpClientLabel, mcpRequestInfo } from '../src/lib/usage-server';

test('MCP client names map to fixed labels and never pass through raw', () => {
  assert.equal(mcpClientLabel('claude-ai'), 'claude');
  assert.equal(mcpClientLabel('claude-code'), 'claude-code');
  assert.equal(mcpClientLabel('openai-mcp'), 'chatgpt');
  assert.equal(mcpClientLabel('codex-mcp-client'), 'codex');
  assert.equal(mcpClientLabel('cursor-vscode'), 'cursor');
  assert.equal(mcpClientLabel('Visual Studio Code'), 'vscode');
  assert.equal(mcpClientLabel('my private tool <script>'), 'other');
  assert.equal(mcpClientLabel(undefined), 'other');
});

const post = (body: unknown) => {
  const text = JSON.stringify(body);
  return new Request('http://localhost/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': String(text.length) }, body: text });
};

test('initialize yields the client label, tools/call yields known tool names, and the body stays readable', async () => {
  const known = { find_mentors: {}, search_sources: {} };
  const init = post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { clientInfo: { name: 'claude-ai', version: '1' } } });
  assert.deepEqual(await mcpRequestInfo(init, known), { tools: [], client: 'claude' });
  assert.equal((await init.json()).method, 'initialize');
  const batch = post([{ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'find_mentors' } }, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'unknown_tool' } }]);
  assert.deepEqual(await mcpRequestInfo(batch, known), { tools: ['find_mentors'] });
});
