import type { ProviderId } from './provider-catalog';

// Server-owned routing for small background tasks. Never changes mentor models,
// and a missing helper does not silently retry on an expensive answer model.
export function utilityModel(provider: ProviderId, selected: string): string {
  if (provider === 'openai') return 'gpt-6-luna';
  if (provider === 'gemini') return 'gemini-2.5-flash-lite';
  if (provider === 'deepseek') return 'deepseek-flash';
  if (provider === 'anthropic') return 'claude-sonnet-5-5';
  return selected;
}
