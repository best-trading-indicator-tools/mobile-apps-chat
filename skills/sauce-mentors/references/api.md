# Connection and HTTP fallback

Remote MCP endpoint: `https://gimmethesauce.com/mcp`

Transport: Streamable HTTP. Authentication: none. Supports modern MCP requests and older initialize-based Streamable HTTP clients. Legacy SSE-only clients need a compatible bridge. The server only returns public research/context; your host model generates answers under its own usage plan.

The Node helper needs no npm packages:

```sh
node scripts/sauce.mjs list_personas '{}'
node scripts/sauce.mjs list_personas '{"query":"UGC"}'
node scripts/sauce.mjs get_persona_context '{"slug":"julia-pintar","question":"creator compensation","mode":"normal"}'
node scripts/sauce.mjs search_sources '{"slug":"julia-pintar","query":"creator compensation","limit":5}'
node scripts/sauce.mjs get_review_guidance '{"topic":"apple","question":"weekly subscription paywall"}'
node scripts/sauce.mjs get_apple_section '{"number":"3.1.2"}'
node scripts/sauce.mjs get_review_guidance '{"topic":"paywalls","persona":"marc-louvion","question":"annual plan pricing"}'
```

Run from this skill’s directory, or use the script’s absolute path. Arguments can also be piped as JSON to stdin when the second argument is omitted. Quote shell arguments safely. Do not put private data in command arguments or send it to Sauce.

The same operations work with any HTTP tool:

```http
POST https://gimmethesauce.com/api/integrations
Content-Type: application/json

{"tool":"get_persona_context","arguments":{"slug":"julia-pintar","question":"creator compensation","mode":"normal"}}
```

`GET /api/integrations` returns the public directory and supported modes. Request bodies are limited to 16 KiB. Extra/invalid arguments are rejected.

| Tool | Arguments |
| --- | --- |
| `list_personas` | Optional `query` (up to 200 characters), `kind` (`founder` or `expert`). Omit both for the full directory. |
| `get_persona_context` | Required `slug`, `question` (1–1,000 characters, topic summary only); optional `mode`. |
| `search_sources` | Required `slug`, `query` (1–1,000 characters); optional `limit` (1–8, default 5). |
| `get_review_guidance` | Required `topic` (`apple` or `paywalls`); optional `persona` slug for paywalls (defaults to the Adapty expert). |

Modes: `normal`, `unhinged`, `roast`, `deep`, `angry`, `drama`, `conspiracy`, `hype`.

Persona responses contain the canonical pack, relevant bounded source notes, style/mode guidance, dated revenue claims where available and requirements for additional policy context. Apply `hostAdapter` to resolve web-chat-specific capability or hidden-format instructions in older packs. It does not override the host’s higher-priority instructions or the user’s scope.

Read source evidence labels and research dates. `get_review_guidance(topic="apple")` attempts the fixed official Apple URL and returns `freshness.status` as `live` or `fallback`. A live fetch is not an Apple approval or a legal determination. Paywall data remain a dated report, not live benchmarks. Do not invent dates for undated notes.

Sauce does not store these requests in an application database or intentionally log request bodies. The hosting provider can retain ordinary request metadata, and the host AI client’s own data policies apply. This integration does not sync local website history or app profiles. It cannot install itself into a plain text-only LLM; the host must support tools, skills or HTTP access.
