# AGENTS.md — `@graphann/client` (TypeScript)

Usage guide for coding agents working with the GraphANN TypeScript SDK.
Every snippet below uses real method names and signatures from the
current source (`src/client.ts`, `src/types.ts`, `src/options.ts`,
`src/errors.ts`). Do not invent methods or fields not shown here.

## Install

```bash
npm install https://github.com/graphann/graphann-client-typescript/releases/download/v0.20.0/graphann-client-0.20.0.tgz
```

ESM-first with a CommonJS fallback. Runs on Node 20+, Deno, Bun,
Cloudflare Workers, and modern browsers. No runtime dependencies.

## Client construction and auth

```ts
import { Client } from "@graphann/client";

const client = new Client({
  baseUrl: "https://api.graphann.com", // required; trailing slash stripped
  apiKey: "ak_...",                    // sent as the X-API-Key header
  // nodeAdminToken: "...",            // sent as X-GraphANN-Admin-Token
  tenantId: "t_...",                   // default tenant for tenant-scoped calls
  timeout: 30_000,                     // ms, default 30000
  maxRetries: 3,                       // 408/429/502/503/504/network, default 3
});
```

`baseUrl` is the only required field. If `tenantId` is omitted on the
client, pass `{ tenantId }` in the per-call `RequestOptions`, or the call
throws (`tenantId is required`). Every method takes a final optional
`RequestOptions` argument: `{ signal?, tenantId?, timeout?, headers?,
bypassSingleflight?, bypassCache? }`.

## Create a tenant

```ts
const tenant = await client.createTenant({ name: "acme" });
// tenant: { id, name, created_at } (CreateTenantResponse, no updated_at)
// tenant.id is the tenant id used below as { tenantId: tenant.id }
// getTenant() returns Tenant (adds updated_at); listTenants() entries are
// TenantListEntry (add index_count and metadata; getTenant has neither)
```

## Create an index

```ts
const index = await client.createIndex({
  name: "docs",
  compression: "pq",   // "scalar" | "binary" | "pq" | "recompute" | ""
  approximate: true,
});
// index.id is the index id used by the document and search calls
```

A fresh index has dimension 0; the first ingest fixes the dimension.

## Ingest text documents

```ts
const res = await client.addDocuments(index.id!, [
  { text: "first chunk of text", metadata: { src: "manual" } },
  { id: "doc-2", text: "second", upsert: true },
]);
// res.added, res.index_id, res.chunk_ids (string[]),
// res.external_ids (present only on sharded ingest of id-less docs)
```

`addDocuments` accepts either a `Document[]` (shown above) or a full
`AddDocumentsRequest` (`{ documents, defer_save?, bulk? }`, shown in the
bulk section). The server embeds the `text` for you.

## Ingest precomputed vectors

Attach a `vector` to every document to skip server-side embedding. The
batch is all-or-nothing: either every document carries a non-empty
`vector`, or none does (mixed batches are rejected with a 400). Vector
length must match the index dimension once it is fixed.

```ts
await client.addDocuments(index.id!, [
  { id: "v-1", text: "label only", vector: [0.12, 0.04, /* ... */ -0.31] },
  { id: "v-2", text: "label only", vector: [0.55, -0.10, /* ... */ 0.02] },
]);
```

## Search

```ts
const out = await client.search({
  indexId: index.id!,
  query: "how do audit trails work?",
  k: 10,
});
for (const hit of out.results ?? []) {
  console.log(hit.id, hit.score, hit.text);
}
```

Vector search: pass `vector` (or `vector_b64`) instead of `query` (one of
the three is required, or `search()` throws). Filter with
`filter: { equals?, repo_ids?, exclude_external_ids?, metadata_filter? }`.

Rerank and `ef_search`:

```ts
const reranked = await client.search({
  indexId: index.id!,
  query: "audit trail requirements",
  k: 10,
  rerank: true,       // no-op unless the server has --reranker-url; needs `query`
  candidate_k: 50,    // first-stage pool fed to the reranker
  rerank_k: 10,       // results after rerank
  ef_search: 256,     // per-query HNSW beam width
});
for (const hit of reranked.results ?? []) {
  // hit.rerank_score is set only when the server actually reranked this entry;
  // when set, it drives the result ordering. hit.score is always the cosine.
  console.log(hit.id, hit.rerank_score ?? hit.score);
}
```

On a sharded deployment the response may also carry `partial`,
`shards_total`, `shards_ok`, and `degraded_shards`. These are undefined
on single-node and unsharded responses.

Context budget, `min_score`, `recency` and citations:

Answer-grounding options (each sent only when set):

