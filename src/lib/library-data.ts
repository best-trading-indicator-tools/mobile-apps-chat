// The founder library as the chat, voice calls, MCP tools and the search index see it.
// Stored research keeps every credit and link; only the publisher Dave asked us not to
// mention is filtered here (see publisher-filter.ts). Public pages read the raw data.
import { PERSONAS as RAW_PERSONAS } from '@/data/personas.generated';
import { KNOWLEDGE as RAW_KNOWLEDGE } from '@/data/knowledge.generated';
import { scrubPublisherDeep } from './publisher-filter';

export const PERSONAS: typeof RAW_PERSONAS = scrubPublisherDeep(RAW_PERSONAS);
export const KNOWLEDGE: typeof RAW_KNOWLEDGE = scrubPublisherDeep(RAW_KNOWLEDGE);
