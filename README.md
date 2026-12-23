# `@graphann/client`

Official TypeScript client SDK for the [GraphANN](https://graphann.com)
vector database.

- ESM-first with CommonJS fallback, full type declarations.
- Runs on Node 20+, Deno, Bun, Cloudflare Workers, and modern browsers.
- Zero runtime dependencies — uses native `fetch`, `AbortController`,
  `CompressionStream`.
- Tree-shakable, side-effect free.
- Built-in retry, single-flight coalescing, optional LRU + TTL cache,
  cursor pagination as `AsyncIterable`, optional metrics hook.

## Install

Install the built package from the GitHub release:

```bash
npm install https://github.com/graphann/graphann-client-typescript/releases/download/v0.21.0/graphann-client-0.21.0.tgz
```

## Quickstart

```ts
import { Client, GraphANNError, RateLimitError } from "@graphann/client";

const client = new Client({
  baseUrl: "https://api.graphann.com",
  apiKey: "ak_...",
  tenantId: "t_...",
  timeout: 30_000,
  maxRetries: 3,
});

// Health
const health = await client.health();

// Search
const results = await client.search({
  indexId: "i_...",
  query: "hello",
  k: 10,
});

// Optional cross-encoder reranking. No-op against servers without
// a `--reranker-url` configured; safe to set unconditionally.
const reranked = await client.search({
  indexId: "i_...",
  query: "what does the standard say about audit trails?",
  k: 10,
  rerank: true,        // opt in per query
  candidate_k: 50,     // HNSW pool fed to reranker (default max(4*k, 50))
  rerank_k: 10,        // post-rerank result count (default k)
});
for (const hit of reranked.results ?? []) {
  // hit.score is always the cosine similarity. hit.rerank_score is
  // defined only when the server actually reranked this entry — and
  // when set, it drives the result ordering.
  if (hit.rerank_score !== undefined) {
    console.log(`${hit.id}: rerank=${hit.rerank_score.toFixed(3)} cosine=${hit.score?.toFixed(3)}`);
  } else {
    console.log(`${hit.id}: cosine=${hit.score?.toFixed(3)}`);
  }
}

// listDocuments(args: ListDocumentsOptions, opts?: RequestOptions)
// Cursor pagination takes an options object and yields pages with `items`.
for await (const page of client.listDocuments({ indexId: "i_..." })) {
  for (const doc of page.items) {
    console.log(doc.id);
  }
}

// Cancellation via AbortController
const ctrl = new AbortController();
setTimeout(() => ctrl.abort(), 5_000);
const r = await client.search({ indexId: "i_...", query: "..." }, { signal: ctrl.signal });
```

A complete end-to-end example lives in
[`examples/quickstart.ts`](./examples/quickstart.ts):

```bash
GRAPHANN_BASE_URL=http://localhost:38888 \
GRAPHANN_ADMIN_KEY=<node admin token> \
npx tsx examples/quickstart.ts
```

Set `GRAPHANN_ADMIN_KEY` when the server requires the node admin token to
create a tenant. This is the case with `--strict-auth`, or when an admin token
is configured and any tenant has a key. The example creates the tenant
with the token, mints a tenant key and then uses only that key. It ignores the
token when you set both `GRAPHANN_TENANT_ID` and `GRAPHANN_API_KEY`.

The node admin token passes every tenant check on the node, so it reads and
changes the data of all tenants. Keep it with the operator, and give
applications a tenant key. The server answers 401 to a wrong token.

## Configuration

```ts
new Client({
  baseUrl: "https://api.graphann.com",
  apiKey: "ak_...",       // X-API-Key header
  // nodeAdminToken: "...", // X-GraphANN-Admin-Token header (admin routes)
  tenantId: "t_...",       // Default tenant for tenant-scoped methods
  timeout: 30_000,         // ms — per-request timeout
  maxRetries: 3,           // 0 disables retries
  initialBackoff: 250,     // ms — first backoff window
  maxBackoff: 15_000,      // ms — exp backoff cap
  gzipThreshold: 0,        // disabled; opt in only with server/proxy gzip decoding
  userAgent: "my-app/1.0", // appended to the SDK UA
  singleflight: true,      // collapse concurrent identical reads
  cache: false,            // LRU + TTL cache (off by default)
  cacheSize: 256,
  cacheTTL: 30_000,        // ms
  metricsHook: (name, value, labels) => { /* ... */ },
});
```

### Per-request overrides

Every method accepts a final `RequestOptions` argument:

```ts
type RequestOptions = {
  signal?: AbortSignal;
  tenantId?: string;
  timeout?: number;
  bypassSingleflight?: boolean;
  bypassCache?: boolean;
  headers?: Record<string, string>;
};
```

## Listing documents

A `for await` loop is enough when an error can end the listing. The loop below also continues after an error.

```ts
import { RateLimitError, ServerError } from "@graphann/client";

const pages = client.listDocuments({ indexId: "i_...", prefix: "notes/" })[Symbol.asyncIterator]();
for (;;) {
  try {
    const { done, value: page } = await pages.next();
    if (done) break;
    if (page.shards?.partial) console.warn("missing for now:", page.shards.degraded_shards);
    for (const doc of page.items) console.log(doc.id);
  } catch (err) {
    const retryAfter =
      err instanceof RateLimitError || err instanceof ServerError ? err.retryAfter : null;
    if (retryAfter === null || (err as RateLimitError).code === "quota_exceeded") throw err;
    await new Promise((resolve) => setTimeout(resolve, retryAfter));
    // the next pages.next() repeats the same cursor
  }
}
```

- **End.** Only an absent `nextCursor` (`null`) ends a listing. A page can be short or empty before that. The cursor is opaque: do not build one from an external ID.
- **Partial pages.** `page.shards` is the shard status of the page. It is absent for an index with one shard. `partial` is true when a shard did not answer. The documents of the missing shard come on a later page, possibly after higher IDs. A listing that reaches its end is complete.
- **Repeats.** After a partial page the server can send an ID again. The iterator drops it. It holds no IDs before the first partial page. After it, the memory grows with the number of IDs that the listing returns.
- **429 and 503.** The client waits for `Retry-After` and repeats the same cursor, up to its retry limit. After that `next()` rejects with `RateLimitError` or `ServerError`. `details` of a 503 can hold the shard status. Call `next()` again on the same iterator to repeat the same cursor. A new `for await` loop starts from the beginning.
- **Server upgrade.** Start a listing again if it ran during a server upgrade. An older node can end it early without an error. If the client uses `cache: true`, pass `bypassCache: true` to that second listing.
- **Server version.** The merged listing needs server v4.174.43 or later. An older server lists only the shard of the node that answers, and it sends no shard status.

## Error handling

All thrown values extend `GraphANNError`. Branch with `instanceof`:

```ts
import {
  AuthenticationError, AuthorizationError, ConflictError, GraphANNError,
  NetworkError, NotFoundError, PayloadTooLargeError, RateLimitError,
  ServerError, ValidationError,
} from "@graphann/client";

try {
  await client.search({ indexId: "i_x", query: "..." });
} catch (err) {
  if (err instanceof RateLimitError) {
    console.warn("Slow down. Retry after ms:", err.retryAfter);
  } else if (err instanceof AuthenticationError) {
    // refresh API key, etc.
  } else if (err instanceof GraphANNError) {
    console.error("GraphANN error", err.code, err.message);
  } else {
    throw err;
  }
}
```

Status mapping:

| Status | Class                  |
|--------|------------------------|
| 400    | `ValidationError`      |
| 401    | `AuthenticationError`  |
| 403    | `AuthorizationError`   |
| 404    | `NotFoundError`        |
| 409    | `ConflictError`        |
| 413    | `PayloadTooLargeError` |
| 429    | `RateLimitError`       |
| 5xx (including 507 `insufficient_storage` on a tenant over its quota) | `ServerError` |
| transport / abort | `NetworkError` |

## API surface

| Group     | Methods |
|-----------|---------|
| Health    | `health`, `ready` |
| Tenants   | `listTenants`, `createTenant`, `getTenant`, `deleteTenant`, `getTenantQuota`, `updateTenantQuota` |
| Indexes   | `listIndexes`, `createIndex`, `getIndex`, `deleteIndex`, `updateIndex`, `getIndexStatus`, `compactIndex`, `clearIndex`, `flushIndex`, `rebuildGraph`, `getLiveStats`, `compactAllIndexes` |
| Documents | `addDocuments`, `importDocuments`, `listDocuments` (async iterator), `getDocument`, `deleteDocument`, `bulkDeleteDocuments`, `bulkDeleteByExternalIds`, `cleanupOrphans`, `getChunk`, `deleteChunk`, `deleteChunks` (deprecated), `getPendingStatus`, `processPending`, `clearPending`, `runIndexGC`, `runAdminGC` |
| Search    | `search` (text via `query`, vector via `vector`, related via `related_to`/`hops`/`fanout`/`novel_only`/`diversity`), `batchSearch`, `multiSearch` |
| Jobs      | `switchEmbeddingModel`, `getJob`, `listJobs`, `listClusterJobs` |
| Cluster   | `getClusterNodes`, `getClusterShards`, `getClusterHealth` |
| LLM       | `getLLMSettings`, `updateLLMSettings`, `deleteLLMSettings` |
| API keys  | `createAPIKey`, `listAPIKeys`, `revokeAPIKey`, `deleteUser` |
| Org sync  | `syncDocuments`, `listSharedIndexes`, `listUserIndexes`, `upsertResource` |
| Backups   | `createBackup`, `listBackups`, `restoreBackup` (optional restored-index `name` and `apply_later_deletes`), `deleteBackup` |
| Admin     | `getEmbedSpaceAdmin`, `getAPIKeyStatus`, `listAllBackups` (keyset `next_cursor`), `getBackupStatus`, `getLicenseStatus`, `getLicenseAudit` |

## Performance

- **Single-flight coalescing**: concurrent calls with identical method,
  path, query and body share one in-flight request. On by default for
  idempotent (safe) methods.
- **Optional response cache**: opt-in LRU + TTL cache for safe reads.
  Set `cache: true` plus `cacheTTL` and `cacheSize`. Successful mutations
  clear the entire cache. Reads already in flight cannot refill it or share
  a request with a read started after the mutation. Failed mutations and
  read-only POSTs do not invalidate it. Use `bypassCache: true` per call to skip.
- **Opt-in gzip**: disabled by default. Set a positive `gzipThreshold` only
  when your server or proxy supports gzip request decoding. Eligible bodies
  are compressed with the platform's `CompressionStream`.
- **Retry-After honoring**: HTTP 429 and 503 responses with a `Retry-After`
  header (delta-seconds or HTTP-date) defer the next attempt by the
  exact amount the server requested. A 429 with the code `quota_exceeded`
  is not retried.
- **Exponential backoff with full jitter** on transient failures.

## Cancellation

Pass an `AbortSignal` in the per-request options. The signal also covers
the time spent waiting between retries — aborting in flight surfaces a
`NetworkError`.

```ts
const ctrl = new AbortController();
setTimeout(() => ctrl.abort(), 5_000);
await client.search({ indexId: "i_x", query: "..." }, { signal: ctrl.signal });
```

## Compatibility

| Runtime              | Status |
|----------------------|--------|
| Node 20+             | Tested |
| Bun 1.x              | Compatible (uses native fetch) |
| Deno 1.40+           | Compatible (uses native fetch) |
| Cloudflare Workers   | Compatible (uses native fetch + CompressionStream) |
| Modern browsers      | Compatible (CORS depends on the server) |

## Development

Run these commands from the SDK root (the `typescript/` directory in the
monorepo, or the root of the standalone repository):

```bash
pnpm install
pnpm build       # → dist/index.mjs, dist/index.cjs, dist/index.d.ts
pnpm gen:types   # regenerate wire types from the OpenAPI spec
pnpm gen:types:check # check committed types against the spec
pnpm test        # vitest unit tests with msw mocks
pnpm typecheck
pnpm lint
```

Generation uses `api/openapi/spec.yaml` in a standalone checkout, or
`../api/openapi/spec.yaml` in the monorepo. Set `GRAPHANN_SPEC` to use a
different spec. Generated headers use the logical source path, so moving
the checkout does not change generated output.

Integration tests run against a real server when both
`GRAPHANN_BASE_URL` and `GRAPHANN_API_KEY` are set.

## License

Commercial. See [`LICENSE`](./LICENSE).