- `context_budget` returns the passages of the `k`-result pool that fit a token budget (1 to 32768), with exact duplicates dropped. Each kept result gains `tokens` and, for a text query, `cite` (up to 2 best-matching sentences with UTF-8 byte offsets). The response gains `context`.
- `min_score` drops results below a score; `min_score_on` (`score` or `rerank_score`) is required with it. The response gains `answerable` (false when nothing reached the threshold) and `min_score_applied` (false when `rerank_score` was asked but the reranker did not run, so results are unfiltered).
- `recency` boosts fresh documents: `weight * 2^(-age/half_life)` is added to the score, where `age` comes from an RFC3339 string in the sidecar `field`. The response sets `recency_applied`.

Options the server refuses together (each row is a 400 from the server; wire names are shown):

| Option | Refused with | Rule |
|---|---|---|
| `context_budget` | `related_to` | not supported with related search |
| `context_budget` | `group_by` | cannot be combined |
| `context_budget` | `filter.omit_text` | needs passage text |
| `context_budget` | a sharded index | not supported on sharded indexes yet |
| `context_budget.tokens` | outside 1 to 32768 | must be between 1 and 32768 |
| `min_score_on` | no `min_score` | requires `min_score` |
| `min_score` | no `min_score_on`, or a value other than `score` or `rerank_score` | `min_score_on` must be `score` or `rerank_score`; `min_score` must be finite |
| `min_score_on: "score"` | `hybrid: true` | the hybrid order is RRF, not the order of `score`; use `rerank_score` with `rerank` |
| `min_score_on: "rerank_score"` | `rerank` not true | requires `rerank=true` |
| `min_score` | `related_to` | not supported with related search |
| `recency` | `related_to` | not supported with related search |
| `recency` | a sharded index | not supported on sharded indexes yet |
| `recency` | `search/batch` | not supported in a batch; the whole batch gets 400 |
| `recency` | `filter.omit_metadata` | `omit_metadata` cannot be combined with `recency` |
| `recency.half_life` | not a positive Go duration | for example `"720h"` |
| `recency.weight` | not a finite number above 0 | must be positive |
| `recency.field` | empty | required |
| `group_by` | a sharded index | not supported on sharded indexes yet |
| `filter.omit_metadata` | `group_by` | `chunk_count` is reported in the metadata |
| `search/batch` | a sharded index | send each query to `/search` |

The SDK throws `ValidationError` before it sends a request for `min_score_on` without `min_score`, `min_score` without a valid `min_score_on`, a non-finite `min_score`, and `context_budget.tokens` outside 1 to 32768. For a batch, the error names the query index. It does not check the other rows, which need server state.

`recency.half_life` is a Go `time.ParseDuration` string such as `"720h"` or `"90m"`; units are `ns`, `us`, `ms`, `s`, `m` and `h` (there is no day unit). `recency.field` is a key of the document's metadata (the sidecar metadata you ingest) whose value is an RFC3339 timestamp such as `"2026-11-03T00:00:00Z"`. A row whose field is missing or not RFC3339 keeps its score.

`context` (response, set with `context_budget`) has `token_count_source` (`local_tokenizer`, `byte_bound` or `mixed`), `budget`, `tokens_used` (at most `budget`), `candidates` (the pool size), `dropped_duplicates` and `dropped_over_budget`.

Limits: a request with `context_budget` or `recency` skips the server's result cache. The `tokens` counts come from the server's tokenizer (`context.token_count_source` says which), not from your model, so leave headroom.

Compatibility: an older server returns 400 for an option it does not know, because it decodes requests with `DisallowUnknownFields`. The SDKs do not send unset options. The options below need server v4.151.81 or later, the first tag that contains `bb69c00c`.

```ts
const res = await client.search({
  indexId: index.id!,
  query: "refund policy",
  k: 20,
  context_budget: { tokens: 2000 },
  min_score: 0.35,
  min_score_on: "score",
  recency: { field: "published_at", half_life: "720h", weight: 0.05 },
});
if (res.answerable === false) {
  // nothing relevant by this measure: do not answer from this index
}
for (const hit of res.results ?? []) {
  for (const c of hit.cite ?? []) console.log(hit.id, hit.tokens, c.text, c.start, c.end);
}
```

### Per-index chunker and reranker

Set them on `CreateIndexRequest` at create, or change them with `UpdateIndexRequest`. Setting `chunker_url` or `reranker_url` to `""` clears that whole group. `*_api_key_env` is the NAME of an environment variable on the server, never the key. `chunker_timeout_ms` (milliseconds, 0 = 10000, max 120000) and `chunker_max_chunks` (0 = 2000, max 100000) bound one chunker call. Index create is admin-only, and changing these fields on update needs the admin role. Operators should set the server flag `--embedding-key-env-allowlist` to limit which env vars a caller can name. A chunker endpoint built from the exported `ExternalChunkerRequest` and `ExternalChunkerResponse` types must authenticate the server's key and must not trust the request body.

