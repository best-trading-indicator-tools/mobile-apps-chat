import 'server-only';
import { McpServer } from '@modelcontextprotocol/server';
import { listPersonas } from './catalog';
import { INTEGRATION_INSTRUCTIONS, listSchema, personaSchema, sourcesSchema, guidanceSchema, sectionSchema, appleSection,
  personaContext, searchSources, reviewGuidance } from './context';

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const result = (data: object) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data) }] });

export function createSauceMcpServer() {
  const server = new McpServer({ name: 'sauce', title: 'Sauce founder mentors', version: '1.0.0', websiteUrl: 'https://gimmethesauce.com/connect' }, { instructions: INTEGRATION_INSTRUCTIONS });
  server.registerTool('list_personas', {
    title: 'Find Sauce personas', description: 'List founder and expert personas with their expertise and products. Optional query matches all supplied words. Omit the query to browse the full roster; choose by problem fit.',
    inputSchema: listSchema, annotations,
  }, async input => result(listPersonas(input.query, input.kind)));
  server.registerTool('get_persona_context', {
    title: 'Get a persona’s research and voice', description: 'Call once per mentor per conversation and reuse the result. Retrieve a selected AI persona’s knowledge pack, documented voice, mode and relevant sourced notes. The host LLM answers using this context. Send only a short research topic, not secrets or private app metrics. Fetch policy/benchmark guidance when relevant.',
    inputSchema: personaSchema, annotations,
  }, async input => result(personaContext(input)));
  server.registerTool('search_sources', {
    title: 'Find sourced examples', description: 'Search one persona’s indexed public research notes for relevant examples. Returns exact source links, evidence labels and dates. Does not browse the web or watch videos.',
    inputSchema: sourcesSchema, annotations,
  }, async input => result(searchSources(input)));
  server.registerTool('get_review_guidance', {
    title: 'Get Apple or paywall guidance', description: 'Pass question (a short topic) to receive only the relevant parts. Call apple only for App Store app topics. For apple: check current official Apple review guidelines, with explicit dated fallback if unavailable. For paywalls: retrieve dated iOS subscription benchmarks, adapted to the selected persona. Only the fixed official Apple URL is fetched.',
    inputSchema: guidanceSchema, annotations: { ...annotations, openWorldHint: true },
  }, async (input, context) => result(await reviewGuidance(input, context.mcpReq.signal)));
  server.registerTool('get_apple_section', {
    title: 'Read one Apple guideline in full', description: 'Return the full official text of one App Review guideline section and its subsections, for example 3.1.2, when get_review_guidance only summarized it.',
    inputSchema: sectionSchema, annotations: { ...annotations, openWorldHint: true },
  }, async (input, context) => result(await appleSection(input, context.mcpReq.signal)));
  server.registerResource('personas', 'sauce://personas', { title: 'Sauce persona directory', mimeType: 'application/json' }, async uri => ({ contents: [{ uri: uri.href, text: JSON.stringify(listPersonas()) }] }));
  return server;
}
