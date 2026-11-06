import 'server-only';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import type { ProviderId } from './provider-catalog';

// Explicit URLs avoid inheriting SDK endpoint overrides from the server environment.
const ENDPOINTS: Record<ProviderId, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com',
  deepseek: 'https://api.deepseek.com',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  grok: 'https://api.x.ai/v1',
};

/** Credentials may only reach the chosen provider. Never follow a credentialed redirect. */
export function providerFetch(provider: ProviderId): typeof fetch {
  const origin = new URL(ENDPOINTS[provider]).origin;
  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.origin !== origin || url.username || url.password) throw new Error('Unexpected provider destination.');
    return fetch(input, { ...init, cache: 'no-store', redirect: 'error' });
  };
}

export function openaiClient(provider: Exclude<ProviderId, 'anthropic'>, apiKey: string, maxRetries = 1) {
  return new OpenAI({ apiKey, baseURL: ENDPOINTS[provider], fetch: providerFetch(provider), maxRetries,
    // Never mix the app owner's organization, project or admin credential into a user's request.
    organization: null, project: null, adminAPIKey: null, logLevel: 'off' });
}

export function anthropicClient(apiKey: string, maxRetries = 1) {
  return new Anthropic({ apiKey, authToken: null, baseURL: ENDPOINTS.anthropic,
    fetch: providerFetch('anthropic'), maxRetries, logLevel: 'off' });
}
