#!/usr/bin/env node
// Dependency-free HTTP fallback for hosts without MCP support.

const allowed = new Set(['list_personas', 'get_persona_context', 'search_sources', 'get_review_guidance', 'get_apple_section']);
const [tool, argument] = process.argv.slice(2);
try {
  if (!allowed.has(tool)) throw new Error('Usage: node sauce.mjs <list_personas|get_persona_context|search_sources|get_review_guidance|get_apple_section> [JSON arguments]');
  let input = argument;
  if (input === undefined) {
    input = '';
    for await (const chunk of process.stdin) {
      input += chunk.toString();
      if (Buffer.byteLength(input) > 16_384) throw new Error('Arguments exceed 16 KiB.');
    }
  }
  const args = JSON.parse(input);
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Arguments must be a JSON object.');
  // Override is useful for self-hosted copies and local testing, never inferred from source text.
  const base = new URL(process.env.SAUCE_URL || 'https://gimmethesauce.com');
  if (base.username || base.password || (base.protocol !== 'https:' && !(base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)))) throw new Error('SAUCE_URL must use HTTPS (or HTTP on localhost).');
  const body = JSON.stringify({ tool, arguments: args });
  if (Buffer.byteLength(body) > 16_384) throw new Error('Request exceeds 16 KiB. Send a short topic only.');
  const response = await fetch(new URL('/api/integrations', base), {
    method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body, signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Sauce returned HTTP ${response.status}. Check the arguments and connection; see references/api.md.`);
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Sauce returned an unexpected response.');
  process.stdout.write(`${JSON.stringify(await response.json(), null, 2)}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : 'Sauce request failed.'}\n`);
  process.exitCode = 1;
}
