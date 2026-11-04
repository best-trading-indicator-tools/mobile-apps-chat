import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SearchIndex } from './corpus';
import { startKnowledgeTiming } from '../knowledge-health/runtime';

export function createIndexReader(read = () => readFileSync(join(process.cwd(), 'content/search/index.json'), 'utf8')) {
  let index: SearchIndex | undefined;
  return () => {
    if (index) return index;
    const finish = startKnowledgeTiming('index_load');
    try {
      const raw = read();
      index = JSON.parse(raw) as SearchIndex;
      finish('ok', { bytes: Buffer.byteLength(raw), vectors: Object.keys(index.vectors || {}).length });
      return index;
    } catch { finish('error'); return undefined; }
  };
}
export const searchIndex = createIndexReader();
