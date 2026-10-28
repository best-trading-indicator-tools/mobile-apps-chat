// Public provider metadata shared by the settings UI and server allowlist.
// Model IDs and capabilities checked against provider docs on 2026-10-28.
export type ProviderId = "anthropic" | "openai" | "deepseek" | "gemini" | "grok";
export const PROVIDER_ORDER: ProviderId[] = ["anthropic", "openai", "deepseek", "gemini", "grok"];

export const PROVIDERS: Record<ProviderId, {
  label: string; keyHint: string; keyUrl: string; note: string; preferred: string[];
}> = {
  anthropic: {
    label: "Claude", keyHint: "sk-ant-api03-…", keyUrl: "https://platform.claude.com/settings/keys", note: "Pictures & sampled video reviews",
    preferred: ["claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-opus-4-8"],
  },
  openai: {
    label: "OpenAI", keyHint: "sk-proj-…", keyUrl: "https://platform.openai.com/api-keys", note: "GPT flagship models",
    preferred: ["gpt-6-astra", "gpt-6.1-sol", "gpt-6-sol", "gpt-5.6-sol", "gpt-5.6", "gpt-5.5", "gpt-5.2", "gpt-5.1", "gpt-5"],
  },
  deepseek: {
    label: "DeepSeek", keyHint: "sk-…", keyUrl: "https://platform.deepseek.com/api_keys", note: "Use Flash for pictures & video frames",
    preferred: ["deepseek-v4-pro", "deepseek-flash", "deepseek-v4-flash", "deepseek-reasoner", "deepseek-chat"],
  },
  gemini: {
    label: "Gemini", keyHint: "AIza…", keyUrl: "https://aistudio.google.com/apikey", note: "Google AI Studio key · pictures & video frames",
    preferred: ["gemini-4-argon", "gemini-3.8-flash", "gemini-3.1-pro-preview", "gemini-3.6-flash", "gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash", "gemini-2.5-flash-lite"],
  },
  grok: {
    label: "Grok", keyHint: "xai-…", keyUrl: "https://console.x.ai/", note: "xAI API key · pictures & video frames",
    preferred: ["grok-4.7"],
  },
};

export function isProvider(p: unknown): p is ProviderId {
  return typeof p === "string" && PROVIDER_ORDER.includes(p as ProviderId);
}
