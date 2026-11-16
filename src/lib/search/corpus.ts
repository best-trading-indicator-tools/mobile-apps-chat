import { createHash } from 'node:crypto';
import { researchSections, isCore, followUp } from '../context-selection';
import { hasKnowledge, type KnowledgeDocument } from '../knowledge';

export type Passage = { id: string; slug: string; kind: 'persona' | 'note'; heading: string; text: string; document?: KnowledgeDocument };
export const contentId = (text: string) => createHash('sha256').update(text).digest('hex');
function split(text: string): string[] {
  // Keep complete tables, code and individual source paragraphs intact.
  if (/^\|/m.test(text) || text.includes('```') || text.length <= 2800) return [text];
  const out: string[] = []; let part = '';
  for (const paragraph of text.split(/\n\s*\n/)) {
    if (part && part.length + paragraph.length > 2800) { out.push(part); part = ''; }
    part += (part ? '\n\n' : '') + paragraph;
  }
  if (part) out.push(part);
  return out;
}
export function personaPassages(slug: string, persona: string, documents: KnowledgeDocument[]): Passage[] {
  const passages: Passage[] = [];
  // Automated follow-ups are already passages as library notes below.
  for (const section of researchSections(persona).filter(s => !isCore(s) && !followUp(s))) {
    for (const text of split(section.text)) passages.push({ slug, kind: 'persona', heading: section.heading, text,
      id: contentId(`${slug}\n${section.heading}\n${text}`) });
  }
  for (const document of documents.filter(hasKnowledge)) {
    const text = [document.summary, document.excerpt].filter(Boolean).join('\n');
    if (text) passages.push({ slug, kind: 'note', heading: document.title, text, document,
      // The principle flag is a ranking hint; leaving it out keeps existing vectors valid.
      id: contentId(`${slug}\n${JSON.stringify({ ...document, principle: undefined })}`) });
  }
  const seen = new Set<string>();
  return passages.filter(p => { const key = `${p.kind}:${p.text.toLowerCase().replace(/\s+/g, ' ').trim()}`; if (seen.has(key)) return false; seen.add(key); return true; });
}
export function embeddingText(passage: Passage): string {
  return `${passage.heading}\n${passage.document?.topics?.join(', ') || ''}\n${passage.text}`;
}
export type SearchIndex = { version: 1; model: string; dimensions: number; updatedAt: string; vectors: Record<string, number[]> };
