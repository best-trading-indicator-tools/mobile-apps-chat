import { readFile, writeFile } from 'node:fs/promises';
import { integrationToolCatalog } from '../src/lib/integrations/tools';

const path = new URL('../skills/sauce-mentors/references/api.md', import.meta.url);
const start = '<!-- BEGIN GENERATED TOOL REFERENCE -->';
const end = '<!-- END GENERATED TOOL REFERENCE -->';
const source = await readFile(path, 'utf8');
const block = [start, ...integrationToolCatalog().map(tool => `### \`${tool.name}\`\n\n${tool.description}\n\nConnection: ${tool.endpoint}. Authentication: ${tool.authentication}. ${tool.readOnly ? 'Read-only.' : 'Writes only after the user requests the save.'}\n\n\`\`\`json\n${JSON.stringify(tool.inputSchema, null, 2)}\n\`\`\``), end].join('\n\n');
if (!source.includes(start) || !source.includes(end)) throw new Error('Missing integration reference markers.');
const next = source.slice(0, source.indexOf(start)) + block + source.slice(source.indexOf(end) + end.length);
if (process.argv.includes('--check')) {
  if (next !== source) throw new Error('Integration reference is stale. Run npm run integrations:sync and commit the updated skill.');
  console.log('Integration reference matches live tool schemas.');
} else {
  await writeFile(path, next);
  console.log('Updated the portable skill from the canonical tool registry.');
}
