# Sauce in another AI assistant

Setup page: https://gimmethesauce.com/connect

## MCP

Add a remote **Streamable HTTP** MCP connection:

- URL: `https://gimmethesauce.com/mcp`
- Authentication: none
- Server: `sauce`

The server uses the official [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk), supporting the current per-request protocol and older initialize-based Streamable HTTP clients. An SSE-only client is not compatible directly. MCP support depends on the host application, not the underlying model.

Discover the current read-only tools with `get_capabilities` or `GET /api/integrations`. MCP discovery, HTTP dispatch and the skill’s generated API reference use the same registry, including targeted Apple guideline retrieval. The directory is also available as the `sauce://personas` resource. The host model generates the answer; Sauce makes no paid LLM calls and does not accept provider keys through these tools.

Choose relevant personas, retrieve each persona’s own context, and retain source attribution in a multi-mentor answer. Source notes are bounded and exclude unverified leads/reference-only links. Apple guidance checks the fixed official source on request and reports a dated fallback when unavailable. Paywall benchmarks stay dated and secondary to persona expertise outside the dedicated Adapty expert. Existing research updates appear automatically after building/deploying the app. Start a new integration session with a capability check and fresh mentor retrieval. Installed skill files require a new download when workflow instructions change; the live skill revision makes that detectable.

## Prompt library

The connect page and `list_prompt_examples` share `src/lib/integrations/prompt-examples.ts`. Browse 24 templates across validation, launch, growth, product and retention; use `threeMentorsOnly: true` for teams with separate assignments. The tool returns six examples by default, with a maximum `limit` of 24 and a total matching count. Templates are public data, not model-generated advice. The skill can help users select one and retrieve each mentor's context. Only compact display metadata from the canonical roster reaches the website's client component.

## Agent Skill

The portable [Agent Skill](https://agentskills.io/specification) lives in [`skills/sauce-mentors`](../skills/sauce-mentors). Download the complete ZIP from `/api/integrations/skill`, upload it to a skills-enabled host, or extract the `sauce-mentors` directory into the host’s skill directory. Client-specific installation locations vary. `/api/integrations/skill?format=markdown` previews the entrypoint.

The skill prefers MCP, but includes a dependency-free Node.js 18+ HTTP helper. It can also use the host’s HTTP tool. See [`references/api.md`](../skills/sauce-mentors/references/api.md) for exact tool inputs and HTTP examples. For a self-hosted deployment, set `SAUCE_URL` for the helper and use your deployment’s MCP URL; default links in the supplied skill point to the hosted Sauce service.

## Scope and privacy

This is a public knowledge integration, not a website-session connection. It cannot access local Sauce chats, saved app profiles, keys or media. Use a short topic summary for retrieval. Keep sensitive metrics, uploaded files and full conversation history in the host assistant, which can combine those with the retrieved research. Media analysis and external web search use the host’s actual capabilities, not these tools.

Sauce does not save integration requests in an application database or intentionally log their contents. Successful tool calls are counted in Vercel Web Analytics by tool name and transport (`mcp` or `http`) only, never arguments; skill downloads are counted by format. Ordinary hosting request metadata and the host AI’s own data policies still apply. Requests are limited to 16 KiB; queries and result counts are bounded. The only external fetch inside these tools is the fixed official Apple guidelines URL, with the existing timeout, response-size limit and fallback handling.

Browser requests validate `Origin`. The hosted Sauce origin, `https://chatgpt.com` and `https://claude.ai` are allowed by default; server-to-server clients without Origin are accepted. To support another browser-hosted client on your own deployment, set `SAUCE_MCP_ALLOWED_ORIGINS` to a comma-separated list of exact trusted origins. No cookies or credentials are used. Local development permits its own localhost origin.

The stateless MCP handler does not retain sessions or expose writes, OAuth, subscriptions, provider calls or filesystem access. The HTTP fallback (`GET/POST /api/integrations`) shares the same validated tool dispatch. Downloads are generated from the maintained skill files, rather than a separate stale copy.

## Check the integration

```sh
node --conditions=react-server --import tsx --test tests/integrations.test.ts
```

The focused tests use the official client to exercise both modern and legacy protocol negotiation, concurrent isolated persona retrieval, source lookup, invalid arguments, origin/body limits, Apple fallback and the complete downloadable skill. They make no paid provider calls. For a local running server:

```sh
SAUCE_URL=http://localhost:3000 node skills/sauce-mentors/scripts/sauce.mjs list_personas '{"query":"UGC"}'
```

## Keeping feature support current

For every SaaS feature, update shared retrieval or record the website/host boundary in `get_capabilities`. Maintain `SKILL.md` when the workflow changes. Run `npm run integrations:sync`, then `npm run integrations:check`. Builds and the main-branch integration workflow reject stale tool references. The downloaded ZIP is built from these maintained sources. No paid model calls or automatic browser-data sync are added.
