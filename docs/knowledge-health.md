# Knowledge health monitoring

Two private operational views track knowledge growth without a new analytics service or AI requests.

## Live measurements in Vercel

Open the Sauce project's **Logs**, select **Production**, and search for `sauce_knowledge_health`. Structured JSON entries include an event, duration in milliseconds, severity, outcome, numeric counts and counters since the last emitted entry.

| Event | Measures | Warning / critical |
| --- | --- | --- |
| `index_load` | First index file read, JSON parse and vector count per server instance | 250 / 1,000 ms |
| `corpus_prepare` | First preparation of a mentor's passages per instance | 50 / 150 ms |
| `hybrid_rank` | Actual local hybrid ranking, after the query vector is available | 50 / 150 ms |
| `query_vector` | Token reuse, cache or provider/budget wait | 2,000 / 10,000 ms |
| `hybrid_total` | Enabled hybrid retrieval, including initialization and vector wait | 2,500 / 12,000 ms |
| `web_context` | Website context preparation, including keyword fallback and shared research | 50 / 150 ms |
| `integration_context`, `integration_sources` | Shared MCP / HTTP / portable-skill retrieval functions | 50 / 150 ms |

These are separate measurements; do not sum overlapping events. Disabled hybrid search creates no hybrid events; keyword paths still report. An expected embedding fallback is labeled `fallback`, without logging the provider error. The index is still cached once per instance. Monitoring does not add a startup preload.

Production enables this automatically. Set `SAUCE_KNOWLEDGE_HEALTH=disabled` to turn it off, or `enabled` for a local smoke check. Other environments are quiet by default. Each event logs its first call, then every 100 healthy calls; slow/fallback/error events take priority. Each event is capped at one entry per 10 seconds per process. Counters preserve intervening slow/failure counts when a subsequent entry is emitted. A process that ends before that entry can lose those counters. These sampled logs are not a complete latency histogram or a fleet-wide p95.

No query text, chat messages, user identifiers, keys, hashes, retrieval tokens, source contents, URLs, headers or error strings are accepted by this logger. Fixed event names and numeric attributes are allowlisted. Logging failure cannot break retrieval. Retention follows the existing Vercel plan; no log drain or paid monitoring subscription is added.

## Private GitHub Actions report

Open **Actions → Knowledge health** in the private repository. Each run has a table in its **Summary** and a downloadable **knowledge-health** artifact containing `report.md` and `report.json`. Do not publish these artifacts or the repository link in the public app or skill.

- Runs daily at **06:43 UTC** (07:43 Paris in winter, 08:43 in summer) and on manual dispatch. It no longer runs after every knowledge-index update, to save Actions minutes; the daily run measures the day's changes. GitHub may delay scheduled jobs.
- Measures index bytes, generated knowledge/persona source bytes, public catalog source bytes, passage/vector/mentor counts, index loading, fresh-process module loading, passage preparation, memory and search timings across the whole roster.
- Exercises hybrid ranking, keyword selection, website context and both integration retrieval functions. Each mentor has three warmups and 20 measured iterations over up to three existing public benchmark scenarios. Integration timing includes both context and source lookup.
- Uses stored vectors as synthetic queries. No embeddings, answer-model calls, source refreshes or network requests are made by the benchmark child. No AI credentials are provided. Normal GitHub Actions usage/storage may still count against the repository's existing allowance.
- Keeps up to 90 snapshots from the last 90 days in a rolling history; each artifact is retained for 90 days. Compares the previous compatible run and, after three compatible runs, the median of up to seven recent runs. Node major, platform, architecture and protocol version must match. A failed history download makes the job fail after today's report is saved rather than pretending there is a baseline.
- Warnings appear as annotations and in the summary. Critical limits fail the monitoring job. GitHub failure notifications depend on your existing notification settings; there is no new email/Slack sender. This separate job does not block deployment.

Starting limits are in `src/lib/knowledge-health/report.ts`: index 50/100 MiB, generated knowledge+personas 10/25 MiB, public catalog 2/5 MiB; first index load 250/1,000 ms; module loading 2/5 seconds; all-mentor passage preparation 500/2,000 ms; hybrid/keyword p95 50/150 ms; website/integration p95 100/300 ms. The worst mentor's hybrid p95 has its own 50/150 ms limit so a larger founder library cannot hide in a fleet average. A doubling below a warning threshold also warns when the absolute increase is at least half that threshold and three comparable baseline runs exist.

These are initial guardrails, not measured capacity limits or promises of response time. CI timings reflect its runner, no concurrency, and Node/tsx module work. The first index read need not be a cold disk-cache read. Neither CI startup metric nor runtime index loading measures full platform cold start, HTTP latency, provider answer time or generated-answer quality. Public catalog bytes are uncompressed generated source, not the browser's compressed bundle. RSS covers the whole benchmark process. Review trends over multiple runs before changing storage; split indexes by mentor and load them on demand when the data warrants it.

## Local check

Run `npm run knowledge:health`. Outputs are ignored under `output/knowledge-health/`. Optionally pass `--previous /path/to/report.json` to compare a downloaded report. The command exits nonzero for critical limits or unavailable requested history, and preserves the report for inspection. An invalid supplied history fails validation. Nothing is committed automatically.

Monitoring changes no tool schemas, research access, portable skill behavior or public capabilities. The website and integrations keep their existing bounded selection and privacy boundaries.
