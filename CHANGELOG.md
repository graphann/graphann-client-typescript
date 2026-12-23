# Changelog

All notable changes to `@graphann/client` are recorded here. The format
follows [Keep a Changelog](https://keepachangelog.com/) and the project uses
[Semantic Versioning](https://semver.org/).

## 0.21.0 - 2026-12-23

### Added

- `deleteChunk(indexId, chunkUuid)` deletes one chunk by the UUID from the `chunk_ids` of `addDocuments`. It sends no body. It needs server v4.177.19 or later; an older server answers 400 and deletes nothing. `NotFoundError` with the code `chunk_uuid_unknown` means that compaction dropped the UUID. The text can still exist, so delete the document by external ID. After a retry, it can also mean that an earlier attempt deleted the chunk. Version 0.1.1 had a method `deleteChunk(indexId, chunkId)` with an integer ID, removed in 0.2.0. A call with an integer now sends `DELETE .../chunks/<integer>` without a body. The server answers 400 and deletes nothing.
- `ImportDocumentsResponse.external_ids` names each imported document, in the order of the request. Keep it to list, replace or delete the documents. `document_ids` are numbers of the import queue. Servers before v4.177.19 do not send `external_ids`, and `null` reads as an empty array.
- `ChunkResponse.external_id` is set for an index with more than one shard.
- `Page.shards` holds the new type `ListShardStatus` for a page of `listDocuments`. `partial` is true when a shard did not answer. `ListDocumentsPage` has the fields `partial`, `shards_total`, `shards_ok` and `degraded_shards`.
- The documentation shows how to continue a listing after an error: `next()` on the same iterator repeats the request with the same cursor.

### Changed

- **Breaking:** `deleteChunks` no longer sends a request. It always throws `ConflictError`.
- The documentation of `getChunk`, `getDocument`, `deleteDocument` and `bulkDeleteDocuments` states that the integer ID is for display. From server v4.177.19 these calls throw `ConflictError` when the ID names more than one item, and always on an index with more than one shard.
- `getChunk` with a UUID on an index with more than one shard asks every replica from server v4.177.19. It throws `ServerError` (503 with `Retry-After`, retried) when a replica did not answer.
- `createTenant` documents the 409 for an existing `id`. Only a call with the node admin token gets the existing tenant.
- The document listing drops an ID that the server sends again after a partial page. From the first partial page on, it keeps the returned IDs in memory. A listing without a partial page keeps none.
- The document listing by prefix now covers every shard of an index. The merged listing needs server v4.174.43 or later. An older server lists only the shard of the node that answers, and it sends no shard status.
- The vendored spec is from server commit `032c3198` (release v4.177.19).

### Deprecated

- `deleteChunks`. From server v4.177.19 every delete by integer chunk ID answers 409, and on an older server the ID can name a chunk of another document. `deleteChunks` now sends no request and throws `ConflictError`. The message names `deleteChunk` and `bulkDeleteByExternalIds`.


## 0.20.0 - 2026-12-22

### Security

- An ID of `""`, `"."` or `".."` throws `GraphANNError`, and the client sends no request. No escape protects these values, because a URL library or a proxy removes such a path segment. The request then had another target.
- `console.log` in Node and Bun does not show the `plaintext` of a new API key, or the credentials of a `Client`. The property and the JSON form keep the value.

### Added

- The restore request accepts `apply_later_deletes`. The server then removes from the restored index the document IDs that the source index no longer holds. The SDK sends the field only when you set it, because servers before v4.174.21 answer 400 to it.
- The restore response has the fields `later_deletes`, `warning` and `deleted_ids`.
- `examples/quickstart.ts` accepts the node admin token in `GRAPHANN_ADMIN_KEY`. It creates the tenant with the token, mints a tenant key and then uses only that key. If the server refuses the key, it continues with the token.

### Changed

- The vendored spec is from server commit `dc7f198c` (release v4.174.24). It adds the restore fields and the chunk UUID form of get-chunk.
- The documentation of `getChunk` states that it accepts the integer chunk ID or the UUID that ingest returns. The server accepts both. This needs server v4.174.24 or later: an older server answers 400 to a UUID. A UUID stops working after compaction, and the server then answers 404. On a sharded index a UUID can also answer 404 when another node holds the chunk. The response chunk ID stays an integer.

### Fixed

- `examples/quickstart.ts` runs a second time on the same server. It uses a new tenant ID and a server-generated index ID.
- The snippets in `README.md` and `AGENTS.md` pass a strict type check.
- The quickstart example now creates its API key. It passes `role: "admin"`, which the server requires for a new user. It then uses that key for the next calls.
- `examples/quickstart.ts` and the `AGENTS.md` snippet do not print the API key.
- A `null` list in a response reads as `[]`. The server sends `null` for a list that it does not set. The types declare an array, so a loop over the field threw.
- `examples/quickstart.ts` uses an existing tenant when you set both `GRAPHANN_TENANT_ID` and `GRAPHANN_API_KEY`. It ignores `GRAPHANN_API_KEY` alone, because that key cannot open a new tenant.

## 0.19.1 - 2026-12-21

### Fixed

- The SDK does not retry HTTP 429 with the error code `quota_exceeded`, because a retry cannot clear a quota. It still retries other 429 responses. The error type does not change.

### Changed

- The vendored spec is from server commit `5c925133` (release v4.172.49). It adds the 429 `QuotaExceeded` response to two operations.

## 0.19.0 - 2026-12-20

### Added

- `deleteUser(tenantId, userId)` deletes a user. It revokes every API key of the user in the tenant and removes the user record. It throws `NotFoundError` on HTTP 404 and `ServerError` with `retryAfter` on HTTP 503. A retry after a 503 finishes the delete.

### Changed

- The vendored spec is from server release v4.167.5 (commit `65f49a70`). It also holds the corrected `reembed_spills` and `Retry-After` text. The only contract change is the new operation `deleteUser`.

## 0.18.0 - 2026-12-19

### Added

- `ServerError.retryAfter` carries the `Retry-After` header, in milliseconds, on HTTP 503, and is `null` otherwise. The retry loop waits that long before it retries a 503. `createAPIKey` throws `ConflictError` on HTTP 409. `createAPIKey` and `revokeAPIKey` throw `ServerError` on HTTP 503.

### Changed

- The vendored spec is from server commit `15f43538`. The spec text of the two API key operations did not change. A 409 or 503 on them needs a server from v4.154.4 or later.

## 0.17.0 - 2026-12-19

### Added

- `CleanupOrphansResponse.reembed_spills`: the abandoned re-embed spill directories that the server sweep removed. Under a dry run it lists the directories the sweep would remove. A response without the field leaves it `undefined`.

### Changed

- The vendored spec is from server commit `c28465a1`. It documents that a backup of an index with no data answers 400.

## 0.16.0 - 2026-12-18

### Added

- `listClusterJobs` sends `GET /v1/jobs?scope=cluster` and returns `ClusterJobsResponse`: the jobs of every node with `node`, plus `nodes_down`, `nodes_total`, `nodes_ok` and `partial`. It sends no cursor, because the server refuses one.
- The types `ClusterIndexCounts`, `ClusterJobsResponse` and `ListClusterJobsOptions` are exported. `IndexInfo.cluster` is set by a cluster node on an index read.

## 0.15.0 - 2026-12-18

### Added

- `CompactIndexResponse.shards`: the shard keys (`<index_id>#<seq>`) that `compactIndex` queued next to the index. The field is absent when the node hosts no sibling shard. The server sends it since v4.159.6.

### Changed

- `src/generated/types.ts` follows the server spec at `b69f9a84`. It adds `ClusterIndexCounts`, `ClusterJobs` and the `cluster` field of an index read.

## 0.14.0 - 2026-12-14

### Changed (breaking)

- No type change in this SDK.

### Added

- Client-side validation before a search is sent, and for each query of a batch: `min_score_on` without `min_score`, `min_score` without a valid `min_score_on`, a non-finite `min_score`, and `context_budget.tokens` outside 1 to 32768 now fail at once. `client.search` and `client.batchSearch` throw `ValidationError`. The SDKs do not check the combinations that need server state.

### Fixed

- Servers before v4.151.90 send `"results": null` for a search, a related search and an org multi-search that find nothing. Batch search is not affected: since server v4.91.35 a failed batch entry has `"results": []`, so the 0.13.0 note about batch `null` was wrong. `client.search` and `client.multiSearch` now return `results: []` for `null`. Before, `results` was `null` at run time, although the type says `results?:`.

### Changed

- AGENTS.md lists the options the server refuses together in one table, and explains `recency.half_life`, `recency.field` and `context`.

## 0.13.0 - 2026-12-14

### Added

- Search request fields `context_budget`, `min_score`, `min_score_on` and `recency` on `client.search`, and `context_budget`, `min_score` and `min_score_on` also on `client.batchSearch` queries (types `ContextBudget` and `RecencyBoost`). A batch refuses `recency` with 400 for the whole batch. Each field is sent only when set.
- Search response fields `SearchResponse.answerable`, `min_score_applied`, `recency_applied` and `context`; `SearchResult.tokens` and `cite`.
- `BatchSearchResult.answerable`, `min_score_applied` and `context` in a batch search.
- `IndexInfo`, `CreateIndexRequest` and `UpdateIndexRequest` gain `chunker_url`, `chunker_api_key_env`, `chunker_max_chunks`, `chunker_timeout_ms` (milliseconds), `reranker_url`, `reranker_api_key_env` and `reranker_model`. The reranker and chunker are per-index services the server calls.
- `client.cleanupOrphans(minAge, dryRun, { staleFiles })` sends `stale_files`; `CleanupOrphansResponse.stale_files` carries the sweep result.
- `ExternalChunkerRequest` and `ExternalChunkerResponse` describe the webhook that the server calls on an index with `chunker_url`. Use them to implement a chunker endpoint.
- `metadata_filter` accepts operator objects (`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`, `$exists`).

### Changed

- Dev toolchain: `vitest` and `@vitest/coverage-v8` move to 4.1.12 and `vite` to 7.3.8, and a `pnpm.overrides` entry pins `cross-spawn` to `^7.1.2`. The package proxy blocks the previous versions for critical vulnerabilities. The published package is unchanged.

### Notes

- The vendored spec comes from server commit `bb69c00c`. The server answers 502 `bad_gateway` for a failed external chunker and 429 `rate_limited` with `Retry-After` for a cluster search over its rate limit.

## 0.12.0 - 2026-11-06

### Added

- `SearchFilter.omit_metadata` drops the `metadata` field from every result. The server refuses it with 400 together with `group_by` or `recency`.

### Notes

- Note: the server spec has further fields (metadata_filter operators, recency, context_budget, min_score) that these SDKs do not yet type.

## 0.11.0 - 2026-11-03

### Added

- Related search: `search()` accepts `related_to`, `hops` (1-3), `fanout`
  (1-50), `novel_only` and `diversity` (0-1), and needs no `query` or `vector`
  when `related_to` is set. Batch queries carry them too.
- `SearchResult` gains `path` (`RelatedHop[]`), `support` and `direct_score`;
  `SearchResponse` gains `exhaustive` and `shards_probed`; `BatchSearchResult`
  gains `exhaustive`. New `RelatedHop` type.
- `nodeAdminToken` client option, sent as `X-GraphANN-Admin-Token`.
- Spec-driven coverage test: every operation in the vendored spec must have an
  SDK call.

### Changed

- `JobKind` follows the spec: `reembed`, `compaction`, `backup`, `restore`.
- Regenerated types from spec commit c1834e3b.

## 0.10.1 - 2026-09-30

### Added

- `CreateTenantResponse` and `TenantListEntry` types.
- Regenerated types add the `bad_gateway` and `unprocessable_entity` error codes.

### Changed

- `TenantQuotaResponse`, `APIKeyStatusTenantRow` and `APIKeyStatusResponse`
  fields are non-optional, matching the spec's `required` lists.
- `Tenant` is the spec `TenantDetailResponse` (what `getTenant` returns). It no
  longer declares `index_count` or `metadata`, which only list entries carry.
- `createTenant` returns `CreateTenantResponse` (no `updated_at`); `listTenants`
  entries are typed `TenantListEntry`.

### Fixed

- `multiSearch` forwards the deprecated `max_results`; prefer `k`.
- README API table lists every public method; AGENTS.md install line and
  tenant notes match the current release and types.

## 0.10.0 - 2026-09-30

### Added

- `getTenantQuota` and `updateTenantQuota` (`GET`/`PUT /v1/tenants/{id}/quota`).
- `getAPIKeyStatus` (`GET /v1/admin/api-key-status`).
- `listAllBackups` (`GET /v1/admin/backups`, filters `tenantId`, `indexId`,
  `limit`, keyset `cursor`) and `getBackupStatus`
  (`GET /v1/admin/backups/status`).
- Types `TenantQuotaResponse`, `UpdateTenantQuotaRequest`, `AdminBackupRow`,
  `AdminBackupList`, `BackupScheduleStatus`, `APIKeyStatusTenantRow`,
  `APIKeyStatusResponse`, `ListAllBackupsOptions`, `ReadyResponse`,
  `SharedIndexListResponse`, `LLMSettingsPatch`.
- `restoreBackup` also accepts a `RestoreBackupRequest`, which carries the
  optional restored-index `name`.
- `search` and `batchSearch` accept `group_by` and `max_per_doc`; `createAPIKey`
  accepts `role`; `createIndex` accepts `chunk_size` and `chunk_overlap`.
- Regenerated types add `AddDocumentsResponse.warnings`,
  `EmbedSpaceIndexRow.num_chunks`, `IndexInfo.chunk_size`/`chunk_overlap`, the
  `empty` `embed_space_state`, seven `EmbedSpaceAdminResponse.counts` keys and
  the `insufficient_storage` error code.

### Fixed

- `search` dropped `group_by` and `max_per_doc`, and `createAPIKey` dropped
  `role`, before they reached the wire.
- `updateLLMSettings` and `deleteLLMSettings` return `LLMSettings`, which is
  what the server sends, instead of a `{ message, org_id, settings }` envelope
  the server never returned. `UpdateLLMSettingsResponse` and
  `DeleteLLMSettingsResponse` are now aliases of `LLMSettings`.
- `ready` returns `ReadyResponse` (`status` is `"ready"`), and
  `listSharedIndexes` returns `SharedIndexListResponse`.
- Source and tests are reformatted to pass `prettier --check`.

## v0.9.1 - 2026-09-07

### Fixed

- Request gzip is now disabled by default; a positive `gzipThreshold` still
  opts in for servers or proxies that decode compressed requests.
- Successful mutations invalidate all cached reads. Reads started before a
  mutation cannot refill the cache or coalesce with reads started after it.
  Read-only POSTs and failed mutations preserve the cache.
- Search responses use the generated sharded metadata, including
  `rerank_applied`, instead of an outdated handwritten overlay.
- Type generation and staleness checks find the bundled spec in standalone
  checkouts and the shared spec in the monorepo. Generated headers use a
  portable source path instead of the checkout's absolute path.

### Changed

- Installation uses the built `graphann-client-0.9.1.tgz` package from the
  GitHub release instead of requiring a local build. No npm registry
  publication is required.

## v0.9.0 - 2026-08-11

### Added

- The nine endpoints no SDK in any language implemented, all absent because the
  server's OpenAPI spec omitted them: `createBackup`, `listBackups`,
  `restoreBackup`, `deleteBackup`, `batchSearch`, `compactAllIndexes`,
  `getLicenseStatus`, `getLicenseAudit`, `getEmbedSpaceAdmin`.
- Six previously-unreachable request fields: `hybrid` (BM25 + RRF lexical
  fusion, text queries only), `vector_b64` (base64 little-endian float32 query
  vector, mutually exclusive with `vector`), `omit_text` on the search filter,
  and the `embedding_endpoint` / `embedding_dimension` / `embedding_api_key_env`
  per-index embedder override.

### Changed

- Wire types are generated from the OpenAPI spec into `src/generated/types.ts`
  by `scripts/gen-types.mjs`, rather than hand-maintained. The spec is vendored
  at `api/openapi/spec.yaml`, so generation works from a fresh clone. A
  staleness check runs as `pretest` and fails if the committed file does not
  match what the generator produces.
- `src/types.ts` is now a facade aliasing the generated schemas. The hand-written
  cache, singleflight, retry, pagination and HTTP layers are unchanged.

### Fixed

- `BulkDeleteDocumentsResponse` is exported from the package root again. It was
  dropped from `index.ts` while remaining the declared return type of
  `client.bulkDeleteDocuments`, so callers could call the method but could not
  name what it returned.
- The search docs described "hybrid search" as passing either a query or a
  vector. That is dense search with two input modes. The real `hybrid` flag is
  now documented; the old wording came from the spec and has been corrected there.

## v0.8.0 - 2026-06-17

### Fixed

- API-key wire contract corrected to match the server:
  - The create-key response one-time secret is decoded from the
    `plaintext` json field (was `secret`, which silently dropped the key).
  - The list-keys response wrapper key is `api_keys` (was `keys`).
  - `createAPIKey` now sends `{ user_id, name }` (the `role` field was
    removed; `user_id` was missing).
  - `APIKey` is the create response (`id`, `name`, `user_id?`,
    `plaintext`, `created_at`). The list returns `APIKeyListItem`
    entries (`id`, `user_id?`, `name`, `created_at`, `last_used_at?`).
  - Removed invented fields that the server does not emit: `secret`,
    `prefix`, `role`, `revoked_at`, and the `total` count on the list
    response.

  This is mildly breaking for code that read the old struct fields
  (`APIKey.secret`/`prefix`/`role`/`revoked_at`,
  `ListAPIKeysResponse.total`, or iterated `APIKey[]` from the list).
  Read `APIKey.plaintext` on creation and `APIKeyListItem` fields when
  listing.

### Added

- `AGENTS.md` — an LLM-usage guide for coding agents, grounded in the
  current SDK surface.

## 0.7.0 - 2026-06-10

### Added

- `Document.vector?: number[]` — precomputed-vector ingest. When every
  document in an `addDocuments` batch carries a non-empty `vector`, the
  server skips embedding and ingests the vectors as-is. All-or-nothing
  per batch: mixed batches (some with, some without) are rejected with
  a 400. Vector length must match the index dimension once fixed; the
  first ingest into a fresh index fixes it. The 16 MB request-body cap
  limits precomputed batches to roughly 1700 documents.
- `Client.addDocuments` now also accepts a full `AddDocumentsRequest`
  (`{ documents, defer_save?, bulk? }`) in place of the plain
  `Document[]`. `defer_save: true` skips the per-batch save (data stays
  searchable; persist via `flushIndex`). `bulk: true` implies
  `defer_save` and defers the HNSW graph build until flush — bulk data
  is not searchable until then, except that the first search against a
  pending deferred build transparently triggers it (build-on-read).
  Existing `Document[]` call sites are unchanged.
- `Client.flushIndex(indexId)` — `POST .../indexes/{id}/flush`.
  Persists the live index's in-memory delta; any pending bulk-deferred
  graph is built once, concurrently, inside the flush. Returns
  `FlushIndexResponse` (`{ flushed: true }`).
- `Client.rebuildGraph(indexId)` — `POST .../indexes/{id}/rebuild-graph`.
  In-place delta-HNSW rebuild for indexes ingested before the 2026-06
  neighbor-selection fix. Returns `RebuildGraphResponse`
  (`{ rebuilt, chunks, wall_ms }`); throws `ConflictError` while a
  compaction is in progress.
- `SearchRequest.ef_search?: number` — per-query HNSW beam width.
  Omitted/`0` uses the server default (`--search-ef`, default 64). The
  server clamps rather than rejects: negative falls back to the
  default, values above 2000 are capped. Binary/PQ flat scans ignore
  it.
- `SearchResponse` gains optional sharded-path fields: `partial?`,
  `shards_total?`, `shards_ok?` (always present on the sharded path)
  and `degraded_shards?: string[]` (only when non-empty). Single-node
  and unsharded deployments keep the byte-identical `{results, total}`
  response — treat all four as optional. Note: `rerank`/`candidate_k`/
  `rerank_k` are NOT applied on the sharded path, and results are
  deduped by external ID keeping the highest score.
- `AddDocumentsResponse.external_ids?: string[]` — present only when
  the server minted at least one external ID (sharded ingest of ID-less
  documents); positionally aligned with the request array and includes
  client-supplied IDs too. Persist these as the durable document IDs.
- New types exported: `FlushIndexResponse`, `RebuildGraphResponse`.

### Fixed

- Body-less mutating requests (`compactIndex`, `clearIndex`,
  `processPending`, `runIndexGC`, `runAdminGC`, `cleanupOrphans`, and
  the new `flushIndex` / `rebuildGraph`) now send an empty JSON object
  `{}` with `Content-Type: application/json`. The server's content-type
  middleware rejects every POST without the header (400), so these
  calls previously failed against current servers. DELETE without a
  body is exempt and stays body-less.

### Changed

- `UpdateIndexRequest.compression` docs now spell out the server
  semantics: the change is metadata-only (applies at the next
  compaction, no rebuild); `""` and `"none"` both fold to the server's
  `--default-compression`; invalid values currently surface as a 500
  `ServerError`, not a 400.
- `compactIndex` docs clarify the server returns `200 OK` with
  `status: "compacting"` (compaction is asynchronous; no poll endpoint
  — observe completion via live-stats/logs).
- `SDK_VERSION` bumped to `"0.7.0"` (was lagging at `"0.4.0"`).

## 0.6.0 - 2026-05-01

### Added

- `SearchRequest.rerank`, `SearchRequest.candidate_k`, and
  `SearchRequest.rerank_k` fields wire the optional cross-encoder
  reranker. When the server has a reranker configured (via
  `--reranker-url`), set `rerank: true` to rescore the top-`candidate_k`
  HNSW candidates with the reranker and return the top-`rerank_k` (or
  top-`k`). Defaults: `candidate_k = max(4*k, 50)` (server clamps to
  `[k, 1000]`), `rerank_k = k`. No-op against non-rerank-aware servers
  — safe to roll out unconditionally.
- `SearchResult.rerank_score?: number` — populated only when the
  server actually applied the reranker. Carries the cross-encoder's
  native relevance score (different scale from cosine, typically
  -10..10 for bge-reranker-v2-m3) and reflects the result ordering.
  Absent when the server has no reranker, the request didn't ask for
  rerank, or the reranker errored and the server fell back.

### Unchanged

- `SearchResult.score` is still always the first-stage cosine
  similarity, regardless of rerank state. Existing client code that
  only reads `score` keeps working — even when accidentally hitting
  a rerank-enabled endpoint.

## 0.5.0 - 2026-04-30

### Breaking

- `Client.cleanupOrphans` signature is now
  `cleanupOrphans(minAge?: string, dryRun?: boolean, opts?: RequestOptions)`.
  The previous signature accepted `RequestOptions` as the first
  parameter; callers that passed `opts` directly must move it to the
  third position. Default-arg callers (`client.cleanupOrphans()`) are
  unaffected. Server enforces a 5-minute floor on positive `minAge`
  values.

### Changed

- `CleanupOrphansResponse` gains optional `min_age?: string` and
  `dry_run?: boolean` fields echoing what the server applied. Older
  servers that omit them yield `undefined`.

## 0.3.0

### Breaking

- `Client.searchText(req)` removed — endpoint deleted server-side. Use
  `Client.search({ indexId, query, k, filter })` instead.
- `Client.searchVector(req)` removed — endpoint deleted server-side. Use
  `Client.search({ indexId, vector, k, filter })` instead.
- `Client.buildIndex(indexId)` removed — was a no-op stub; endpoint deleted
  server-side.
- Types removed from public exports: `SearchTextRequest`, `SearchVectorRequest`,
  `BuildIndexResponse`.

### Added

- `Client.upsertResource(indexId, resourceId, req)` — `PUT
  .../resources/{resourceID}`. Atomically creates or replaces a named resource
  in one round-trip. Returns `UpsertResourceResponse` with `resource_id`,
  `chunks_added`, `chunks_tombstoned`, `operation` (`"create"` | `"update"`).
- New types exported: `UpsertResourceRequest`, `UpsertResourceResponse`,
  `CompressionType`.

### Changed

- `CreateIndexRequest` and `UpdateIndexRequest` gain optional `compression`
  (`CompressionType`) and `approximate` (`boolean`) fields.
- `IndexInfo` gains optional `compression` and `approximate` fields.
- `SearchFilter` gains optional `equals` (`Record<string, string>`) for
  metadata pre-filtering.
- `compactIndex` now documents that a 409 response throws `ConflictError`
  (compaction already running — retry after back-off).
- `SDK_VERSION` bumped to `"0.3.0"`.

## 0.2.0

### Breaking

Method names on `Client` are aligned with the sibling SDKs (Go, Python).
Wire protocol is unchanged; only the TypeScript surface moved.

| Before              | After                |
|---------------------|----------------------|
| `clusterHealth`     | `getClusterHealth`   |
| `clusterNodes`      | `getClusterNodes`    |
| `clusterShards`     | `getClusterShards`   |
| `syncOrgDocuments`  | `syncDocuments`      |

`Client.deleteChunk(indexId, chunkId)` was replaced with
`Client.deleteChunks(indexId, chunkIds: number[])` to match the
server's batch-delete semantics (the route already accepted
`{chunk_ids: [...]}` and ignored the path-segment chunk ID; the SDK now
sends `/0` as a sentinel like the Go SDK). `DeleteChunkResponse` is now
`DeleteChunksResponse` (shape unchanged: `{deleted, index_id}`).

#### Migration

```ts
// before
await client.clusterHealth();
await client.clusterNodes();
await client.clusterShards();
await client.syncOrgDocuments({ orgId, user_id, source_type, shared, documents });
await client.deleteChunk(indexId, 9);

// after
await client.getClusterHealth();
await client.getClusterNodes();
await client.getClusterShards();
await client.syncDocuments({ orgId, user_id, source_type, shared, documents });
await client.deleteChunks(indexId, [9]);
```

## 0.1.1

### Added

- `Client.ready()` for `GET /ready` (mirrors `health()`).
- `Client.getChunk(indexId, chunkId)` for `GET .../chunks/{chunkID}`.
- `Client.deleteChunk(indexId, chunkId)` for `DELETE .../chunks/{chunkID}`
  (per-chunk; the SDK wraps the ID in the `chunk_ids` body the server
  expects).
- `Client.getPendingStatus(indexId)`, `Client.processPending(indexId)`,
  `Client.clearPending(indexId)` for the batch-import pending queue
  (`GET / POST / DELETE .../pending` and `.../process`).
- `Client.listSharedIndexes(orgId)` and
  `Client.listUserIndexes(orgId, userId)` for the org-scoped index
  listings.
- New types: `ChunkResponse`, `DeleteChunkResponse`,
  `PendingStatusResponse`, `ProcessPendingResponse`,
  `ClearPendingResponse`, `OrgIndexListResponse`,
  `DeleteLLMSettingsResponse`.

### Changed

- `Client.getLLMSettings`, `updateLLMSettings`, `deleteLLMSettings` now
  use `/v1/orgs/{orgID}/llm-settings` (the old `/settings/llm` path was
  never wired on the server). `updateLLMSettings` is now `PATCH` with a
  partial-merge body; the request type is `Partial<LLMSettings>`.
- `deleteLLMSettings` now returns `DeleteLLMSettingsResponse` (settings
  field is optional on reset).

## 0.1.0 — initial release

- First public TypeScript SDK for GraphANN.
- Methods cover: health, tenant CRUD, index CRUD + maintenance, document
  ingestion / import / bulk-delete / cursor-pagination, search (text /
  vector / hybrid / multi-source), async jobs (hot model switch + read /
  list), cluster read-only introspection, LLM settings, API key
  management (forward-looking).
- Dual ESM + CJS distribution with type declarations.
- Built-in retry policy honoring `Retry-After`, exponential backoff with
  jitter, single-flight coalescing, optional LRU+TTL response cache,
  optional metrics hook, and gzip of large request bodies.
- Tested with vitest + msw on Node 20+; integration suite gated by
  `GRAPHANN_BASE_URL` / `GRAPHANN_API_KEY` environment variables.
