import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { zipSync, strToU8 } from 'fflate';

export async function GET(request: Request) {
  const root = join(process.cwd(), 'skills/sauce-mentors');
  const skill = await readFile(join(root, 'SKILL.md'), 'utf8');
  if (new URL(request.url).searchParams.get('format') === 'markdown') {
    return new Response(skill, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
  }
  // Literal file paths let Next's file tracer include the complete downloadable skill.
  const [api, script, metadata] = await Promise.all([
    readFile(join(process.cwd(), 'skills/sauce-mentors/references/api.md'), 'utf8'),
    readFile(join(process.cwd(), 'skills/sauce-mentors/scripts/sauce.mjs'), 'utf8'),
    readFile(join(process.cwd(), 'skills/sauce-mentors/agents/openai.yaml'), 'utf8'),
  ]);
  const archive = zipSync({
    'sauce-mentors/SKILL.md': strToU8(skill),
    'sauce-mentors/references/api.md': strToU8(api),
    'sauce-mentors/scripts/sauce.mjs': strToU8(script),
    'sauce-mentors/agents/openai.yaml': strToU8(metadata),
  });
  return new Response(Buffer.from(archive), { headers: {
    'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="sauce-mentors.zip"',
    'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff',
  } });
}