```ts
const index = await client.createIndex({
  name: "docs",
  chunker_url: "https://chunker.internal/split",
  chunker_api_key_env: "CHUNKER_KEY", // env var NAME on the server
  chunker_timeout_ms: 5000,
});
```

### Orphan sweep: stale files

The orphan sweep also removes stale `.part` and `.tmp.<digits>` files that are at least 24 h old. The server default is on; pass `stale_files=false` to skip it. Call `client.cleanupOrphans("", false, { staleFiles: false })` to skip it. The result `stale_files` has `removed`, `freed_bytes`, `failed`, `protected` and `error`.

## Bulk ingest with defer_save / bulk, then flush

`defer_save: true` skips the per-batch save; the data stays in memory and
is still searchable. `bulk: true` also defers the per-node HNSW insert
(graph built once at flush) and is NOT searchable until built — though
the first search transparently triggers the pending build. Persist with
`flushIndex`.

```ts
for (const batch of batches) {
  await client.addDocuments(index.id!, { documents: batch, bulk: true });
}
const flush = await client.flushIndex(index.id!); // { flushed: boolean }
```

`rebuildGraph(indexId)` rebuilds the delta-HNSW graph for indexes
ingested before the neighbor-selection fix; returns
`{ rebuilt, chunks, wall_ms }`.

## API keys

The created key's secret is returned ONCE as `plaintext` and is never
re-readable. Store it on creation.

```ts
const created = await client.createAPIKey({ name: "ci-runner", user_id: "u_1", role: "admin" });
// created: { id, name, user_id?, plaintext, created_at }
const secret = created.plaintext; // store it now: the only time you can read it. Do not print it

const { api_keys } = await client.listAPIKeys();
// each item: { id, user_id?, name, created_at, last_used_at? } — no secret

await client.revokeAPIKey(created.id);

// Revoke every key of a user and remove the user record. 404 when the tenant has neither.
await client.deleteUser("t_acme", "u_1");
```

The server requires `name` and `user_id` on creation, and `role` when
`user_id` names no existing user. The list wrapper key is `api_keys`
(not `keys`); list items never include the secret.

## Error handling

All thrown errors extend `GraphANNError`. Branch with `instanceof`:

```ts
import {
  GraphANNError, ValidationError, AuthenticationError, AuthorizationError,
  NotFoundError, ConflictError, PayloadTooLargeError, RateLimitError,
  ServerError, NetworkError,
} from "@graphann/client";

try {
  await client.search({ indexId: index.id!, query: "..." });
} catch (err) {
  if (err instanceof RateLimitError) {
    // err.retryAfter holds the server-requested delay in ms
  } else if (err instanceof AuthenticationError) {
    // refresh or fix the API key
  } else if (err instanceof GraphANNError) {
    console.error(err.code, err.message);
  } else {
    throw err;
  }
}
```

Status mapping: 400 `ValidationError`, 401 `AuthenticationError`, 403
`AuthorizationError`, 404 `NotFoundError`, 409 `ConflictError`, 413
`PayloadTooLargeError`, 429 `RateLimitError`, 5xx `ServerError`,
transport/abort `NetworkError`. `compactIndex` and `rebuildGraph` return
409 (`ConflictError`) when an operation is already in progress.

## Key gotchas

- The created API key `plaintext` is returned ONCE. There is no endpoint
  to read it again; persist it at creation time.
- The server caps a single request body at 16 MB. For precomputed-vector
  ingest that is roughly 1700 documents per batch; split larger sets and
  ingest in multiple `addDocuments` calls.
- `bulk: true` data is not searchable until the graph is built. The first
  search triggers the pending build, but call `flushIndex` to persist and
  build explicitly when you control timing.
- `getChunk(indexId, chunkId)` accepts the integer chunk ID or a UUID from
  the ingest `chunk_ids`. A UUID stops working after compaction: the server
  then answers 404 (`NotFoundError`). The response `chunk_id` is always the
  integer ID. `deleteChunks` accepts integer IDs only.
  On a sharded index a UUID can also answer 404 when another node holds the
  chunk. Servers before v4.174.24 answer 400 to a UUID.
- `deleteChunks(indexId, chunkIds)` takes a non-empty `number[]` and posts
  the ids in the request body; the path component is hardcoded to
  `.../chunks/0` (the server reads the ids from the body, not the path).
- Cancellation: pass `{ signal }` from an `AbortController`. The signal
  also covers waits between retries; aborting in flight surfaces a
  `NetworkError`.
- `listDocuments(...)` returns an async iterator (`Paginator`); iterate
  with `for await` over `{ items, nextCursor }` pages.
