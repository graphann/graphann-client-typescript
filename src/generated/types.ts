/**
 * GENERATED — do not hand-edit.
 *
 * Source:     api/openapi/spec.yaml
 * Generator:  npx --yes openapi-typescript@7 <spec> -o src/generated/types.ts
 * Regenerate: pnpm run gen:types      (from the SDK root)
 * Verify:     pnpm run gen:types:check
 *
 * Fix drift by editing the spec and re-running the generator, never this file.
 */

export interface paths {
  "/health": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Health check
     * @description Returns server health status. Always returns 200 when the process is alive.
     */
    get: operations["healthCheck"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/ready": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Readiness check
     * @description Returns whether the server is ready to accept traffic.
     *     Returns 503 when the tenant manager is not yet initialized,
     *     or 503 with reason "shutting down" while the node drains during
     *     a graceful stop.
     */
    get: operations["readinessCheck"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/license/status": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get local license status
     * @description Returns this node's current license state snapshot: activation
     *     state, entitlements, and fingerprint match. Unauthenticated,
     *     like `/health` -- this is the operator's self-serve rebind
     *     surface; `current_fingerprint` is what to paste into the
     *     licensing panel. Only mounted when the server was started with
     *     a license manager; the route is absent (404) otherwise, never
     *     501.
     */
    get: operations["getLicenseStatus"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/license/audit": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get local license audit trail
     * @description Returns this node's own local license state-transition history,
     *     newest first -- not the staff panel's cross-customer audit
     *     trail. Unauthenticated, same posture as `/v1/license/status`.
     *     Only mounted when the server was started with a license
     *     manager.
     */
    get: operations["getLicenseAudit"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List tenants
     * @description Returns all registered tenants.
     */
    get: operations["listTenants"];
    put?: never;
    /**
     * Create a tenant
     * @description Creates a new tenant. When `id` is omitted a random UUID is generated.
     *
     *     An `id` that exists gets 409 `conflict` in every auth mode, unless the request carries the
     *     node admin token. With the token the call is idempotent: it returns the existing tenant
     *     as-is. A client without the token can treat the 409 as "the tenant exists".
     *
     *     Needs the node admin token with `--strict-auth`, or when an admin token is configured
     *     and any tenant holds a key. A license that caps tenants refuses creation with 403.
     */
    post: operations["createTenant"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/quota": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a tenant's storage quota
     * @description Returns the tenant's storage quota and current on-disk usage. max_storage_gb 0 means no quota.
     */
    get: operations["getTenantQuota"];
    /**
     * Set a tenant's storage quota
     * @description Sets the tenant's storage quota in GB. 0 removes the quota. The
     *     quota is per tenant and persists in the tenant's meta.json. Ingest
     *     over the quota answers 507. Needs the node admin token when the
     *     node requires one.
     */
    put: operations["updateTenantQuota"];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a tenant
     * @description Returns tenant details by ID.
     */
    get: operations["getTenant"];
    put?: never;
    post?: never;
    /**
     * Delete a tenant
     * @description Permanently deletes a tenant and all of its indexes, users, and
     *     on-disk data. The operation is destructive and not idempotent at
     *     the data layer — re-running it after the tenant is gone returns
     *     404. In a Raft cluster the delete is one catalog command, and every
     *     node removes its copy of the tenant.
     */
    delete: operations["deleteTenant"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List indexes
     * @description Returns all indexes belonging to the specified tenant.
     */
    get: operations["listIndexes"];
    put?: never;
    /**
     * Create an index
     * @description Creates a new index under the tenant. When `id` is provided the
     *     operation is idempotent. When `id` is omitted a random ID is generated.
     *     A standalone server creates an index again under the `id` of a deleted
     *     index. A `--raft` cluster refuses that `id` with 409, because the
     *     cluster keeps a tombstone for it. Use a new `id` in a cluster.
     */
    post: operations["createIndex"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get an index
     * @description Returns index metadata and configuration. An index that was deleted can still answer 200 with
     *     `status` `deleted`.
     */
    get: operations["getIndex"];
    put?: never;
    post?: never;
    /**
     * Delete an index
     * @description Permanently deletes an index and all its data. In a Raft cluster the delete is one catalog
     *     command, and every node removes its copy of the index. Repeating the request for a deleted
     *     index also answers 204. Every other operation on a deleted index answers 404.
     */
    delete: operations["deleteIndex"];
    options?: never;
    head?: never;
    /**
     * Update an index
     * @description Updates index metadata. Supported fields: `name`, `description`,
     *     `approximate`, `compression`.
     *
     *     All fields are optional; only the fields present in the request body
     *     are applied (pointer-semantics: omitted field ≠ zero-value).
     *
     *     **`compression` is advisory:** updating it changes the value that
     *     `LiveIndex.Compact` reads at the *next* compaction. The on-disk
     *     format of an existing compacted base layer is not changed by this
     *     call. To migrate existing data to the new mode, run
     *     `graphann recompact` offline or wait for auto-compaction to fire.
     *
     *     **`approximate`** changes propagate to a loaded LiveIndex immediately;
     *     no server restart required.
     *
     *     Invalid embedding fields and an invalid `compression` return 400. An
     *     index that disappears during the update returns 404.
     */
    patch: operations["updateIndex"];
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/status": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get index status
     * @description Returns the current build/ready status of an index.
     */
    get: operations["getIndexStatus"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/documents": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List documents by external-ID prefix
     * @description Lists live documents whose external ID begins with `prefix`,
     *     paginated via `cursor`/`limit`. Useful for admin memory-browse
     *     UIs where the client owns the key namespace and wants to
     *     enumerate it. Requires an embedding server to be configured.
     *
     *     Documents are sorted by external ID, in byte order. For an index with more
     *     than one shard, the answering node merges one page from every shard, and the
     *     response also carries `partial`, `shards_total` and `shards_ok`. An index with
     *     one shard never carries these fields.
     *
     *     When a shard does not answer, `partial` is `true` and `degraded_shards` names it.
     *     A node whose release predates this merge counts as a shard that does not answer.
     *     The page then leaves out the documents of that shard. `next_cursor` is always set
     *     on a partial page, and it keeps the position of that shard. The left-out documents
     *     come back on a later page once the shard answers, so they can come after documents
     *     with a higher ID. When no shard can move the listing forward, the answer is `503`.
     *     The answer is also `503` instead of a partial page while a node that holds a shard
     *     runs an older release. After a partial page, a later page can repeat an ID that two
     *     shards hold, so a client that needs unique IDs must remove duplicates.
     *
     *     A page can hold fewer than `limit` documents and still have a `next_cursor`. Only an
     *     absent `next_cursor` ends the listing.
     *
     *     **Upgrade from a release without this merge:** a node of that release answers from its
     *     own shard only and gives no sign of it. An upgraded node cannot detect such a node
     *     unless it asks that node for a shard. Until every node is upgraded, a listing that
     *     reaches an older node can end early with `200` and no `next_cursor`. Treat a listing
     *     that ran during the upgrade as incomplete, and start it again after the upgrade.
     *
     *     A page of an index with more than one shard takes one token of the per-tenant query
     *     rate of the node (`--query-rate`), like a search. A node runs at most 8 of these pages
     *     at the same time, and at most 4 for one tenant. It answers `429` with `Retry-After` at
     *     once when no place is free, or when the shards stay busy with other listings.
     */
    get: operations["listDocumentsByPrefix"];
    put?: never;
    /**
     * Add documents
     * @description Adds documents to the index incrementally (no full rebuild required).
     *     Each document may specify either `text` or `content` -- `content`
     *     is an alias for `text` for clients that prefer that field name.
     *
     *     `metadata` and `expires_at` are stored in the same per-document
     *     sidecar on both the text-ingest path (this description) and the
     *     precomputed-vector path (every document carries `vector`) -- they
     *     are keyed by the document's `id`, so a document posted without an
     *     `id` cannot carry metadata or an expiry. A multi-chunk text
     *     document's `metadata`/`expires_at` apply to every chunk the
     *     document produces.
     *
     *     Requires an embedding server to be configured.
     *
     *     An index with `chunker_url` set sends each text document to that service
     *     instead of the in-process chunker. Any chunker failure answers `502` and
     *     stores nothing from the request. The same rule holds for `POST .../process`
     *     and `PUT /resources/{id}`. `import` queues the documents and chunks them in the
     *     background: a chunker failure there is logged and the documents stay pending.
     *
     *     Validation (400): a metadata key that starts with the reserved `_graphann_` prefix; a
     *     `vector` whose length is not the index dimension; a batch where some documents carry
     *     `vector` and others do not. `defer_save` and `bulk` accept `true`, `false`, `1` or `0`.
     *     With `--auto-bulk` (on by default) the delta graph of a bulk ingest builds on the first
     *     search or flush, so that search can be slower.
     */
    post: operations["addDocuments"];
    /**
     * Bulk delete documents by internal IDs
     * @description Deletes multiple documents by their internal integer document IDs.
     *     All chunks belonging to the specified documents are permanently deleted.
     *
     *     `documents_deleted` counts the documents that lost at least one chunk, so an
     *     unknown ID counts zero; `deleted_per_doc` carries the chunks removed per document.
     *
     *     An integer document ID is not a stable name. Documents that were added with their own vectors
     *     all have the ID 0, and an ID can occur again after a leader change. When several documents
     *     have one of the IDs, the request returns 409 and deletes nothing. An index with more than one
     *     shard always returns 409. Use `DELETE .../documents/by-external-id`, which has no such limit.
     */
    delete: operations["bulkDeleteDocuments"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/documents/by-external-id": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    /**
     * Bulk delete documents by external IDs
     * @description Deletes multiple documents by their client-provided external IDs
     *     (the `id` field set when adding documents). All chunks belonging
     *     to the matched documents are permanently deleted.
     *
     *     `documents_deleted` counts the documents that lost at least one chunk, so an
     *     unknown ID counts zero; `deleted_per_id` carries the chunks removed per ID.
     */
    delete: operations["bulkDeleteByExternalIDs"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/resources/{resourceID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    /**
     * Atomically upsert content under a resource ID
     * @description Tombstones any existing chunks under the given resource_id and adds
     *     the new text as fresh chunks under the same resource_id. The whole
     *     operation runs under the index write lock — no reader sees both old
     *     and new chunks live simultaneously (no partial-update window).
     *
     *     If the resource doesn't exist, behaves like a create. The response
     *     includes counts of chunks added and tombstoned plus an operation
     *     marker (`create` | `update`).
     *
     *     Tombstones are reclaimed at next compaction; until then, deleted
     *     chunks count toward delta storage but are excluded from search
     *     results via the tombstone bitmap.
     */
    put: operations["upsertResource"];
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/documents/{docID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a document
     * @description Retrieves a document by ID, returning all of its non-deleted chunks
     *     ordered by chunk_index. 404 when the document has no live chunks.
     *
     *     409 when several documents have this integer ID, and always on an index with more than one
     *     shard. Use `GET .../documents` with the external ID as `prefix`.
     */
    get: operations["getDocument"];
    put?: never;
    post?: never;
    /**
     * Delete a document
     * @description Permanently deletes a document and all its chunks.
     *
     *     A document ID with no chunks returns 200 with `deleted_chunks: 0`; 404 means the tenant or
     *     index does not exist.
     *
     *     An integer document ID is not a stable name. Documents that were added with their own vectors
     *     all have the ID 0, and an ID can occur again after a leader change. When several documents
     *     have this ID, the request returns 409 and deletes nothing. An index with more than one
     *     shard always returns 409. Use `DELETE .../documents/by-external-id`, which has no such limit.
     */
    delete: operations["deleteDocument"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/chunks/{chunkID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a chunk
     * @description Retrieves a chunk by the UUID that ingest returns, or by its integer chunk ID, including text
     *     and metadata. A UUID names only a chunk that is not yet compacted. After compaction the UUID
     *     returns 404 with the code `chunk_uuid_unknown`, although the text still exists.
     *
     *     The integer `chunk_id` is for display. The server gives the numbers to other chunks after a
     *     compaction, a delete or a restart. An integer that a new and a compacted chunk share returns
     *     409.
     *
     *     On an index with more than one shard, the server looks for the UUID in every replica of every
     *     shard and adds `external_id` to the response. 404 means that every replica answered without
     *     the chunk. 503 means that a replica did not answer, so the chunk can still exist. An integer
     *     ID does not name one chunk of such an index and returns 409.
     */
    get: operations["getChunk"];
    put?: never;
    post?: never;
    /**
     * Delete a chunk
     * @description Permanently deletes the one chunk that has the UUID in the path, as ingest returned it. Send
     *     no body. 404 with the code `chunk_uuid_unknown` means that no chunk has this UUID, not that
     *     the text is deleted: after compaction a chunk has no UUID. Delete the document by external ID
     *     then.
     *
     *     A delete by integer chunk ID, in the path or as `chunk_ids` in a body, is not possible. A body
     *     with `chunk_ids` returns 409 and deletes nothing. The server gives the integers to other
     *     chunks after a compaction, a delete or a restart, so the delete could remove another document.
     *
     *     An index with more than one shard returns 409. An index with replicas deletes only whole
     *     documents: a chunk that is a part of a document returns 409. Use
     *     `DELETE .../documents/by-external-id`.
     */
    delete: operations["deleteChunk"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/search": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Search by text query or vector
     * @description Searches the index using either a text `query` or a raw `vector`
     *     (or `vector_b64`) -- exactly one of the two families must be
     *     set. A text query is embedded server-side and searched
     *     semantically (dense HNSW); a vector search compares the given
     *     vector directly against the index. Default `k` is 10 when
     *     omitted, zero or negative; above 10000 returns 400. Identical repeated
     *     queries are served for 60 s from a result cache that any write to the
     *     index invalidates (`--query-cache-size`, 1024 entries by default, 0
     *     disables).
     *
     *     An index that has had no write yet answers 200 with an empty
     *     `results` list. The batch endpoint and the gRPC search methods do
     *     the same. An index in status `error` answers 503 `index_not_ready`.
     *
     *     Supplying both a query and a vector is not what makes a search
     *     "hybrid". Setting both returns 400, and so does `vector` with
     *     `vector_b64`. Hybrid retrieval is the separate `hybrid`
     *     boolean below, which applies only to text queries.
     *
     *     Set `hybrid: true` to fuse the dense (semantic) results with a
     *     BM25 lexical ranking via Reciprocal Rank Fusion (RRF), so
     *     rare-token / keyword matches surface alongside semantic ones.
     *     Text queries only -- ignored for vector-only requests. Default
     *     false (dense-only). Safe to flip on a deployment without a
     *     lexical index built: it silently falls back to dense-only
     *     results.
     */
    post: operations["search"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/search/batch": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Run several searches against one index in one request
     * @description Runs multiple independent queries against one index in a single
     *     HTTP request. Each entry in `queries` is a full `SearchRequest`,
     *     so a batch can mix text and vector queries, per-query `k`,
     *     filters, rerank, `hybrid`, `group_by` and `related_to` settings,
     *     validated and grouped as on `/search`. A sharded index returns 400:
     *     send each query to `/search`, which runs the scatter-gather. Exists because search throughput is
     *     bound by per-request socket overhead, not by the search itself;
     *     amortising many queries across one request removes most of that
     *     overhead. Intended for offline and pipeline callers (evaluation
     *     runs, reranking stages, migrations) -- interactive callers
     *     should keep using `/search` and its result cache. One query
     *     that fails does not fail the batch: its slot in `responses`
     *     carries `error` instead of `results`. Capped at 128 queries per
     *     request. Each query counts individually against the tenant's
     *     query quota.
     */
    post: operations["batchSearch"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/compact": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Trigger an immediate compaction of the index
     * @description Starts a compaction in the background and returns at once with
     *     `status: compacting`. The compaction merges the live delta layer into
     *     a new base; `compaction completed` appears in the server log and
     *     `last_compacted_at` changes on the index when it ends. The compaction respects the index's stored `compression`
     *     field — recompute-mode indexes stay recompute-mode after compact;
     *     PQ indexes stay PQ. To change compression mode for an existing
     *     index, use the offline `graphann recompact` CLI tool.
     *
     *     Two-delta safety: writes during compaction land in a fresh delta
     *     and are preserved through the swap. No acked write is lost.
     *
     *     Auto-compaction triggers fire compaction without operator
     *     intervention: a delta of 100 MiB, a delta of 1/16 of a base of at
     *     least 1 MiB, 10,000 delta chunks, a delta older than 24 h (2 indexes
     *     per cycle), and the daily UTC times of `--compact-schedule`. The
     *     scheduler checks every 60 s. This endpoint is for explicit
     *     invocation: it hands the index to the compaction scheduler, or
     *     runs the compaction directly when no scheduler is wired, and it
     *     returns 409 while a compaction of the index is in flight. It also
     *     returns 409 for a replica that is still converging.
     *
     *     An index that nests sibling shards is compacted too. The call
     *     compacts the index and then each sibling shard that this node
     *     hosts. Each shard is queued under the key `<index_id>#<seq>`, and
     *     the response lists these keys in `shards`. Each shard compacts from
     *     its own rows, and the other shards stay unchanged.
     *
     *     The count trigger measures *pending delta chunks* — live plus
     *     tombstoned (`DeltaChunks + DeletedChunks`) — not tombstones alone.
     *     Unlike the ratio trigger it is not gated by a minimum base size, so
     *     it reaches small-base indexes the ratio gate excludes by design. The
     *     age trigger only fires on an index that has pending delta work, so
     *     an untouched index is never rewritten on a timer.
     *
     *     Concurrency: only one compaction runs per index at a time. The HTTP
     *     path and the auto-compaction scheduler share a single source of
     *     truth via `CompactionScheduler.IsCompacting`. A second request for
     *     the same index while one is already in flight returns 409 Conflict.
     */
    post: operations["compactIndex"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/compact-all": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Queue compaction for every index in a tenant
     * @description Queues every index owned by the tenant onto the compaction
     *     scheduler; indexes compact one at a time. An index already
     *     queued or in flight is reported in `skipped` rather than
     *     re-queued. For an index that nests sibling shards, each sibling shard
     *     that this node hosts is queued as well, under the key
     *     `<index_id>#<seq>`. These keys appear in `queued` and `skipped`
     *     next to the index ids, and `total_indexes` counts indexes only.
     *     Requires the compaction scheduler to be wired --
     *     returns 409 otherwise ("this server was started without it").
     *     Track progress via `GET /v1/jobs`.
     */
    post: operations["compactAllIndexes"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/clear": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Clear index data
     * @description Removes all indexed data (chunks, graph, embeddings) while keeping
     *     the index configuration and metadata intact.
     */
    post: operations["clearIndex"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/live-stats": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get live index statistics
     * @description Returns detailed statistics for a live (in-memory) index including base/delta chunk
     *     counts, deleted chunks, and dirty state. If the index is not loaded, or its live
     *     statistics cannot be read, returns basic metadata from disk. `num_chunks` and
     *     `num_docs` are present in both cases.
     */
    get: operations["getLiveIndexStats"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/flush": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Persist the live index delta
     * @description Persists in-memory changes to disk. Pairs with `defer_save` on
     *     `AddDocumentsRequest`: when ingest defers the per-batch save to
     *     avoid an O(N^2) full-delta re-save on large loads, the data
     *     stays searchable in memory but is NOT durable until this
     *     endpoint runs. Also required after a `bulk` ingest, where the
     *     delta HNSW graph itself is deferred and built once, concurrently,
     *     here -- bulk-ingested data is not searchable until this endpoint
     *     runs.
     *
     *     An index that is not loaded in memory was saved when it was unloaded, so a flush
     *     of it answers 200 with `flushed: true` and writes nothing.
     */
    post: operations["flushIndex"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/rebuild-graph": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Rebuild the delta HNSW graph in place
     * @description Rebuilds an index's delta HNSW graph in place from its stored
     *     embeddings, using the current HNSW defaults (heuristic neighbor
     *     selection, concurrent one-shot build), and persists the result.
     *     Migration path for indexes ingested before the 2026-06 neighbor-
     *     selection fix (fragmented delta graphs, degraded recall) --
     *     operators POST here once per index instead of re-ingesting.
     *     Loads the live index first if it is not already resident.
     */
    post: operations["rebuildIndexGraph"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/import": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Import documents (auto-process)
     * @description Queues documents for import and automatically starts background
     *     processing (embedding, indexing, compaction). Returns
     *     immediately with status `processing`. Use the `/pending` endpoint
     *     to check progress.
     *
     *     Import keeps each document's text, ID, object `metadata`, expiry and upsert flag. A
     *     document with `vector`, `vector_b64`, `repo_id`, `file_path` or `commit_sha` returns
     *     400: send it to `POST .../documents`, which keeps them. A metadata key with the
     *     reserved `_graphann_` prefix returns 400, and the documents-per-index quota answers
     *     429 `quota_exceeded`, as on `POST .../documents`.
     */
    post: operations["importDocuments"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/pending": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get pending queue status
     * @description Returns the number of documents waiting to be processed.
     */
    get: operations["getPendingStatus"];
    put?: never;
    post?: never;
    /**
     * Clear pending queue
     * @description Discards all pending documents without processing them.
     */
    delete: operations["clearPending"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/process": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Process pending queue
     * @description Synchronously processes all pending documents: embeds them, adds
     *     them to the index, and returns the resulting chunk IDs.
     */
    post: operations["processPending"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/orgs/{orgID}/documents": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Sync documents to an org
     * @description Unified document ingestion endpoint for organizations. Routes
     *     documents to either a **shared** org-level index (with deduplication
     *     by `resource_id`) or a **personal** user-level index, based on the
     *     `shared` flag.
     *
     *     Triggers debounced auto-compaction after ingestion.
     */
    post: operations["syncDocuments"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/orgs/{orgID}/users/{userID}/search": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Multi-index search
     * @description Searches across all of a user's accessible content within an org.
     *     This includes the user's personal indexes and any shared indexes
     *     they have access to, filtered by RBAC rules.
     *
     *     By default returns **all** relevant results from **all** discovered
     *     source types. Use `sources` to restrict to specific integrations.
     *     Results are sorted by distance (best match first) and deduplicated
     *     by `content_id` within each source type.
     */
    post: operations["searchMultiIndex"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/orgs/{orgID}/users/{userID}/indexes": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List user indexes
     * @description Returns all personal indexes for a user within an org.
     */
    get: operations["listUserIndexes"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/orgs/{orgID}/shared/indexes": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List shared indexes
     * @description Returns all shared indexes for the org.
     */
    get: operations["listSharedIndexes"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/embedding-model": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * Hot-swap embedding model (async)
     * @description Queues an async re-embed of every chunk in the index against a
     *     new embedding backend / model. Returns immediately with a
     *     `job_id` that can be polled via `GET /v1/jobs/{jobID}`.
     *
     *     Authorization: requires `Admin` or `Editor` role when auth is
     *     active. In permissive (no-auth) mode this check is skipped.
     *
     *     Conflict semantics: if a reembed job for this index is already
     *     queued or running the request is rejected with 409 and the
     *     existing job id is reported under `error.details.job_id`.
     *
     *     The request is also rejected with 409 (`reembed blocked: <reason>`)
     *     when the index nests sibling shards on the node (`shard_count`
     *     above 1). The re-embed moves the index directory aside and removes
     *     it, so the sibling shards would go with it. No job is queued.
     *
     *     Backends accepted over HTTP are intentionally narrower than the
     *     CLI: `ollama`, `openai`, `local_onnx`. `mock` is rejected.
     */
    patch: operations["switchEmbeddingModel"];
    trace?: never;
  };
  "/v1/jobs": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List jobs across every tenant (admin only)
     * @description Lists jobs. A caller authenticated with a tenant key sees that tenant's jobs; a caller
     *     with the node admin token sees every tenant's jobs. A caller without credentials, in the
     *     default auth mode, sees the jobs of tenants that hold no key. Supports `status`, `cursor`
     *     and `limit` query parameters.
     *
     *     In cluster mode, `scope=cluster` asks every node for its jobs with the caller's
     *     credentials and merges the answers, newest first. Each job then names its `node`.
     *     Jobs live in the memory of the node that runs them, so a node that does not answer
     *     is listed in `nodes_down` and the answer is `partial`. `cursor` is refused with
     *     `scope=cluster`. On a single node, `scope=cluster` returns the local list.
     */
    get: operations["listAllJobs"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/jobs/{jobID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get a job by ID
     * @description Returns the public view of a job (id, kind, tenant/index,
     *     status, progress, timestamps, error). API keys passed when the
     *     job was created are NEVER echoed back.
     *
     *     Authorization: a job of another tenant answers 404, as if it did not exist. Repeated
     *     wrong keys answer 429 with `Retry-After: 60`.
     */
    get: operations["getJob"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/jobs": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List jobs for a tenant
     * @description Lists jobs scoped to a single tenant. Same query parameters as
     *     `GET /v1/jobs`.
     */
    get: operations["listTenantJobs"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/gc": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Run TTL garbage collection on a single index
     * @description Triggers a TTL sweep over the named index. Documents whose
     *     `expires_at` has passed are tombstoned and become eligible for
     *     the next compaction. Returns the number of expired chunks
     *     observed. Manual replacement for the background sweep on
     *     demand — operators may call this after a bulk ingest with TTL
     *     instead of waiting for the periodic timer.
     */
    post: operations["runIndexGC"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/admin/gc": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Run TTL garbage collection across every loaded index
     * @description Cluster-wide TTL sweep. Iterates all loaded indexes and tombstones
     *     documents past their `expires_at`. Same per-index behaviour as
     *     `POST /v1/tenants/{tenantID}/indexes/{indexID}/gc` but takes the
     *     union across the manager's loaded set.
     */
    post: operations["runGlobalGC"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/admin/cleanup-orphans": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Remove orphan compaction directories
     * @description Sweeps `data/.../compaction-tmp-*` directories left behind by
     *     crashed or interrupted compactions. Removes only directories
     *     older than the cutoff (default 1 h) so concurrent in-flight
     *     compactions are not affected. Returns the list of removed paths
     *     and the total bytes freed.
     *
     *     The stale-file sweep is on unless `GRAPHANN_SWEEP_STALE_FILES` or the
     *     `stale_files` query parameter turns it off. When it runs, the
     *     response also carries `stale_files`: the stale `.part` and
     *     `<name>.tmp.<digits>` files that the sweep removed or, under
     *     `dry_run`, would remove. A file counts as stale when it is a regular
     *     file at least 24 h old (a longer `min_age` raises this) and no running
     *     or resumable shard transfer uses its directory.
     *
     *     The response also carries `reembed_spills`: the directories under
     *     `<data-dir>/.reembed-resume` that the sweep removed or, under `dry_run`,
     *     would remove. A spill goes when no running re-embed holds it, it is at
     *     least `min_age` old, and either its index is gone from the catalog or it
     *     is at least 30 days old. `GRAPHANN_SWEEP_REEMBED_SPILLS=0` turns the
     *     hourly sweep of spills off.
     */
    post: operations["cleanupOrphans"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/admin/embed-space": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Fleet-wide embedding-space observability
     * @description Answers "how many indexes are actually being fingerprint-checked,
     *     and which ones are not" without reading logs or shelling into
     *     the box. One row per live catalog index (cold indexes included --
     *     their on-disk header is peeked, not loaded; a deleted index has
     *     no row); `sum(counts.values())` always equals `len(indexes)`.
     */
    get: operations["getEmbedSpaceAdmin"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/admin/api-key-status": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Per-tenant API-key status for the admin UI's Security page
     * @description Reports, per visible tenant, how many active API keys it holds and
     *     whether the per-tenant key rule locks it, plus the node's overall
     *     security posture (strict auth, whether a node admin token is
     *     configured, whether /metrics is public, and whether the per-tenant
     *     key rule's kill switch is on). Never exposes key material or
     *     hashes -- only counts and a derived boolean.
     *
     *     Follows the standard node-wide listing scope: a node admin sees
     *     every tenant; a tenant-authenticated caller sees only its own row;
     *     an anonymous caller (optional/non-strict mode only) sees every
     *     tenant except keyed ones. In strict mode, reaching this endpoint
     *     at all already requires a node admin token or a valid tenant key.
     */
    get: operations["getAPIKeyStatus"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/admin/backups": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List backups across all tenants
     * @description Cross-tenant backup list for the admin UI, with tenant and index
     *     display names attached. Admin only. The route exists only when the
     *     server runs with --backup-dir or --backup-s3-bucket.
     *
     *     Scoping (ruling R23): when the request carries an authenticated
     *     tenant (the same signal the per-tenant backup routes use to reject
     *     a cross-tenant path), the list and the tenant/index name lookups
     *     are restricted to that tenant alone -- a tenant_id naming a
     *     different tenant then returns an empty list, not an error, so the
     *     caller cannot tell "wrong tenant_id" from "that tenant has no
     *     backups". With no tenant in context (the node-operator case),
     *     every tenant is listed, unchanged.
     *
     *     Results are ordered created_at descending, then id descending.
     *     Paging is keyset-based: next_cursor stays correct even when the
     *     backup it was derived from is deleted before the next page is
     *     fetched (no duplicates, no skipped rows).
     */
    get: operations["listAllBackups"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/admin/backups/status": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Scheduled backup status
     * @description Returns the state of the scheduled backup loop on this node. Admin only.
     *     The route exists only when the server runs with --backup-dir or --backup-s3-bucket.
     *     enabled is false when no --backup-cron schedule is configured.
     */
    get: operations["getBackupStatus"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/cluster/nodes": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List cluster nodes + Raft leader (Admin only)
     * @description Returns the current gossip member list with each node's last-seen
     *     timestamp, plus the current Raft leader id. When auth is active
     *     the request must come from a user with `Admin` role.
     *
     *     Single-node / non-clustered deployments return 200 with an empty
     *     node list and `leader` = "" so admin UIs can detect cluster mode
     *     without speculative retries on 503.
     */
    get: operations["listClusterNodes"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/cluster/shards": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List shard placement (Admin only)
     * @description Returns the current shard placement map: per-shard primary,
     *     replica list, and zone placement. Read-only — placement changes
     *     go through the gRPC control plane.
     */
    get: operations["listClusterShards"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/cluster/health": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Cluster health probe
     * @description Cheap aggregate cluster health check. Served without credentials
     *     in the default auth mode; under `--strict-auth` it needs a tenant
     *     key or the node admin token, unlike `/health` and `/ready`.
     *
     *     Returns 200 in `ok` and `degraded` states; 503 in `unhealthy`
     *     (no nodes alive or no Raft leader). Single-node / non-clustered
     *     deployments return 200 with `cluster_size` = 0.
     */
    get: operations["clusterHealth"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/indexes/{indexID}/backups": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Create an index backup
     * @description Snapshots the index into the configured backup storage, a local
     *     directory or an S3-compatible store, and returns the new backup
     *     id plus its manifest. Only registered when the server was started
     *     with `--backup-dir` or `--backup-s3-bucket`; a
     *     registered-but-disabled deployment answers every backup route
     *     with 501 so clients can distinguish "backups are off" from
     *     "route missing" (404).
     *
     *     The server writes the index's in-memory rows to disk before the
     *     snapshot, so rows that no compaction has covered yet are in the
     *     backup. A snapshot with no data is refused with 400. It is never
     *     stored.
     */
    post: operations["createBackup"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/backups": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List a tenant's backups
     * @description Returns every backup summary for the tenant. NOTE:
     *     `BackupSummary` has no JSON struct tags on the server, so its
     *     fields serialize with their Go field names (`ID`, `TenantID`,
     *     `IndexID`, `CreatedAt`, `TotalSize`, `NumChunks`) rather than
     *     the snake_case used everywhere else in this API.
     */
    get: operations["listBackups"];
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/backups/{backupID}/restore": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * Restore a backup into an index
     * @description Creates a new index from the backup. The index is searchable when
     *     the call returns. `dest_index` in the body names the destination
     *     index; the destination tenant is the path tenant. `backupID` is
     *     percent-encoded by the client because a backup id contains
     *     slashes.
     */
    post: operations["restoreBackup"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/backups/{backupID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    /**
     * Delete a backup
     * @description Permanently deletes a backup from storage. `backupID` is
     *     percent-encoded by the client because a backup id contains
     *     slashes.
     */
    delete: operations["deleteBackup"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/api-keys": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * List API keys
     * @description Returns every API key owned by the tenant. Hash and salt are
     *     intentionally omitted; plaintext is unrecoverable post-create.
     */
    get: operations["listAPIKeys"];
    put?: never;
    /**
     * Create an API key
     * @description Provisions a new API key for a user inside the tenant. The
     *     plaintext token is returned EXACTLY ONCE in the `plaintext`
     *     field of the response — the server only persists its argon2id
     *     hash. Lose the plaintext, rotate the key. In a raft cluster the
     *     catalog replicates the hash to every node. A cluster without raft
     *     refuses the request with 403.
     */
    post: operations["createAPIKey"];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/api-keys/{keyID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    /**
     * Revoke an API key
     * @description Permanently deletes the named key. Returns 204 on success and
     *     404 when the key was already revoked or never existed. In a raft
     *     cluster the revoke reaches every node, and the key id cannot be used again.
     */
    delete: operations["revokeAPIKey"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/tenants/{tenantID}/users/{userID}": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    /**
     * Delete a user
     * @description Revokes every API key that the user holds in this tenant and removes the
     *     user record when the record belongs to this tenant. A user ID is a label on
     *     an API key, so a user that only appears on keys is deleted too. Returns 204
     *     on success. Returns 404 when the user has no record and no key in this
     *     tenant, so a repeat of the call and the ID of a user of another tenant both
     *     answer 404 and change nothing. In a raft cluster each revoke reaches every
     *     node. A refused revoke (for example during a leader election) answers 503,
     *     and a retry finishes the delete.
     */
    delete: operations["deleteUser"];
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  "/v1/orgs/{orgID}/llm-settings": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * Get LLM settings
     * @description Returns the LLM configuration for the org. The `api_key` field
     *     is masked (`***` + last four characters) so secrets never leave
     *     the server in plaintext. Returns the package defaults when the
     *     org has no tenant yet — no 404 so the SDK can render a settings
     *     UI on first load.
     */
    get: operations["getLLMSettings"];
    put?: never;
    post?: never;
    /**
     * Reset LLM settings to defaults
     * @description Replaces the stored settings with the package defaults
     *     (provider=ollama, model=llama3.2:3b, base_url=http://localhost:11434).
     *     Idempotent — returns the defaults whether or not the org had
     *     custom settings.
     */
    delete: operations["deleteLLMSettings"];
    options?: never;
    head?: never;
    /**
     * Update LLM settings (partial merge)
     * @description Merges the request body into the existing settings. Fields
     *     omitted from the body keep their previous values. Echoing the
     *     masked sentinel back into `api_key` preserves the stored key —
     *     round-tripping a GET response into PATCH is safe.
     */
    patch: operations["updateLLMSettings"];
    trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    ErrorEnvelope: {
      error: components["schemas"]["APIError"];
    };
    APIError: {
      /**
       * @description Machine-readable error code.
       * @enum {string}
       */
      code:
        | "internal_error"
        | "bad_request"
        | "unauthorized"
        | "forbidden"
        | "not_found"
        | "chunk_uuid_unknown"
        | "conflict"
        | "quota_exceeded"
        | "rate_limited"
        | "validation_error"
        | "index_not_ready"
        | "index_building"
        | "service_unavailable"
        | "payload_too_large"
        | "insufficient_storage"
        | "not_implemented"
        | "bad_gateway"
        | "unprocessable_entity";
      /** @description Human-readable error message. */
      message: string;
      /** @description Optional structured details about the error. */
      details?: unknown;
    };
    HealthResponse: {
      /** @enum {string} */
      status?: "healthy";
    };
    ReadyResponse: {
      /** @enum {string} */
      status?: "ready" | "not ready";
      /** @description Reason when not ready. */
      reason?: string;
    };
    CreateTenantRequest: {
      /** @description Optional custom tenant ID. An ID that exists gets 409, or the existing tenant when the request carries the node admin token. */
      id?: string;
      /** @description Human-readable tenant name. */
      name: string;
    };
    TenantResponse: {
      id?: string;
      name?: string;
      /** Format: date-time */
      created_at?: string;
    };
    TenantQuotaResponse: {
      /** @description Storage quota in GB. 0 means no quota. */
      max_storage_gb: number;
      /**
       * Format: double
       * @description Current on-disk usage in GB, refreshed periodically.
       */
      used_storage_gb: number;
    };
    UpdateTenantQuotaRequest: {
      max_storage_gb: number;
    };
    TenantDetailResponse: {
      id?: string;
      name?: string;
      /** Format: date-time */
      created_at?: string;
      /** Format: date-time */
      updated_at?: string;
    };
    /**
     * @description One element of the tenant listing. This is NOT TenantDetailResponse:
     *     the listing enriches each tenant with `index_count` so admin UIs
     *     avoid one request per tenant, and includes the sanitized metadata
     *     map. GET /v1/tenants/{tenantID} sends neither field.
     */
    TenantListEntry: {
      id?: string;
      name?: string;
      /** Format: date-time */
      created_at?: string;
      /** Format: date-time */
      updated_at?: string;
      /**
       * @description Number of indexes owned by this tenant. Best-effort: a failed
       *     lookup reports 0 for that tenant rather than failing the listing.
       */
      index_count?: number;
      /**
       * @description Operator-set tenant metadata, with any embedded credentials
       *     masked. Absent when the tenant has none.
       */
      metadata?: {
        [key: string]: string;
      };
    };
    ListTenantsResponse: {
      tenants?: components["schemas"]["TenantListEntry"][];
      total?: number;
    };
    /**
     * @description On-disk compression mode for index embeddings. Determines how
     *     compaction persists per-vector data and consequently the storage
     *     footprint and search-time behavior.
     *
     *     - `scalar`: scalar-quantized codes.
     *     - `binary`: binary-quantized codes.
     *     - `pq`: product-quantized codes.
     *     - `recompute`: recomputes embeddings from stored chunk text.
     *
     *     The internal legacy `none` mode is not selectable through this API.
     *
     *     Empty string defers to the server's `--default-compression` flag
     *     (default: `recompute`).
     *
     *     See `docs/COMPRESSION.md` for trade-offs, scale-dependent storage
     *     math, and the migration playbook.
     * @enum {string}
     */
    Compression: "" | "scalar" | "binary" | "pq" | "recompute";
    CreateIndexRequest: {
      /** @description Optional custom index ID for deterministic creation (idempotent). */
      id?: string;
      /** @description Human-readable index name. */
      name: string;
      /** @description Optional description. */
      description?: string;
      /**
       * @description Compression mode for the new index. Optional; when omitted the
       *     server's `--default-compression` value is used. Once set,
       *     controls the on-disk format produced by every subsequent
       *     compaction. To change mode after creation use the offline
       *     `graphann recompact` CLI tool.
       */
      compression?: components["schemas"]["Compression"];
      /**
       * @description If true, skip the exact rerank step during PQ-mode search
       *     (TwoLevelSearcher.RerankRatio = 0). Recall drops ~1-2%;
       *     latency drops 10-50x on the rerank-bound path. No-op for
       *     non-PQ compression modes (`recompute`, `none`, `scalar`,
       *     `binary`) — those have no rerank step to skip. Defaults to
       *     false. See `docs/COMPRESSION.md` § "Approximate-only mode".
       */
      approximate?: boolean;
      /**
       * @description Optional per-index override of the server-wide chunker default
       *     (512 bytes). Bounded to [64, 8192]; must be supplied together
       *     with `chunk_overlap` (both omitted/zero means "use the server
       *     default"). Applied the next time this index's LiveIndex is
       *     opened; does not retroactively rechunk data ingested before the
       *     override was set, and survives restarts and compaction.
       *
       *     The EFFECTIVE chunk size actually used may be smaller than this
       *     value: it is also capped by the configured embedding model's
       *     token limit (for example, a local_onnx model with a short input limit), so no chunk is ever built that the model would silently
       *     truncate. This bound is independent of the [64, 8192] range
       *     checked here — it depends on which embedding model the index
       *     uses — so a chunk_size accepted by this validation can still be
       *     clamped down at chunking time.
       */
      chunk_size?: number;
      /**
       * @description Optional per-index override of the server-wide chunker overlap
       *     default (50 bytes). Must be `>= 0` and strictly less than
       *     `chunk_size`.
       *
       *     Validated here only against `chunk_size`, not against the
       *     embedding model's token-limited EFFECTIVE chunk size (see
       *     `chunk_size` above). The chunker separately caps the overlap it
       *     actually uses to at most a quarter of the effective chunk size,
       *     so an overlap that looks valid against a large `chunk_size` can
       *     still be reduced once the model's token budget shrinks the
       *     effective size.
       */
      chunk_overlap?: number;
      /**
       * @description Per-index cross-encoder reranker, a llama.cpp-compatible
       *     `/v1/rerank` endpoint. When set, searches on this index with
       *     `rerank=true` use it instead of the server-wide `--reranker-url`.
       *     Must be an `http` or `https` URL with a host, at most 2048 bytes.
       *     The URL is operator-provided and is not restricted to public
       *     addresses. Logs show it without credentials, query or fragment.
       *     Empty (the default) uses the server-wide reranker. Creating or
       *     changing it needs the admin role.
       */
      reranker_url?: string;
      /** @description Model name sent in the reranker request body. Requires `reranker_url`. At most 256 bytes. */
      reranker_model?: string;
      /**
       * @description ENV VAR NAME holding the reranker bearer key, sent as
       *     `Authorization: Bearer <value>`. Never send the key itself. The
       *     same name rules and `--embedding-key-env-allowlist` policy as
       *     `embedding_api_key_env` apply. Requires `reranker_url`. A named
       *     variable that is empty at search time counts as a rerank failure.
       */
      reranker_api_key_env?: string;
      /**
       * @description Per-index external chunker. When set, ingest posts each document
       *     to this URL instead of using the in-process chunker (wire
       *     contract: `ExternalChunkerRequest`, `ExternalChunkerResponse`).
       *     Same URL rules as `reranker_url`. `chunk_size` and
       *     `chunk_overlap` are sent as hints. A failed call fails the whole
       *     ingest request with `502`; the server never falls back to the
       *     in-process chunker. Empty (the default) keeps the in-process
       *     chunker. Not replicated by `--raft`: set it on every node.
       */
      chunker_url?: string;
      /** @description ENV VAR NAME holding the chunker bearer key. Same rules as `reranker_api_key_env`. Requires `chunker_url`. */
      chunker_api_key_env?: string;
      /** @description Total timeout of one chunker call in milliseconds. 0 means 10000. Requires `chunker_url`. */
      chunker_timeout_ms?: number;
      /** @description Largest number of chunks one document may yield. More is an error. 0 means 2000. Requires `chunker_url`. */
      chunker_max_chunks?: number;
    };
    UpdateIndexRequest: {
      /** @description New index name. */
      name?: string;
      /** @description New description. */
      description?: string;
      /**
       * @description When true, enables approximate-only PQ-mode search: the exact
       *     rerank step is skipped (TwoLevelSearcher.RerankRatio = 0).
       *     Recall drops ~1-2%; latency drops 10-50x on the rerank-bound
       *     path. No-op for non-PQ compression modes. Change propagates to
       *     a loaded LiveIndex immediately — no restart required.
       */
      approximate?: boolean;
      /**
       * @description Advisory compression preference for the next compaction. Updating
       *     this field does NOT migrate existing on-disk data — it only sets
       *     the mode that LiveIndex.Compact will use the next time it runs.
       *     To migrate existing data immediately, run `graphann recompact`
       *     offline or trigger a manual compaction.
       * @enum {string}
       */
      compression?: "" | "scalar" | "binary" | "pq" | "recompute";
      /**
       * @description Per-index embedding backend override. Remote backends only --
       *     per-index local_onnx instances are deliberately unsupported;
       *     use the process embedder for local models. Setting this to ""
       *     clears the override back to the process-wide embedder.
       * @enum {string}
       */
      embedding_backend?: "" | "ollama" | "openai";
      /**
       * @description Backend model identifier (e.g. "text-embedding-3-small",
       *     "intfloat/multilingual-e5-small"). e5-family models get the
       *     query:/passage: intent prefixes applied automatically by the
       *     openai backend preset.
       */
      embedding_model?: string;
      /**
       * @description Optional override of the backend base URL. SSRF-validated at
       *     PATCH time (public http/https hosts only) and re-guarded at
       *     connect time, so it cannot point at loopback/RFC1918/metadata
       *     ranges, unless the server runs with
       *     `--allow-private-embedding-endpoints`.
       */
      embedding_endpoint?: string;
      /** @description Expected output dimension for the per-index embedding override. */
      embedding_dimension?: number;
      /**
       * @description ENV VAR NAME holding the backend key -- never send the key
       *     itself in this field.
       */
      embedding_api_key_env?: string;
      /**
       * @description Per-index cross-encoder reranker, a llama.cpp-compatible
       *     `/v1/rerank` endpoint. When set, searches on this index with
       *     `rerank=true` use it instead of the server-wide `--reranker-url`.
       *     Must be an `http` or `https` URL with a host, at most 2048 bytes.
       *     The URL is operator-provided and is not restricted to public
       *     addresses. Logs show it without credentials, query or fragment.
       *     Set to an empty string to clear the whole
       *     reranker group. Empty (the default) uses the server-wide reranker. Setting any of these
       *     fields needs the admin role.
       */
      reranker_url?: string;
      /** @description Model name sent in the reranker request body. Requires `reranker_url`. At most 256 bytes. */
      reranker_model?: string;
      /**
       * @description ENV VAR NAME holding the reranker bearer key, sent as
       *     `Authorization: Bearer <value>`. Never send the key itself. The
       *     same name rules and `--embedding-key-env-allowlist` policy as
       *     `embedding_api_key_env` apply. Requires `reranker_url`. A named
       *     variable that is empty at search time counts as a rerank failure.
       */
      reranker_api_key_env?: string;
      /**
       * @description Per-index external chunker. When set, ingest posts each document
       *     to this URL instead of using the in-process chunker (wire
       *     contract: `ExternalChunkerRequest`, `ExternalChunkerResponse`).
       *     Same URL rules as `reranker_url`. `chunk_size` and
       *     `chunk_overlap` are sent as hints. A failed call fails the whole
       *     ingest request with `502`; the server never falls back to the
       *     in-process chunker. Set to an empty string to clear the whole
       *     chunker group. Empty (the default) keeps the in-process chunker. Not replicated by `--raft`: set it on every node.
       */
      chunker_url?: string;
      /** @description ENV VAR NAME holding the chunker bearer key. Same rules as `reranker_api_key_env`. Requires `chunker_url`. */
      chunker_api_key_env?: string;
      /** @description Total timeout of one chunker call in milliseconds. 0 means 10000. Requires `chunker_url`. */
      chunker_timeout_ms?: number;
      /** @description Largest number of chunks one document may yield. More is an error. 0 means 2000. Requires `chunker_url`. */
      chunker_max_chunks?: number;
    };
    /**
     * @description Index metadata as stored by the tenant manager. In the org index lists an index found
     *     on disk but not in the tenant's catalog is listed with `id`, `path` and `status` only;
     *     its counts, dimension and timestamps are zero.
     */
    IndexInfo: {
      id?: string;
      tenant_id?: string;
      name?: string;
      description?: string;
      /** @enum {string} */
      status?: "pending" | "building" | "ready" | "error" | "deleted";
      error?: string;
      /** @description In cluster mode, the cluster total when `cluster.shards_ok` is above zero. */
      num_docs?: number;
      /** @description In cluster mode, the cluster total when `cluster.shards_ok` is above zero. */
      num_chunks?: number;
      dimension?: number;
      /** Format: date-time */
      created_at?: string;
      /** Format: date-time */
      updated_at?: string;
      cluster?: components["schemas"]["ClusterIndexCounts"];
      /**
       * Format: date-time
       * @description Wall-clock time of the most recent successful compaction. Absent when the index
       *     was never compacted (fresh, or compacted before this field existed); callers fall
       *     back to `created_at` in that case.
       */
      last_compacted_at?: string;
      /** @description User ID of the index's creator, if known. */
      created_by?: string;
      /** @description On-disk directory the index is stored under. */
      path?: string;
      /** @description Arbitrary operator-set key/value metadata for this index. */
      metadata?: {
        [key: string]: string;
      };
      /**
       * @description Currently configured compression mode. Reflects the value set at
       *     creation time (or the server default when the request omitted it).
       *     Empty string indicates a legacy index that predates this field; it
       *     will adopt the server default at the next compaction.
       */
      compression?: components["schemas"]["Compression"];
      /**
       * @description True when this index is in approximate-only mode: PQ-mode search
       *     skips the exact rerank step. See `CreateIndexRequest.approximate`
       *     for the full contract. Always false for non-PQ indexes.
       */
      approximate?: boolean;
      /**
       * @description True once the index has ingested at least one client-supplied
       *     (precomputed) vector -- meaning the stored vectors/codes live
       *     in the CLIENT's embedding space, not the server embedder's.
       *     Once set, compacted search paths rank candidates in the
       *     index's own code space and never re-embed candidate texts for
       *     reranking.
       */
      vectors_external?: boolean;
      /**
       * @description Per-index chunker override, if set via
       *     `CreateIndexRequest.chunk_size`. Absent/zero means the server
       *     default (512 bytes) is used. This is the REQUESTED size; the
       *     effective size used at chunking time is also capped by the
       *     index's embedding model's token limit (see
       *     `CreateIndexRequest.chunk_size`) and may be smaller.
       */
      chunk_size?: number;
      /**
       * @description Per-index chunker overlap override, if set via
       *     `CreateIndexRequest.chunk_overlap`. Absent/zero means the
       *     server default (50 bytes) is used. See
       *     `CreateIndexRequest.chunk_overlap` for how this interacts with
       *     the embedding model's token-capped effective chunk size.
       */
      chunk_overlap?: number;
      /**
       * @description Per-index embedding backend override, if configured. Empty
       *     for the default (process-wide embedder). See
       *     `UpdateIndexRequest.embedding_backend`.
       */
      embedding_backend?: string;
      /** @description Per-index embedding model identifier, if `embedding_backend` is set. */
      embedding_model?: string;
      /** @description Per-index embedding backend base URL override, if set. */
      embedding_endpoint?: string;
      /** @description Expected output dimension for the per-index embedding override, if set. */
      embedding_dimension?: number;
      /** @description ENV VAR NAME holding the per-index embedding backend key, if set. */
      embedding_api_key_env?: string;
      /** @description Per-index reranker URL, if set. Absent for an index on the server-wide reranker. See `CreateIndexRequest.reranker_url`. */
      reranker_url?: string;
      /** @description Per-index reranker model name, if set. */
      reranker_model?: string;
      /** @description ENV VAR NAME holding the per-index reranker key, if set. */
      reranker_api_key_env?: string;
      /** @description Per-index external chunker URL, if set. Absent for an index on the in-process chunker. See `CreateIndexRequest.chunker_url`. */
      chunker_url?: string;
      /** @description ENV VAR NAME holding the external chunker key, if set. */
      chunker_api_key_env?: string;
      /** @description Chunker call timeout in milliseconds. Absent means 10000. */
      chunker_timeout_ms?: number;
      /** @description Largest chunk count per document. Absent means 2000. */
      chunker_max_chunks?: number;
    };
    /**
     * @description The content of one index summed over its shards in cluster mode. Each shard counts once,
     *     from its most caught-up replica, so every node reports the same totals once the replicas
     *     converge. Present only on index reads from a cluster node.
     */
    ClusterIndexCounts: {
      /** Format: int64 */
      documents: number;
      /** Format: int64 */
      chunks: number;
      /** Format: int64 */
      bytes: number;
      shards_total: number;
      /** @description Shards with at least one replica that answered. */
      shards_ok: number;
      /** @description True when a shard had no replica that answered, so the totals leave it out. */
      partial: boolean;
    };
    /**
     * @description Body that the server POSTs to an index's `chunker_url`, one request per
     *     document, with `Content-Type: application/json` and, when
     *     `chunker_api_key_env` is set, `Authorization: Bearer <key>`. A document
     *     that is empty or only whitespace is not sent.
     */
    ExternalChunkerRequest: {
      /** @description The document text. */
      text: string;
      /** @description The index's `chunk_size` (hint). 0 when the index sets none. */
      chunk_size: number;
      /** @description The index's `chunk_overlap` (hint). 0 when the index sets none. */
      chunk_overlap: number;
    };
    /**
     * @description Required answer of a chunker: HTTP `200` with this body, at most 16 MiB.
     *     Any other status, a body over the cap, invalid JSON, a redirect to
     *     another scheme, no answer within `chunker_timeout_ms`, zero chunks,
     *     more than `chunker_max_chunks` chunks, or a chunk whose `text` is empty
     *     or whitespace fails the ingest request with `502`. The server stores
     *     `text` of each chunk in order.
     */
    ExternalChunkerResponse: {
      chunks: {
        /** @description Chunk text. Must not be empty. */
        text: string;
        /** @description Optional start offset in the document. Stored as given, 0 when absent. */
        start?: number;
        /** @description Optional end offset in the document. Stored as given, 0 when absent. */
        end?: number;
      }[];
    };
    /**
     * @description Status of one index, including its embedding-space observability
     *     state. The shape is identical whether the index is loaded or cold --
     *     a cold answer is peeked from the on-disk header, so a status query
     *     never loads an index.
     */
    IndexStatusResponse: {
      index_id?: string;
      /** @enum {string} */
      status?: "pending" | "building" | "ready" | "error" | "deleted";
      error?: string;
      /**
       * @description Embedding-space classification of this index. empty means the
       *     index holds no vectors (0 chunks), so there is nothing to
       *     compare -- not a risk signal. It takes precedence over every
       *     other state.
       * @enum {string}
       */
      embed_space_state?:
        | "unknown"
        | "verified"
        | "mismatch"
        | "external_unverified"
        | "external_agree"
        | "external_diverged"
        | "empty";
      /** @description The index's own stored embedding fingerprint. */
      embed_fingerprint?: string;
      /** @description Fingerprint of the embedder this server is currently serving with. */
      server_embed_fingerprint?: string;
      /**
       * @description Mismatch policy in force for THIS index, i.e. the global policy
       *     after any per-index allow-list override.
       * @enum {string}
       */
      embed_space_policy?: "warn" | "refuse_search" | "refuse_open";
      /** @description Human-readable detail for the state. Empty string when there is none. */
      embed_space_detail?: string;
      /**
       * Format: date-time
       * @description When the state was last resolved. Absent if never checked.
       */
      embed_space_checked_at?: string;
    };
    ListIndexesResponse: {
      indexes?: components["schemas"]["IndexInfo"][];
      total?: number;
    };
    /**
     * @description A document to add to an index. The text content can be supplied in
     *     either `text` or `content` -- `content` is an alias for `text`.
     */
    Document: {
      /**
       * @description Your external ID for the document. Set it when you want to replace, read or delete the
       *     document later: it is the only name that all replicas share and that compaction keeps. A
       *     document that you add with a vector and no `id` has no name after compaction, and it can
       *     then not be deleted alone.
       */
      id?: string;
      /** @description Document text content. */
      text?: string;
      /** @description Alias for `text`. If both are provided, `text` takes precedence. */
      content?: string;
      /** @description Arbitrary metadata attached to the document. */
      metadata?: unknown;
      /** @description Repository ID for RBAC filtering. */
      repo_id?: string;
      /** @description File path within the repository. */
      file_path?: string;
      /** @description Git commit SHA. */
      commit_sha?: string;
      /**
       * @description When true, existing chunks with the same external ID are
       *     deleted before this document is queued, making ingest
       *     idempotent by key. Replaces the semantic
       *     DeleteByQuery-then-Import pattern for clients that want
       *     replace-on-reimport semantics.
       */
      upsert?: boolean;
      /**
       * Format: date-time
       * @description Optional RFC3339 timestamp after which this document's
       *     chunks are hidden from search and eligible for GC. Absent
       *     means never.
       */
      expires_at?: string;
      /**
       * @description Optional precomputed embedding. When every document in the
       *     request carries a vector, ingest skips internal embedding
       *     and inserts the vectors directly.
       */
      vector?: number[];
      /**
       * @description The same embedding as `vector`, base64-encoded little-endian
       *     float32 (numpy `astype('<f4').tobytes()` /
       *     `binary.LittleEndian`). An alternative to `vector` for bulk
       *     loads that is cheaper to decode. Set one or the other, never
       *     both.
       */
      vector_b64?: string;
    };
    UpsertResourceRequest: {
      /** @description Full text content for this resource version. */
      text: string;
      /** @description Optional stable external ID (e.g. document UUID). Passed through to chunk metadata. */
      external_id?: string;
      /** @description Optional key/value metadata attached to all chunks. */
      metadata?: {
        [key: string]: string;
      };
      repo_id?: string;
      file_path?: string;
      commit_sha?: string;
      source_type?: string;
      owner_user_id?: string;
      title?: string;
      url?: string;
    };
    UpsertResourceResponse: {
      /** @description The resource ID that was upserted. */
      resource_id?: string;
      index_id?: string;
      /** @description Number of new chunks created. */
      chunks_added?: number;
      /** @description Number of previously-live chunks now tombstoned (reclaimed at next compaction). */
      chunks_tombstoned?: number;
      /**
       * @description `create` when no prior chunks existed; `update` when old chunks were tombstoned.
       * @enum {string}
       */
      operation?: "create" | "update";
    };
    AddDocumentsRequest: {
      documents: components["schemas"]["Document"][];
      /**
       * @description Skips the per-batch full-delta save during a bulk load: data
       *     stays in memory (index marked dirty) and is persisted once
       *     the caller POSTs to `.../flush`. Avoids an O(N^2) full-delta
       *     re-save on every ingest request. Also settable via the
       *     `?defer_save=true` query param. Default false preserves the
       *     per-batch save behavior.
       * @default false
       */
      defer_save: boolean;
      /**
       * @description Enables bulk-ingest mode: in addition to deferring the
       *     per-batch save (`bulk` implies `defer_save`), the per-node
       *     HNSW graph insert is deferred and the delta graph is built
       *     once, concurrently, when the caller POSTs to `.../flush`.
       *     The fast path for large loads. IMPORTANT: bulk-ingested data
       *     is NOT searchable until `.../flush` builds the graph. Also
       *     settable via the `?bulk=true` query param. Default false
       *     preserves the immediately-searchable per-node insert
       *     behavior.
       * @default false
       */
      bulk: boolean;
    };
    AddDocumentsResponse: {
      /** @description Number of documents added. */
      added?: number;
      index_id?: string;
      /**
       * @description IDs of created chunks. These are store.ChunkID values, which are
       *     STRINGS -- earlier revisions of this document typed them as
       *     integers, which no server has ever sent.
       */
      chunk_ids?: string[];
      /**
       * @description Present only when the server minted external IDs during this
       *     ingest. A sharded index requires an external ID per document (it
       *     is the routing key), so documents that arrive without one are
       *     given one; this returns the durable IDs. Absent entirely for
       *     unsharded ingests and for sharded ingests where the client
       *     supplied every ID.
       */
      external_ids?: string[];
      /**
       * @description Advisory only -- the request still succeeds and every document is
       *     still ingested. Currently populated only on the precomputed-vector
       *     path (every document carries `vector`) for a document whose text
       *     exceeds the embedder's estimated token budget. The client already
       *     computed the vector for that exact text, so the document is never
       *     rejected -- but any FUTURE re-embed of the stored text (a
       *     text-ingested index's rerank re-embed, or a model switch/reembed)
       *     will silently truncate it at the model's token limit. Chunk
       *     documents before embedding them to avoid this.
       */
      warnings?: string[];
    };
    /**
     * @description One chunk of a retrieved document. NOT ChunkResponse: this carries
     *     `uuid` plus the RBAC/source fields and omits `document_id`, which the
     *     enclosing GetDocumentResponse states once.
     */
    GetDocumentChunk: {
      /**
       * @description For display. The server can give the number to another chunk after a compaction, a delete or a
       *     restart, so do not store it and do not use it to delete.
       */
      chunk_id?: number;
      uuid?: string;
      text?: string;
      chunk_index?: number;
      /** @description Start byte offset in the original document. */
      start?: number;
      /** @description End byte offset in the original document. */
      end?: number;
      repo_id?: string;
      file_path?: string;
      commit_sha?: string;
    };
    /** @description Every non-deleted chunk of a document, ordered by chunk_index. */
    GetDocumentResponse: {
      index_id?: string;
      document_id?: number;
      /** @description Taken from the first chunk; every chunk of a document shares it. */
      external_id?: string;
      chunks?: components["schemas"]["GetDocumentChunk"][];
      total_chunks?: number;
    };
    DeleteDocumentResponse: {
      deleted_chunks?: number;
      document_id?: number;
      index_id?: string;
    };
    BulkDeleteDocumentsRequest: {
      document_ids: number[];
    };
    BulkDeleteDocumentsResponse: {
      index_id?: string;
      documents_deleted?: number;
      chunks_deleted?: number;
      /** @description Map of document ID to number of chunks deleted. */
      deleted_per_doc?: {
        [key: string]: number;
      };
    };
    BulkDeleteByExternalIDsRequest: {
      /** @description Client-provided external IDs to delete. */
      external_ids: string[];
    };
    BulkDeleteByExternalIDsResponse: {
      index_id?: string;
      documents_deleted?: number;
      chunks_deleted?: number;
      /** @description Map of external ID to number of chunks deleted. */
      deleted_per_id?: {
        [key: string]: number;
      };
    };
    ChunkResponse: {
      /**
       * @description For display. The server can give the number to another chunk after a compaction, a delete or a
       *     restart, so do not store it and do not use it to delete.
       */
      chunk_id?: number;
      text?: string;
      document_id?: number;
      chunk_index?: number;
      /** @description Start byte offset in the original document. */
      start?: number;
      /** @description End byte offset in the original document. */
      end?: number;
      /** @description Set only for an index with more than one shard. */
      external_id?: string;
    };
    DeleteChunksRequest: {
      chunk_ids: number[];
    };
    DeleteChunksResponse: {
      deleted?: number;
      index_id?: string;
    };
    SearchFilter: {
      /**
       * @description Filter results to only include chunks from these repository IDs.
       *     If empty, no filtering is applied.
       */
      repo_ids?: string[];
      /**
       * @description Generic field-equality filter over ChunkMetadata fields. Every
       *     entry must match for a chunk to pass (AND semantics). An empty
       *     or absent map matches all chunks. An unknown key excludes all
       *     chunks (defensive default).
       *
       *     Supported keys: author, author_email, title, url, content_type,
       *     content_id, thread_id, source_type, source_id, source_name,
       *     connector_id, repo_id, file_path, commit_sha, owner_user_id,
       *     resource_id, external_id, shared ("true"/"false"),
       *     document_id (decimal string).
       * @example {
       *       "author": "alice",
       *       "content_type": "email"
       *     }
       */
      equals?: {
        [key: string]: string;
      };
      /**
       * @description Drops the chunk text from every result. Off by default, so
       *     an existing client sees exactly what it saw before. Worth
       *     setting for a caller that already holds the text -- a RAG
       *     pipeline reading from its own store, or a reranking stage
       *     keyed on ids. At k=10, text is 75% of the response body;
       *     skipping it also skips the per-result zstd decompression of
       *     the chunk text store, not just the bytes on the wire.
       * @default false
       */
      omit_text: boolean;
      /**
       * @description Drops the `metadata` field from every result: the document's
       *     sidecar metadata and the chunk fields. Off by default, so an
       *     existing client sees exactly what it saw before. Ids, scores,
       *     order and count equal those of the same request without it;
       *     `expires_at` expiry, `metadata_filter` and `exclude_external_ids`
       *     still decide which rows are returned. Worth setting for a caller
       *     that reads only `id` and `score`: a base row then reads no
       *     metadata block, unless the block table shows an expiring entry
       *     in reach or the request carries a `metadata_filter`. Refused
       *     with 400 when combined with `group_by` (`chunk_count` is
       *     reported in the metadata) or `recency` (it reads a sidecar
       *     field). On a sharded index the shards build full rows and the
       *     coordinator drops the metadata.
       * @default false
       */
      omit_metadata: boolean;
      /**
       * @description Removes chunks whose external ID is in this list. Use case:
       *     strip well-known synthetic docs (e.g. "__seed__") from
       *     results.
       */
      exclude_external_ids?: string[];
      /**
       * @description Requires each key to match the chunk's sidecar metadata.
       *     Keys absent from the chunk's sidecar fail the filter, except
       *     under `$exists: false` and `$nin`. Empty/absent map disables
       *     this filter. All keys, and all operators of one key, AND.
       *
       *     A value is an exact match unless it is an object whose keys
       *     all start with `$`. That object is an operator object with
       *     the operators `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`,
       *     `$in`, `$nin` and `$exists`. Example:
       *     `{"at": {"$gte": "2026-11-03T00:00:00Z"}, "severity": {"$in": [3, 4]}}`.
       *
       *     Comparison is type strict, with no coercion between numbers
       *     and strings. A number operand matches numbers only. A string
       *     operand that parses as RFC3339 matches stored strings that
       *     parse as RFC3339, as instants, so offsets and fractions
       *     compare correctly. Any other string operand compares bytes
       *     against stored strings. `$in` and `$nin` take up to 64
       *     scalars and match scalar stored values only. `$ne` needs the
       *     key to be present. `$eq` and `$ne` accept any JSON value.
       *
       *     An invalid operator returns 400: an unknown `$` name, an
       *     object that mixes `$` keys with other keys, a bool, null,
       *     list or object operand to an ordered operator, a non-list
       *     `$in`, a list over 64 entries, or a non-bool `$exists`. A
       *     literal object value whose keys all start with `$` cannot be
       *     matched exactly. Requests without operator objects behave as
       *     before. On a sharded index an operator filter needs every data
       *     node at filter revision 2. The coordinator discards the rows
       *     of a node without it.
       */
      metadata_filter?: {
        [key: string]: unknown;
      };
    };
    /**
     * @description A freshness boost added to the reranked pool before the cut to `k`.
     *     The boost `weight * 2^(-age/half_life)` goes on the score that orders
     *     the results: `rerank_score` when the reranker ran, `score` otherwise.
     *     `weight` is in the units of that score. `age` is the time since the
     *     RFC3339 string in the sidecar field, clamped at zero. A row whose field
     *     is missing or not RFC3339 keeps its score. With `rerank`, the rerank
     *     pool stays the one `candidate_k` and `k` give without `recency`. The
     *     boost reorders the top `3*k` rows and never adds a row from outside
     *     that pool. The response sets `recency_applied`. A request with
     *     `recency` skips the result cache and returns 400 on a sharded index, in
     *     related mode and in `search/batch`.
     */
    RecencyBoost: {
      /** @description Sidecar metadata key that holds an RFC3339 timestamp. */
      field: string;
      /**
       * @description A Go duration such as `24h`. It must be positive.
       * @example 24h
       */
      half_life: string;
      /**
       * Format: double
       * @description The boost for a row of age zero, in score units. It must be positive and finite.
       */
      weight: number;
    };
    SearchRequest: {
      /** @description Text query for semantic search. */
      query?: string;
      /**
       * @description Raw embedding vector for nearest-neighbor search. Mutually
       *     exclusive with `vector_b64` -- set one or the other, never
       *     both.
       */
      vector?: number[];
      /**
       * @description The query vector as base64-encoded little-endian float32,
       *     the same encoding accepted on ingest -- an alternative to
       *     `vector` that is cheaper to decode (query JSON decoding
       *     measured at 17.5% of server CPU under load). Mutually
       *     exclusive with `vector` -- set one or the other, never both.
       */
      vector_b64?: string;
      /**
       * @description Maximum number of results to return. 0 or a negative value means 10; above 10000 returns 400.
       * @default 10
       */
      k: number;
      filter?: components["schemas"]["SearchFilter"];
      recency?: components["schemas"]["RecencyBoost"];
      /**
       * @description When true, rescore the top-`candidate_k` HNSW candidates with the
       *     server-configured cross-encoder reranker and return the top-`rerank_k`
       *     (or top-`k` if `rerank_k` is unset) by reranker score. Silently no-op
       *     when the server has no reranker configured (none of `--reranker-url`, `--reranker-builtin` or
       *     `--reranker-onnx-model` set),
       *     so flipping this on a non-rerank-aware deployment is safe.
       *
       *     Reranking only applies to the text-`query` path. Vector-only
       *     requests ignore this flag (no text query to feed the cross-encoder).
       * @default false
       */
      rerank: boolean;
      /**
       * @description Size of the first-stage candidate pool fed to the reranker. Effective
       *     only when `rerank=true`. Defaults to `max(4*k, 50)`. Server clamps to
       *     `[k, 1000]`.
       */
      candidate_k?: number;
      /**
       * @description Number of results to return AFTER reranking. Effective only when
       *     `rerank=true`. Defaults to `k`.
       */
      rerank_k?: number;
      /**
       * @description Per-query HNSW search breadth (candidate list size). 0 (the
       *     default) uses the server default. Clamped to a maximum of
       *     2000.
       */
      ef_search?: number;
      /**
       * @description Fuses the dense (semantic) results with a BM25 lexical
       *     ranking via Reciprocal Rank Fusion (RRF), so rare-token /
       *     keyword matches surface alongside semantic ones. Applies to
       *     text `query` searches only -- ignored for vector-only
       *     requests. Default false = dense-only. Safe to flip: falls
       *     back to dense-only results if the lexical index can't be
       *     built.
       * @default false
       */
      hybrid: boolean;
      /**
       * @description Collapses results so no more than `max_per_doc` chunks from
       *     the same source document appear in the response -- a
       *     document chunked into many pieces can otherwise flood top-k
       *     with near-duplicate chunks and crowd out other relevant
       *     documents. Grouped by each result's own `id` (the document's
       *     client-provided external ID, shared by every chunk of one
       *     document on every ingest path), not by the internal
       *     `document_id` in `metadata`. Only `"document"` is supported.
       *     Unset (the default) is dense-only, byte-identical to the
       *     pre-`group_by` behavior. Requires `max_per_doc` to also be
       *     set. Not currently supported on a sharded index -- returns
       *     400. With `rerank`, `candidate_k` bounds the rerank pool
       *     on an index with one chunk per document.
       * @enum {string}
       */
      group_by?: "document";
      /**
       * @description Maximum chunks from the same document allowed in the
       *     results. Required (>= 1) when `group_by` is set; an error if
       *     `group_by` is set and this is unset or less than 1. Ignored
       *     (no effect, no validation) when `group_by` is unset.
       */
      max_per_doc?: number;
      context_budget?: components["schemas"]["ContextBudget"];
      /**
       * @description The external ID of a stored document. When set, the request is a
       *     related search from that document instead of a query: the server
       *     sums the vectors it holds for the document's live chunks (stored
       *     vectors for recent writes, decoded codes for compacted rows),
       *     normalises the sum and searches from it. Results hold one entry
       *     per document and never the source itself, whatever its number of
       *     chunks. No text is embedded. Must not be combined with `query`,
       *     `vector`, `hybrid`, `rerank` or `group_by` (400); `k` is at most
       *     100. `filter` and `ef_search` apply as usual, and `filter` applies
       *     to every hop of a walk. Unknown or deleted document: 404. Not
       *     supported on a sharded index (400). Empty (the default) leaves the
       *     search unchanged. The result cache does not apply.
       */
      related_to?: string;
      /**
       * @description Length of a related walk; needs `related_to`. 1 (the default) is
       *     the direct related search. With 2 or 3 the server expands the
       *     `fanout` best documents of each hop, ranks each hop by codes only,
       *     and scores a path as the product of its hop scores, each clamped
       *     to [0, 1]. Results are the documents reached at hop 2 or later,
       *     ranked by their best path, with `path`, `support` and
       *     `direct_score` set, and the response sets `exhaustive`. A walk of
       *     2 hops runs 1 + `fanout` related searches; one of 3 runs
       *     1 + 2 * `fanout`. On an index too small for the walk to reach `k`
       *     documents, the result is filled with the source's direct related
       *     documents, each with a one-hop `path`.
       */
      hops?: number;
      /**
       * @description Documents each hop of a walk expands, and the length of each hop's
       *     list. Needs `hops` of 2 or 3.
       * @default 10
       */
      fanout: number;
      /**
       * @description Drop walk results that the source's own related list of its 50
       *     nearest documents already holds, so only documents reached through
       *     other documents remain. On an index too small to hold `k` documents
       *     past that list, the list is shortened so that `k` can remain. Needs
       *     `hops` of 2 or 3.
       * @default false
       */
      novel_only: boolean;
      /**
       * Format: float
       * @description Weight of the diverse frontier pick of a walk. Each hop expands
       *     the documents with the best path score minus `diversity` times
       *     their largest similarity to the documents it already picked, so
       *     a near-duplicate or a same-template sibling of a picked document
       *     loses to a distinct one. 0 expands the `fanout` best paths. Needs
       *     `hops` of 2 or 3.
       * @default 0
       */
      diversity: number;
      /**
       * Format: float
       * @description Drop results whose `min_score_on` score is below this value, and
       *     add `answerable` and `min_score_applied` to the response. Absent
       *     leaves the response unchanged. The threshold runs on the final
       *     list, after rerank and `group_by`, so it never changes which
       *     candidates the reranker sees. Needs `min_score_on`. Refused with
       *     `related_to`. Applies to `/search` and `/search/batch` only; gRPC
       *     and org search ignore it.
       *
       *     Scores are comparable within one embedding model, one index and
       *     one reranker. A cosine threshold tuned on one index does not carry
       *     to another, and a threshold stays in force after an embedding or
       *     reranker change, so retune it then.
       */
      min_score?: number;
      /**
       * @description The score `min_score` compares. Required with `min_score`, with
       *     no default. `rerank_score` needs `rerank: true`; if the reranker
       *     did not run (none configured, a failed call, or a vector-only
       *     query) the results come back unfiltered and `min_score_applied`
       *     is false. `score` is refused with `hybrid: true`, because the
       *     hybrid order is RRF and not the order of `score`.
       * @enum {string}
       */
      min_score_on?: "score" | "rerank_score";
    };
    RelatedHop: {
      /** @description External ID of the document this hop reached. */
      id?: string;
      /**
       * Format: float
       * @description Similarity of the hop, as a related search scores it.
       */
      score?: number;
    };
    /**
     * @description Returns the passages of the `k`-result pool that fit a token budget.
     *     Passages are taken in rank order. A passage that does not fit is
     *     skipped and the scan goes on. A passage whose whitespace-normalised
     *     text a kept passage already carries is dropped. Each kept passage
     *     gains `tokens` and `cite`. The response gains `context`. Needs
     *     passage text: it returns 400 with `filter.omit_text`, `group_by` or
     *     `related_to`, and on a sharded index. It bypasses the result cache.
     *     `k` is the pool size. Unset is the legacy response.
     */
    ContextBudget: {
      /** @description The token budget. */
      tokens: number;
    };
    Citation: {
      /** @description The cited sentence, equal to the bytes `[start, end)` of the passage `text`. */
      text: string;
      /** @description UTF-8 byte offset of the sentence start in the passage `text`, on a code point boundary. */
      start: number;
      /** @description UTF-8 byte offset of the sentence end, exclusive. */
      end: number;
    };
    /** @description Set when the request had `context_budget`. */
    ContextInfo: {
      /**
       * @description `local_tokenizer` counts in the vocabulary of the index's bundled
       *     embedding model (an index with its own vectors never uses it).
       *     `byte_bound` uses the text length in bytes, an upper bound for any
       *     tokenizer that spends at least one byte per token. `mixed` is both.
       *     A `local_tokenizer` count is not the count of the client's own model.
       * @enum {string}
       */
      token_count_source: "local_tokenizer" | "byte_bound" | "mixed";
      budget: number;
      /** @description Sum of `tokens` over the returned results; at most `budget`. */
      tokens_used: number;
      /** @description Size of the pool the budget was applied to. */
      candidates: number;
      dropped_duplicates: number;
      /** @description Passages skipped because they did not fit the budget left at their turn. */
      dropped_over_budget: number;
    };
    SearchResult: {
      /**
       * @description Document identifier. Returns the client-provided external ID
       *     when available, otherwise falls back to the integer chunk index
       *     formatted as a string.
       */
      id?: string;
      text?: string;
      /**
       * Format: float
       * @description First-stage cosine similarity (higher is better). Always
       *     populated, regardless of whether reranking ran. Clients can
       *     rely on this single scale across rerank and non-rerank
       *     requests.
       */
      score?: number;
      /**
       * Format: float
       * @description Cross-encoder relevance score, in the reranker's native
       *     scale (typically roughly -10 to 10 for bge-reranker-v2-m3).
       *     Present only when the request set `rerank=true` AND the
       *     server applied the reranker successfully. Absent when the
       *     server has no reranker, the request didn't ask for rerank,
       *     or the reranker errored and the server fell back to
       *     first-stage results. Clients that want the post-rerank
       *     order should sort by `rerank_score` when present and fall
       *     back to `score` otherwise.
       */
      rerank_score?: number;
      /**
       * @description Set by a related walk (`hops` of 2 or 3): the best path from the
       *     source to this document, the source left out. `score` is then the
       *     product of the path's hop scores. A path of one hop marks a direct
       *     related document that fills a walk on a small index.
       */
      path?: components["schemas"]["RelatedHop"][];
      /** @description Set by a related walk; the number of paths the walk found to this document. */
      support?: number;
      /** @description Set with `context_budget`; the token count of `text`, counted as `context.token_count_source` says. */
      tokens?: number;
      /**
       * @description Set with `context_budget` on a text query; up to 2 sentences of
       *     `text` that best match the query, in text order. Absent for a
       *     vector query or when no sentence shares a query term.
       */
      cite?: components["schemas"]["Citation"][];
      /**
       * Format: float
       * @description Set by a related walk; the similarity of this document to the
       *     source itself. A path score well above it marks a relation that a
       *     direct related search would rank low.
       */
      direct_score?: number;
      /** @description Chunk metadata merged with arbitrary user metadata. */
      metadata?: {
        /**
         * @description Internal per-batch document counter. NOT a stable or
         *     globally unique document identity -- it is 0 for every
         *     chunk ingested through the precomputed-vector path, and
         *     can repeat across compactions. `group_by` does not use
         *     it; use the result's own `id` to identify a document.
         */
        document_id?: number;
        /** @description Chunk index within the document. */
        chunk_index?: number;
        /**
         * @description How many candidates for this result's document (grouped
         *     by `id`) appeared in the over-fetched pool the server
         *     examined before applying `max_per_doc` -- not the
         *     document's true total chunk count in the index. Present
         *     only when the request set `group_by`.
         */
        chunk_count?: number;
        /** @description Repository ID for RBAC filtering. */
        repo_id?: string;
        /** @description File path within the repository. */
        file_path?: string;
        /** @description Git commit SHA. */
        commit_sha?: string;
      } & {
        [key: string]: unknown;
      };
    };
    SearchResponse: {
      /**
       * @description Set by a related walk: true when no path the walk left unexplored
       *     can score above its k-th result, so the top k are the best paths
       *     of the whole walk; false when pruning may have hidden a better
       *     path.
       */
      exhaustive?: boolean;
      /** @description Set to true when the request carried a `recency` boost. */
      recency_applied?: boolean;
      results?: components["schemas"]["SearchResult"][];
      /** @description Number of results returned, after any `min_score` threshold. */
      total?: number;
      /**
       * @description Set only when the request carries `min_score` and it was applied.
       *     False when no result reached the threshold, so the index holds
       *     nothing relevant by that measure.
       */
      answerable?: boolean;
      /**
       * @description Set only when the request carries `min_score`. False when
       *     `min_score_on` is `rerank_score` and the reranker did not run; the
       *     results are then unfiltered and `answerable` is absent.
       */
      min_score_applied?: boolean;
      context?: components["schemas"]["ContextInfo"];
      /** @description Whether one or more shards did not return complete results. */
      partial?: boolean;
      /** @description Total shards targeted by a sharded search. */
      shards_total?: number;
      /** @description Shards that returned complete results. */
      shards_ok?: number;
      /** @description Shards the query visited. Lower than shards_total when content routing pruned shards that cannot hold a closer result. */
      shards_probed?: number;
      /** @description Identifiers of degraded shards, when present. */
      degraded_shards?: string[];
      /**
       * @description Whether the server applied reranking. Absent when reranking was not
       *     requested. On a single-node response it is set only for an index with
       *     its own `reranker_url`: `false` means that reranker failed (or no
       *     result had text) and the rows are first-stage. A sharded response always
       *     sets it when `rerank` was requested.
       */
      rerank_applied?: boolean;
    };
    CompactResponse: {
      index_id?: string;
      /**
       * @description Always `compacting`, never `compacted`: compaction runs in the
       *     background and nothing has been merged when this returns. Track
       *     completion via GET /v1/jobs.
       * @enum {string}
       */
      status?: "compacting";
      message?: string;
      /**
       * @description Shard keys (`<index_id>#<seq>`) that this call queued next to the
       *     index itself. Absent when this node hosts no sibling shard of
       *     the index.
       */
      shards?: string[];
    };
    ClearResponse: {
      index_id?: string;
      /** @enum {string} */
      status?: "cleared";
      message?: string;
    };
    /**
     * @description When `is_live` is true, detailed live index stats are returned.
     *     When false, only basic metadata from disk is included.
     */
    LiveStatsResponse: {
      index_id?: string;
      /** @description Whether the index is currently loaded in memory. */
      is_live?: boolean;
      /** @description Embedding dimension (present in both live and non-live responses). */
      dimension?: number;
      /** @description Number of chunks in the compacted base graph. */
      base_chunks?: number;
      /** @description Number of chunks in the uncompacted delta layer. */
      delta_chunks?: number;
      /** @description Chunks rotated out of the active delta and not yet folded into the new base by an in-flight compaction (delta-A). Already counted in total_chunks/live_chunks so those totals don't visibly drop during a compaction window; reported separately so delta_chunks keeps its established meaning (active delta-B only). Always 0 in the not-loaded fallback. */
      frozen_chunks?: number;
      /** @description Total chunks (base + delta). */
      total_chunks?: number;
      /** @description Number of deleted chunks. */
      deleted_chunks?: number;
      /** @description Active chunks (total - deleted). */
      live_chunks?: number;
      /** @description Number of documents. */
      documents?: number;
      /** @description Whether the delta layer has uncompacted changes. */
      is_dirty?: boolean;
      /**
       * Format: int64
       * @description On-disk size of the compacted base index directory.
       */
      base_bytes?: number;
      /**
       * Format: int64
       * @description On-disk size of the uncompacted delta layer files.
       */
      delta_bytes?: number;
      /**
       * Format: int64
       * @description On-disk size of embedding-derived files kept in the index (quantized codes/models, PCA, hub cache).
       */
      embedding_sidecar_bytes?: number;
      /**
       * Format: int64
       * @description Uncompressed baseline: what the live chunks' embeddings would weigh as full float32 (live_chunks * dimension * 4). Pair with index_size_bytes for the storage-savings ratio.
       */
      raw_bytes?: number;
      /**
       * Format: int64
       * @description Persisted on-disk index size (base_bytes + delta_bytes). 0 in the not-loaded fallback where a disk walk isn't performed.
       */
      index_size_bytes?: number;
      /**
       * Format: double
       * @description raw_bytes / index_size_bytes (how many times smaller the index is than the raw float32 vectors). 0 before anything is persisted.
       */
      compression_ratio?: number;
      /** @description Rebuild advisory (live responses only): number of tombstoned chunks in the compacted base. Always 0 in the not-loaded fallback. */
      base_deleted_chunks?: number;
      /**
       * Format: double
       * @description Rebuild advisory: fraction of the compacted base that is tombstoned (base_deleted_chunks / base size). Always 0 in the not-loaded fallback.
       */
      base_deleted_fraction?: number;
      /** @description Rebuild advisory: true when base_deleted_fraction exceeds the ~5% threshold. Advisory only -- the server never auto-compacts on it. Always false in the not-loaded fallback. */
      rebuild_recommended?: boolean;
      /**
       * @description Chunk count: the live chunk count of a loaded index, or the stored count from
       *     metadata in the fallback.
       */
      num_chunks?: number;
      /**
       * @description Document count: the live document count of a loaded index, or the stored count
       *     from metadata in the fallback.
       */
      num_docs?: number;
    };
    ImportDocumentsRequest: {
      documents: components["schemas"]["Document"][];
    };
    ImportDocumentsResponse: {
      imported?: number;
      /**
       * @description Numbers of the import queue, in the order of the request. They are not document IDs of the
       *     index, so do not send them to another route. Use `external_ids`.
       */
      document_ids?: number[];
      /**
       * @description The external ID of each document, in the order of the request. It is the `id` of the
       *     document, or an ID that the server makes. It names the document in
       *     `DELETE .../documents/by-external-id` and in `GET .../documents`.
       */
      external_ids?: string[];
      index_id?: string;
      pending_total?: number;
      /** @enum {string} */
      status?: "processing";
      message?: string;
    };
    PendingStatusResponse: {
      index_id?: string;
      pending_count?: number;
    };
    ProcessPendingResponse: {
      index_id?: string;
      processed?: number;
      chunks_created?: number;
      /** @description store.ChunkID values -- strings, as in AddDocumentsResponse. */
      chunk_ids?: string[];
    };
    ClearPendingResponse: {
      index_id?: string;
      /** @enum {string} */
      status?: "cleared";
      message?: string;
    };
    SyncDocumentInput: {
      /** @description Deduplication key. Required when `shared` is true. */
      resource_id?: string;
      /** @description Document text content. */
      text?: string;
      /**
       * @description Key-value metadata. Recognized keys include: `repo_id`,
       *     `file_path`, `commit_sha`, `title`, `author`, `url`,
       *     `resource_type`, `created_at` (RFC3339), `author_email`,
       *     `source_id`, `source_name`, `connector_id`, `content_id`,
       *     `content_type`, `thread_id`.
       */
      metadata?: {
        [key: string]: string;
      };
    };
    SyncDocumentsRequest: {
      /** @description ID of the user performing the sync. */
      user_id: string;
      /**
       * @description Integration source type (e.g. `github`, `confluence`, `slack`,
       *     `gmail`, `gdocs`).
       */
      source_type: string;
      /**
       * @description When true, documents are added to a shared org-level index with
       *     deduplication by `resource_id`. When false, documents go to the
       *     user's personal index.
       * @default false
       */
      shared: boolean;
      documents: components["schemas"]["SyncDocumentInput"][];
    };
    SyncDocumentsResponse: {
      synced?: number;
      org_id?: string;
      user_id?: string;
      source_type?: string;
      /** @enum {string} */
      index_type?: "personal" | "shared";
    };
    MultiSearchRequest: {
      /** @description Text query for semantic search. */
      query: string;
      /**
       * @description Maximum results. 0 (default), a negative value or a value above 10000 means 10000.
       * @default 0
       */
      k: number;
      /**
       * @deprecated
       * @description Deprecated: use `k` instead.
       */
      max_results?: number;
      /**
       * @description Filter by source types (e.g. `["github", "slack"]`). Empty
       *     searches all discovered sources.
       */
      sources?: string[];
      /**
       * @description Search expansion factor for HNSW traversal. 0 or a negative value means 500; above 2000 is clamped to 2000.
       * @default 500
       */
      ef_search: number;
      /**
       * @description Include chunk text content in results.
       * @default false
       */
      include_text: boolean;
      /**
       * Format: int64
       * @description Unix timestamp -- only return results created after this time.
       */
      start_time?: number;
      /**
       * Format: int64
       * @description Unix timestamp -- only return results created before this time.
       */
      end_time?: number;
      /**
       * Format: float
       * @description Maximum cosine distance for results. Lower values mean stricter
       *     matching (0 = perfect match, 1 = orthogonal). Values less than or
       *     equal to zero are treated as the default (0.5).
       * @default 0.5
       */
      distance_threshold: number;
    };
    MultiSearchResult: {
      chunk_id?: number;
      /** @description Chunk text (only when `include_text` is true). */
      text?: string;
      /**
       * Format: float
       * @description Cosine distance from query (lower is better).
       */
      distance?: number;
      source_type?: string;
      repo_id?: string;
      /**
       * @description Metadata fields such as `file_path`, `commit_sha`, `title`,
       *     `url`, `author_name`, `author_email`, `source_id`,
       *     `source_name`, `connector_id`, `content_id`, `content_type`,
       *     `thread_id`, `resource_id`, `owner_user_id`.
       */
      metadata?: {
        [key: string]: unknown;
      };
      /**
       * Format: int64
       * @description Unix timestamp when the content was created.
       */
      created_at?: number;
      /** @description Whether this result is from a shared index. */
      shared?: boolean;
    };
    MultiSearchResponse: {
      results?: components["schemas"]["MultiSearchResult"][];
      total?: number;
      query?: string;
      org_id?: string;
      user_id?: string;
    };
    OrgIndexListResponse: {
      indexes?: components["schemas"]["IndexInfo"][];
      total?: number;
      org_id?: string;
      user_id?: string;
    };
    SharedIndexListResponse: {
      indexes?: components["schemas"]["IndexInfo"][];
      total?: number;
      org_id?: string;
    };
    DeleteTenantResponse: {
      /** @enum {boolean} */
      deleted?: true;
      tenant_id?: string;
      name?: string;
    };
    SwitchEmbeddingModelRequest: {
      /**
       * @description Destination embedding backend. The HTTP API intentionally
       *     rejects `mock` — it is CLI-only.
       * @enum {string}
       */
      embedding_backend: "ollama" | "openai" | "local_onnx";
      /** @description Destination model identifier. */
      model: string;
      /** @description Expected output dimension for the destination model. */
      dimension: number;
      /**
       * @description Optional URL (ollama / openai) or filesystem path
       *     (local_onnx) to override the default endpoint. Endpoints
       *     with shell metacharacters are rejected.
       */
      endpoint_override?: string;
      /**
       * @description Optional API key for the destination backend. Carried in
       *     memory only — never echoed back in the job JSON.
       */
      api_key?: string;
    };
    SwitchEmbeddingModelResponse: {
      job_id?: string;
      /** @enum {string} */
      status?: "queued";
    };
    JobProgress: {
      chunks_done?: number;
      chunks_total?: number;
    };
    /**
     * @description Public view of an async job. The internal `Params.APIKey` is
     *     never serialized.
     */
    Job: {
      job_id?: string;
      /**
       * @description `reembed` is a hot model switch. `compaction`, `backup` and `restore` are records of
       *     work the schedulers and handlers run, listed so they show in the job views.
       * @enum {string}
       */
      kind?: "reembed" | "compaction" | "backup" | "restore";
      tenant_id?: string;
      index_id?: string;
      /** @enum {string} */
      status?: "queued" | "running" | "completed" | "failed";
      progress?: components["schemas"]["JobProgress"];
      /** Format: date-time */
      created_at?: string;
      /** Format: date-time */
      started_at?: string;
      /** Format: date-time */
      completed_at?: string;
      error?: string;
    };
    JobListResponse: {
      jobs?: components["schemas"]["Job"][];
      /** @description Number of jobs in this page. */
      total?: number;
      /** @description Cursor to pass back as `?cursor=` for the next page. */
      next_cursor?: string;
    };
    /** @description Body of `GET /v1/jobs?scope=cluster` on a cluster node. */
    ClusterJobs: {
      /** @description The jobs of every node that answered, newest first. */
      jobs: (components["schemas"]["Job"] & {
        /** @description The node that holds the job. */
        node?: string;
      })[];
      /** @description Nodes that did not answer or sent an unreadable answer. */
      nodes_down: string[];
      /** @description Number of jobs in `jobs`. */
      total: number;
      /** @description Number of nodes that the cluster knows. */
      nodes_total: number;
      /** @description Number of nodes that answered. */
      nodes_ok: number;
      /** @description True when one or more nodes did not answer. */
      partial: boolean;
    };
    /**
     * @description Body of `POST /v1/tenants/{tenantID}/indexes/{indexID}/gc`, written by
     *     IncrementalHandlers.RunGC.
     */
    GCResponse: {
      index_id: string;
      /** @description Number of expired documents deleted by the sweep. */
      deleted_count: number;
    };
    /**
     * @description Body of `POST /v1/admin/gc`, written by IncrementalHandlers.RunGCAll.
     *     Reports the total across every loaded index; there is no per-index
     *     breakdown and no count of indexes swept.
     */
    AdminGCResponse: {
      /** @description Total expired documents deleted across all loaded indexes. */
      deleted_count: number;
    };
    /**
     * @description Body of `POST /v1/admin/cleanup-orphans`. `min_age` and `dry_run` echo
     *     the values the server actually applied, so a caller can confirm which
     *     cutoff was used. When `dry_run` is true, `removed` lists what *would*
     *     have been removed and nothing is deleted.
     */
    AdminCleanupResponse: {
      /** @description Absolute paths removed (or, under dry_run, that would be removed). */
      removed: string[];
      /** Format: int64 */
      freed_bytes: number;
      /**
       * @description Minimum-age cutoff actually applied, as a Go duration string.
       * @example 1h
       */
      min_age: string;
      /** @description Echoes whether the sweep was a dry run. */
      dry_run: boolean;
      stale_files?: components["schemas"]["CleanupStaleFiles"];
      /** @description Absolute paths of abandoned re-embed spill directories removed (or, under dry_run, that would be removed). */
      reembed_spills?: string[];
    };
    /**
     * @description Result of the stale `.part` and temporary file sweep of
     *     `POST /v1/admin/cleanup-orphans`. Present only when the sweep ran.
     *     When `dry_run` is true, `removed` lists what a real run would remove
     *     and nothing is deleted.
     */
    CleanupStaleFiles: {
      /** @description Absolute paths removed (or, under dry_run, that would be removed). */
      removed: string[];
      /**
       * Format: int64
       * @description Size of the files in `removed`.
       */
      freed_bytes: number;
      /** @description Number of files whose removal or listing failed. The sweep goes on after each. */
      failed: number;
      /** @description Number of stale-looking files kept because a running or resumable transfer uses their directory. */
      protected: number;
      /**
       * @description Set when the sweep did not run to the end, for example when the transfer
       *     state was unreadable. Nothing is removed in that case.
       */
      error?: string;
    };
    /** @description One backup row in GET /v1/admin/backups. */
    AdminBackupRow: {
      /** @description Opaque backup id, also the storage key prefix. */
      id: string;
      tenant_id: string;
      /** @description Empty when the owning tenant no longer exists. */
      tenant_name: string;
      index_id: string;
      /** @description Empty when the owning index no longer exists. */
      index_name: string;
      /** Format: date-time */
      created_at: string;
      /** Format: int64 */
      total_size: number;
      num_chunks: number;
    };
    /** @description Body of `GET /v1/admin/backups`. */
    AdminBackupList: {
      backups: components["schemas"]["AdminBackupRow"][];
      /** @description Opaque cursor for the next page. Empty on the last page. */
      next_cursor: string;
      /** @description Count of backups matching the filters, before paging. */
      total: number;
    };
    /**
     * @description Body of `GET /v1/admin/backups/status`. `enabled`, `keep`, `runs_ok`
     *     and `runs_failed` are always present in the response, so they come
     *     back zero-valued (`enabled: false`, `keep: 0`, `runs_ok: 0`,
     *     `runs_failed: 0`) rather than omitted when no --backup-cron
     *     schedule is configured. Every other field (`schedule`,
     *     `interval_seconds`, `next_run`, `last_run`, `last_success`,
     *     `last_run_ok`) is absent until the scheduler has populated it.
     */
    BackupScheduleStatus: {
      /** @description True once a scheduler is running (--backup-cron and either --backup-dir or --backup-s3-bucket set). */
      enabled: boolean;
      /**
       * @description The cron spec the scheduler was started with.
       * @example 0 2 * * *
       */
      schedule?: string;
      /** @description Number of backups retained per index after each run. */
      keep: number;
      /**
       * Format: int64
       * @description Cadence derived from the cron spec, in seconds.
       */
      interval_seconds?: number;
      /**
       * Format: date-time
       * @description Timestamp of the next scheduled run.
       */
      next_run?: string;
      /**
       * Format: date-time
       * @description Timestamp of the most recent run, successful or not.
       */
      last_run?: string;
      /**
       * Format: date-time
       * @description Timestamp of the most recent successful run.
       */
      last_success?: string;
      /** @description Whether the most recent run succeeded. */
      last_run_ok?: boolean;
      /**
       * Format: int64
       * @description Total successful runs since the process started.
       */
      runs_ok: number;
      /**
       * Format: int64
       * @description Total failed runs since the process started.
       */
      runs_failed: number;
    };
    ClusterNodeView: {
      id?: string;
      addr?: string;
      zone?: string;
      /** @enum {string} */
      state?: "alive" | "suspect" | "dead";
      /** Format: date-time */
      last_seen?: string;
    };
    ClusterShardView: {
      id?: string;
      primary?: string;
      replicas?: string[];
      zone_placement?: {
        [key: string]: string;
      };
    };
    ListClusterNodesResponse: {
      nodes?: components["schemas"]["ClusterNodeView"][];
      leader?: string;
    };
    ListClusterShardsResponse: {
      shards?: components["schemas"]["ClusterShardView"][];
      /** @description Configured replication factor. */
      rf?: number;
    };
    ClusterHealthResponse: {
      /** @enum {string} */
      status?: "ok" | "degraded" | "unhealthy";
      cluster_size?: number;
      alive_nodes?: number;
      raft_has_leader?: boolean;
      under_replicated_shards?: number;
    };
    CreateAPIKeyRequest: {
      /**
       * @description Owning user ID (`u_` prefix). Without `role`, it must name an
       *     existing user inside the tenant. With `role`, it may name a new
       *     principal: the key record stores the role.
       */
      user_id: string;
      /** @description Human-readable label stored alongside the key. */
      name: string;
      /**
       * @description Role the key carries. Required when `user_id` does not name an
       *     existing user. When it names one, the role must equal that
       *     user's role. Mint an `admin` key first: once a tenant has a key,
       *     only an admin key of that tenant can create or revoke keys.
       * @enum {string}
       */
      role?: "admin" | "editor" | "viewer";
    };
    CreateAPIKeyResponse: {
      /** @description Stable key identifier (e.g. `k_abc123`). */
      id: string;
      name: string;
      user_id: string;
      /**
       * @description The plaintext API token. RETURNED EXACTLY ONCE. The server
       *     stores only the argon2id hash; losing this value requires
       *     rotating the key.
       */
      plaintext: string;
      /** Format: date-time */
      created_at: string;
    };
    APIKeyListItem: {
      id: string;
      user_id: string;
      name: string;
      /** Format: date-time */
      created_at: string;
      /**
       * Format: date-time
       * @description Set when the key has been validated at least once.
       */
      last_used_at?: string;
    };
    ListAPIKeysResponse: {
      api_keys: components["schemas"]["APIKeyListItem"][];
    };
    LLMSettings: {
      /** @enum {string} */
      provider?: "openai" | "ollama" | "anthropic";
      model?: string;
      /**
       * @description On read this field is masked (`***` + last four characters).
       *     On write a masked sentinel preserves the existing key.
       */
      api_key?: string;
      /**
       * @description Optional base URL override. SSRF-validated server-side: only
       *     public http and https hosts are accepted, whatever the
       *     embedding-endpoint switches say.
       */
      base_url?: string;
      /** Format: double */
      temperature?: number;
      max_tokens?: number;
    };
    /**
     * @description Partial update body. Only the fields present here are applied;
     *     absent fields keep their previous values. Echoing the masked
     *     `api_key` value preserves the stored secret.
     */
    LLMSettingsPatch: {
      /** @enum {string} */
      provider?: "openai" | "ollama" | "anthropic";
      model?: string;
      api_key?: string;
      base_url?: string;
      /** Format: double */
      temperature?: number;
      max_tokens?: number;
    };
    LicenseEntitlements: {
      /** Format: int64 */
      max_tenants?: number;
      /** Format: int64 */
      max_memory_bytes?: number;
      max_cpu?: number;
      /** Format: int64 */
      max_disk_bytes?: number;
    };
    /** @description Snapshot of this node's current license state. */
    LicenseStatus: {
      /** @enum {string} */
      state?: "unlicensed" | "active" | "grace" | "expired" | "mismatch";
      license_id?: string;
      /**
       * Format: int64
       * @description Unix timestamp the license expires, if bound.
       */
      not_after?: number;
      entitlements?: components["schemas"]["LicenseEntitlements"];
      current_fingerprint?: string;
      /** @description Fingerprint the license is bound to, if activated. */
      bound_fingerprint?: string;
      fingerprint_match?: boolean;
      /**
       * Format: int64
       * @description Unix timestamp the grace period ends, if in the grace state.
       */
      grace_deadline?: number;
      last_error?: string;
    };
    LicenseAuditEvent: {
      /** Format: date-time */
      time?: string;
      state?: string;
      detail?: string;
    };
    ListDocumentEntry: {
      /** @description The document's external ID. */
      id?: string;
      text?: string;
      metadata?: {
        [key: string]: unknown;
      };
    };
    ListDocumentsResponse: {
      documents?: components["schemas"]["ListDocumentEntry"][];
      /**
       * @description Cursor to pass back as `?cursor=` for the next page. Absent on the last page. A
       *     partial page always carries it.
       */
      next_cursor?: string;
      /**
       * @description Whether one or more shards did not answer, so the page can lack their documents.
       *     Set only for an index with more than one shard, like the three fields below.
       */
      partial?: boolean;
      /** @description Shards of the index. */
      shards_total?: number;
      /** @description Shards that answered this page. */
      shards_ok?: number;
      /** @description Identifiers of the shards that did not answer, when present. */
      degraded_shards?: string[];
    };
    /** @description How many shards answered a listing. `error.details` of a `503` listing answer. */
    ListShardStatus: {
      partial: boolean;
      shards_total: number;
      shards_ok: number;
      degraded_shards?: string[];
    };
    BatchSearchRequest: {
      /** @description Up to 128 independent queries, each valid on its own against `/search`. */
      queries: components["schemas"]["SearchRequest"][];
    };
    BatchSearchResult: {
      /** @description As `SearchResponse.exhaustive`, for a related walk in the batch. */
      exhaustive?: boolean;
      results?: components["schemas"]["SearchResult"][];
      total?: number;
      /** @description As `SearchResponse.answerable`, for a query that sets `min_score`. */
      answerable?: boolean;
      /** @description As `SearchResponse.min_score_applied`, for a query that sets `min_score`. */
      min_score_applied?: boolean;
      context?: components["schemas"]["ContextInfo"];
      /** @description Set when this one query failed, with an empty `results` and a `total` of 0; the rest of the batch is unaffected. */
      error?: string;
    };
    BatchSearchResponse: {
      /** @description One entry per request query, in the same order. */
      responses?: components["schemas"]["BatchSearchResult"][];
    };
    FlushIndexResponse: {
      /** @enum {boolean} */
      flushed?: true;
    };
    RebuildGraphResponse: {
      /** @enum {boolean} */
      rebuilt?: true;
      /** @description Number of chunks the delta graph was rebuilt from. */
      chunks?: number;
      /**
       * Format: int64
       * @description Wall-clock rebuild time in milliseconds.
       */
      wall_ms?: number;
    };
    CompactAllSkipped: {
      index_id?: string;
      reason?: string;
    };
    CompactAllResponse: {
      tenant_id?: string;
      total_indexes?: number;
      /** @description IDs of indexes newly scheduled by this request. */
      queued?: string[];
      queued_count?: number;
      /** @description Indexes already queued or in flight, skipped rather than re-queued. */
      skipped?: components["schemas"]["CompactAllSkipped"][];
      skipped_count?: number;
      message?: string;
    };
    EmbedSpaceIndexRow: {
      index_id?: string;
      tenant_id?: string;
      /** @description Whether this index is currently resident in memory (vs. classified by peeking its on-disk header). */
      loaded?: boolean;
      /**
       * @description empty means the index holds no vectors (num_chunks == 0), so
       *     there is nothing to compare -- not a risk signal. It takes
       *     precedence over every other state, including a stamped mismatch
       *     or an external state.
       * @enum {string}
       */
      state?:
        | "unknown"
        | "verified"
        | "mismatch"
        | "external_unverified"
        | "external_agree"
        | "external_diverged"
        | "empty";
      /** @description The index's own stored embedding fingerprint. */
      embed_fingerprint?: string;
      detail?: string;
      /**
       * @description This index's chunk count. 0 is exactly the condition that
       *     resolves state to "empty".
       */
      num_chunks?: number;
      /**
       * Format: date-time
       * @description When this row's state was last resolved. Absent if never checked.
       */
      checked_at?: string;
    };
    EmbedSpaceAdminResponse: {
      /** @description Model name of the process-wide serving embedder. */
      server_model?: string;
      server_dimension?: number;
      server_embed_fingerprint?: string;
      /**
       * @description Fleet-level mismatch policy resolved from
       *     GRAPHANN_EMBEDDER_MISMATCH_POLICY. Global only -- per-index
       *     allow-list overrides are visible on each index's own status
       *     endpoint, not here.
       * @enum {string}
       */
      policy?: "warn" | "refuse_search" | "refuse_open";
      /**
       * @description Count of indexes per state. Always has all seven
       *     EmbedSpaceState keys present, even at zero, so callers can
       *     distinguish "no indexes in this state" from "this state
       *     doesn't exist". sum(counts.values()) == len(indexes).
       */
      counts?: {
        [key: string]: number;
      };
      indexes?: components["schemas"]["EmbedSpaceIndexRow"][];
    };
    APIKeyStatusTenantRow: {
      tenant_id: string;
      tenant_name: string;
      /** @description Number of active (non-revoked) API keys this tenant holds. */
      active_keys: number;
      /**
       * @description Whether the tenant may be addressed only with one of its own
       *     keys (the per-tenant key rule): active_keys > 0 AND the rule's
       *     kill switch (GRAPHANN_TENANT_KEY_ENFORCEMENT=off) is not set.
       */
      locked: boolean;
    };
    APIKeyStatusResponse: {
      /**
       * @description Scoped to the caller: every tenant for a node admin, only the
       *     caller's own tenant for a tenant-authenticated caller, or
       *     every tenant except keyed ones for an anonymous caller.
       */
      tenants: components["schemas"]["APIKeyStatusTenantRow"][];
      strict_auth: boolean;
      /** @description Whether the node admin token (--admin-token) is set. Never the token itself. */
      admin_token_configured: boolean;
      metrics_public: boolean;
      /** @description False only when GRAPHANN_TENANT_KEY_ENFORCEMENT=off. */
      tenant_key_enforcement: boolean;
    };
    BackupChunkInfo: {
      /** @description Storage key for this chunk. */
      key?: string;
      /**
       * Format: int64
       * @description Compressed on-storage size in bytes.
       */
      size?: number;
      sha256?: string;
      /** Format: int64 */
      uncompressed_size?: number;
    };
    BackupMeta: {
      tenant_id?: string;
      index_id?: string;
      graphann_version?: string;
      description?: string;
      labels?: {
        [key: string]: string;
      };
    };
    BackupManifest: {
      version?: number;
      /** @description Same value as the backup id returned alongside the manifest. */
      id?: string;
      /** Format: date-time */
      created_at?: string;
      meta?: components["schemas"]["BackupMeta"];
      chunks?: components["schemas"]["BackupChunkInfo"][];
      /** Format: int64 */
      total_size?: number;
    };
    CreateBackupResponse: {
      backup_id?: string;
      manifest?: components["schemas"]["BackupManifest"];
    };
    /**
     * @description Condensed view returned by list-backups. NOTE: this struct has
     *     no JSON tags on the server, so the field names below are the Go
     *     field names verbatim (capitalized), not the snake_case used
     *     elsewhere in this API.
     */
    BackupSummary: {
      ID?: string;
      TenantID?: string;
      IndexID?: string;
      /** Format: date-time */
      CreatedAt?: string;
      /** Format: int64 */
      TotalSize?: number;
      NumChunks?: number;
    };
    ListBackupsResponse: {
      backups?: components["schemas"]["BackupSummary"][];
    };
    RestoreBackupRequest: {
      /** @description Must be a new, unused index id -- restore creates it and refuses to overwrite an existing index (index ids are global across tenants). */
      dest_index: string;
      /** @description Display name for the restored index. Defaults to "<source name> (restored)" when omitted. */
      name?: string;
      /**
       * @description Also remove from the restored index the document IDs that the source index no longer holds.
       *     The server cannot do this when the source index is gone, was created after the backup, or
       *     when it runs with --raft. The restore still succeeds and `later_deletes` is `not_applied`.
       * @default false
       */
      apply_later_deletes: boolean;
    };
    RestoreBackupResponse: {
      /** @enum {string} */
      status?: "restored";
      index_id?: string;
      /** @enum {string} */
      later_deletes?: "applied" | "not_applied";
      /** @description Always set. States what the restored index can hold that was deleted or changed after the backup. */
      warning?: string;
      /** @description Number of document IDs removed by apply_later_deletes. */
      deleted_ids?: number;
    };
    DeleteBackupResponse: {
      /** @enum {string} */
      status?: "deleted";
    };
  };
  responses: {
    /** @description Bad request. */
    BadRequest: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "bad_request",
         *         "message": "Invalid tenant ID format"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /**
     * @description An external service of the index failed: its `chunker_url` returned an
     *     error, an oversize or invalid body, zero chunks for a non-empty
     *     document, too many chunks, or did not answer within
     *     `chunker_timeout_ms`. Error code `bad_gateway`. The request stored
     *     nothing. Retry once the service works.
     */
    BadGateway: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "bad_gateway",
         *         "message": "external chunker failed (https://chunker.internal/split): status 500"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Validation error. */
    ValidationError: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "validation_error",
         *         "message": "Tenant name is required"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Resource not found. */
    NotFound: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "not_found",
         *         "message": "Index not found"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /**
     * @description Too many requests: a tenant over its share of the search
     *     concurrency gate under `--strict-auth`, a tenant over the search
     *     rate of a cluster node (`--query-rate`, `--query-burst`), too many
     *     document listings at the same time on a cluster node, or
     *     repeated wrong keys from one client address. Error code
     *     `rate_limited`. Wait for `Retry-After` seconds, then retry.
     */
    RateLimited: {
      headers: {
        "Retry-After": components["headers"]["RetryAfter"];
        [name: string]: unknown;
      };
      content: {
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description The request body is larger than 16 MiB. Error code `payload_too_large`. */
    PayloadTooLarge: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /**
     * @description Authentication required. Returned when a presented API key is not
     *     valid, and when the addressed tenant has at least one API key but
     *     the request carries none (per-tenant key rule; see
     *     docs/SECURITY.md). Strict auth returns it for every request
     *     without a valid tenant header and key.
     */
    Unauthorized: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "unauthorized",
         *         "message": "Authentication required"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Access denied. */
    Forbidden: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "forbidden",
         *         "message": "Index does not belong to this tenant"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Quota exceeded. */
    QuotaExceeded: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "quota_exceeded",
         *         "message": "Queries quota exceeded"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Index is not ready for queries. */
    IndexNotReady: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "index_not_ready",
         *         "message": "Index is not ready for queries"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Internal server error. */
    InternalError: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "internal_error",
         *         "message": "an internal error occurred"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /** @description Feature not yet implemented. */
    NotImplemented: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": {
         *         "code": "not_implemented",
         *         "message": "Index updates are not yet persisted"
         *       }
         *     }
         */
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /**
     * @description Backups are not enabled on this server. The body is a flat
     *     `{"error": "<message>"}` object -- NOT the standard
     *     `ErrorEnvelope` -- this route bypasses the handler error
     *     helpers.
     */
    BackupDisabled: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        /**
         * @example {
         *       "error": "backup not enabled; start the server with --backup-dir"
         *     }
         */
        "application/json": {
          error?: string;
        };
      };
    };
    /** @description Conflict with the current state. Error code `conflict`. */
    Conflict: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /**
     * @description The tenant's storage quota, or the licensed disk limit, is used up. Error
     *     code `insufficient_storage`.
     */
    InsufficientStorage: {
      headers: {
        [name: string]: unknown;
      };
      content: {
        "application/json": components["schemas"]["ErrorEnvelope"];
      };
    };
    /**
     * @description Search cannot run now. The JSON envelope carries `index_not_ready` (the index is still
     *     being built) or `service_unavailable` (no search service, or a shard fencing). When the
     *     node's search concurrency gate stays full for 2 s the body is the plain text
     *     `server overloaded` with `Retry-After: 2`.
     */
    SearchUnavailable: {
      headers: {
        "Retry-After": components["headers"]["RetryAfter"];
        [name: string]: unknown;
      };
      content: {
        "application/json": components["schemas"]["ErrorEnvelope"];
        "text/plain": string;
      };
    };
  };
  parameters: {
    /**
     * @description Unique tenant identifier.
     * @example t_acme
     */
    tenantID: string;
    /**
     * @description Unique index identifier within the tenant.
     * @example i_codebase
     */
    indexID: string;
    /**
     * @description Integer document identifier.
     * @example 0
     */
    docID: number;
    /**
     * @description Integer chunk identifier.
     * @example 0
     */
    chunkID: number;
    /**
     * @description Organization identifier.
     * @example org-acme
     */
    orgID: string;
    /**
     * @description User identifier within the org.
     * @example user-42
     */
    userID: string;
    /**
     * @description Backup identifier. Percent-encoded by the client because a
     *     BackupID contains slashes (it embeds the tenant, index and
     *     timestamp).
     * @example backups%2Ft_acme%2Fidx_abc123%2F20260810T120000_000000000Z
     */
    backupID: string;
  };
  requestBodies: never;
  headers: {
    /** @description Seconds to wait before retrying. */
    RetryAfter: number;
    /** @description The request ID, echoed from the request's `X-Request-ID` or generated. */
    RequestID: string;
  };
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  healthCheck: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Server is healthy. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "status": "healthy"
           *     }
           */
          "application/json": components["schemas"]["HealthResponse"];
        };
      };
    };
  };
  readinessCheck: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Server is ready. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "status": "ready"
           *     }
           */
          "application/json": components["schemas"]["ReadyResponse"];
        };
      };
      /** @description Server is not ready. */
      503: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "status": "not ready",
           *       "reason": "manager not initialized"
           *     }
           */
          "application/json": components["schemas"]["ReadyResponse"];
        };
      };
    };
  };
  getLicenseStatus: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description License status snapshot. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "state": "active",
           *       "license_id": "lic_abc123",
           *       "entitlements": {
           *         "max_tenants": 50,
           *         "max_memory_bytes": 17179869184,
           *         "max_cpu": 8,
           *         "max_disk_bytes": 1099511627776
           *       },
           *       "current_fingerprint": "fp_9c2e1a",
           *       "bound_fingerprint": "fp_9c2e1a",
           *       "fingerprint_match": true
           *     }
           */
          "application/json": components["schemas"]["LicenseStatus"];
        };
      };
      401: components["responses"]["Unauthorized"];
    };
  };
  getLicenseAudit: {
    parameters: {
      query?: {
        /**
         * @description Maximum number of events to return. Omitted, zero, negative,
         *     or greater than 1000 are all clamped to 1000.
         */
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /**
       * @description Audit events, newest first. The response body is a bare
       *     JSON array, not wrapped in an object.
       */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LicenseAuditEvent"][];
        };
      };
      401: components["responses"]["Unauthorized"];
      /**
       * @description The audit provider failed to read its log. The body is a
       *     flat `{"error": "<message>"}` object -- NOT the standard
       *     `ErrorEnvelope` -- this route bypasses the handler error
       *     helpers and encodes the provider error directly.
       */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": "open /data/license/audit.jsonl: permission denied"
           *     }
           */
          "application/json": {
            error?: string;
          };
        };
      };
    };
  };
  listTenants: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Tenant list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ListTenantsResponse"];
        };
      };
      401: components["responses"]["Unauthorized"];
      500: components["responses"]["InternalError"];
    };
  };
  createTenant: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "name": "acme-corp"
         *     }
         */
        "application/json": components["schemas"]["CreateTenantRequest"];
      };
    };
    responses: {
      /** @description Tenant created, or the existing tenant when the request names its id with the node admin token. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["TenantResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      409: components["responses"]["Conflict"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
    };
  };
  getTenantQuota: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Quota and usage. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["TenantQuotaResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  updateTenantQuota: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["UpdateTenantQuotaRequest"];
      };
    };
    responses: {
      /** @description Quota updated. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["TenantQuotaResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
    };
  };
  getTenant: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Tenant found. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["TenantDetailResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  deleteTenant: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Tenant deleted. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "deleted": true,
           *       "tenant_id": "t_acme",
           *       "name": "acme-corp"
           *     }
           */
          "application/json": components["schemas"]["DeleteTenantResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      /**
       * @description The cluster catalog took no delete command, for example during a leader election. Nothing
       *     changed. Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  listIndexes: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Index list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ListIndexesResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  createIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["CreateIndexRequest"];
      };
    };
    responses: {
      /** @description Index created. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["IndexInfo"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      409: components["responses"]["Conflict"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
    };
  };
  getIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Index found. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["IndexInfo"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
    };
  };
  deleteIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Index deleted. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      /**
       * @description The cluster catalog took no delete command, for example during a leader election. Nothing
       *     changed. Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  updateIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["UpdateIndexRequest"];
      };
    };
    responses: {
      /** @description Index updated. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["IndexInfo"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
    };
  };
  getIndexStatus: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Index status. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "status": "ready",
           *       "error": ""
           *     }
           */
          "application/json": components["schemas"]["IndexStatusResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
    };
  };
  listDocumentsByPrefix: {
    parameters: {
      query?: {
        /** @description External-ID prefix to match. Omitted/empty matches every document. */
        prefix?: string;
        /**
         * @description Opaque pagination cursor from a previous response's `next_cursor`. Pass it back
         *     unchanged and with the same `prefix`.
         */
        cursor?: string;
        /**
         * @description Page size. Defaults to 100 and is capped at 1000. A value that
         *     is not a positive integer is ignored and the default applies.
         */
        limit?: number;
      };
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Matching documents. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "documents": [
           *         {
           *           "id": "doc-001",
           *           "text": "First document.",
           *           "metadata": {
           *             "source": "readme"
           *           }
           *         }
           *       ],
           *       "next_cursor": ""
           *     }
           */
          "application/json": components["schemas"]["ListDocumentsResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      429: components["responses"]["RateLimited"];
      500: components["responses"]["InternalError"];
      /**
       * @description The listing is not complete, and this node cannot continue it now. One or more shards
       *     did not answer and no other shard has further documents, a node of the cluster runs an
       *     older release, or this node does not know the shards of the index yet. Retry the
       *     request with the same cursor. Error code `service_unavailable`. When the node asked
       *     the shards, `error.details` is a `ListShardStatus`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  addDocuments: {
    parameters: {
      query?: {
        /** @description Overrides the body's `defer_save` field when present (boolean string, e.g. true/false/1/0). */
        defer_save?: boolean;
        /** @description Overrides the body's `bulk` field when present (boolean string, e.g. true/false/1/0). */
        bulk?: boolean;
      };
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "documents": [
         *         {
         *           "text": "GraphANN is a storage-efficient vector database.",
         *           "metadata": {
         *             "source": "readme"
         *           }
         *         },
         *         {
         *           "content": "GraphANN recomputes embeddings on demand.",
         *           "repo_id": "repo-123"
         *         }
         *       ]
         *     }
         */
        "application/json": components["schemas"]["AddDocumentsRequest"];
      };
    };
    responses: {
      /** @description Documents added. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "added": 2,
           *       "index_id": "idx_abc123",
           *       "chunk_ids": [
           *         "c_7f3a",
           *         "c_91b2"
           *       ]
           *     }
           */
          "application/json": components["schemas"]["AddDocumentsResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["QuotaExceeded"];
      500: components["responses"]["InternalError"];
      502: components["responses"]["BadGateway"];
      507: components["responses"]["InsufficientStorage"];
    };
  };
  bulkDeleteDocuments: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "document_ids": [
         *         0,
         *         1,
         *         2
         *       ]
         *     }
         */
        "application/json": components["schemas"]["BulkDeleteDocumentsRequest"];
      };
    };
    responses: {
      /** @description Documents deleted. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "documents_deleted": 3,
           *       "chunks_deleted": 9,
           *       "deleted_per_doc": {
           *         "0": 3,
           *         "1": 3,
           *         "2": 3
           *       }
           *     }
           */
          "application/json": components["schemas"]["BulkDeleteDocumentsResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /**
       * @description Several documents have one of the IDs, the index has more than one shard, or the document
       *     cannot be deleted alone. Nothing was deleted. Delete the document by external ID. Error code `conflict`.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
      /**
       * @description A compaction or other writes hold the index, or the leader changes. Nothing was deleted. Retry the request. Error code
       *     `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  bulkDeleteByExternalIDs: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "external_ids": [
         *         "doc-001",
         *         "doc-002"
         *       ]
         *     }
         */
        "application/json": components["schemas"]["BulkDeleteByExternalIDsRequest"];
      };
    };
    responses: {
      /** @description Documents deleted. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "documents_deleted": 2,
           *       "chunks_deleted": 6,
           *       "deleted_per_id": {
           *         "doc-001": 3,
           *         "doc-002": 3
           *       }
           *     }
           */
          "application/json": components["schemas"]["BulkDeleteByExternalIDsResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
    };
  };
  upsertResource: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        tenantID: string;
        indexID: string;
        /** @description Stable resource identifier (e.g. a document URL or external primary key). */
        resourceID: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        "application/json": components["schemas"]["UpsertResourceRequest"];
      };
    };
    responses: {
      /** @description Upsert succeeded */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["UpsertResourceResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["QuotaExceeded"];
      500: components["responses"]["InternalError"];
      502: components["responses"]["BadGateway"];
      507: components["responses"]["InsufficientStorage"];
    };
  };
  getDocument: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
        /**
         * @description Integer document identifier.
         * @example 0
         */
        docID: components["parameters"]["docID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Document found. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["GetDocumentResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /**
       * @description Several documents have this integer ID, or the index has more than one shard.
       *     Error code `conflict`.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      500: components["responses"]["InternalError"];
    };
  };
  deleteDocument: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
        /**
         * @description Integer document identifier.
         * @example 0
         */
        docID: components["parameters"]["docID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Document deleted. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "deleted_chunks": 3,
           *       "document_id": 0,
           *       "index_id": "idx_abc123"
           *     }
           */
          "application/json": components["schemas"]["DeleteDocumentResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /**
       * @description Several documents have this ID, the index has more than one shard, or the document
       *     cannot be deleted alone. Nothing was deleted. Delete the document by external ID.
       *     Error code `conflict`.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      500: components["responses"]["InternalError"];
      /**
       * @description A compaction or other writes hold the index, or the leader changes. Nothing was deleted. Retry the request. Error code
       *     `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  getChunk: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
        /**
         * @description Integer chunk ID, or the chunk UUID that ingest returns.
         * @example 0
         */
        chunkID: number | string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Chunk found. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "chunk_id": 0,
           *       "text": "GraphANN is a storage-efficient vector database.",
           *       "document_id": 0,
           *       "chunk_index": 0,
           *       "start": 0,
           *       "end": 49
           *     }
           */
          "application/json": components["schemas"]["ChunkResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      /**
       * @description The tenant or index does not exist (`not_found`), or no chunk has the ID. For a UUID the
       *     code is `chunk_uuid_unknown`. That does not mean that the text is gone: compaction drops
       *     chunk UUIDs and keeps the text. Read or delete the document by external ID.
       */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "chunk_uuid_unknown",
           *         "message": "no chunk has this UUID. Compaction drops chunk UUIDs, so the text can still exist: read or delete the document by external ID"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      /**
       * @description The integer ID does not name one chunk: two chunks have it, or the index has more than one
       *     shard.
       *     Error code `conflict`.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      429: components["responses"]["QuotaExceeded"];
      /**
       * @description The chunk was not found, but a replica did not answer. `error.details` is a `ListShardStatus`.
       *     Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  deleteChunk: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
        /**
         * @description The chunk UUID that ingest returns.
         * @example 5386801b-47bb-48c0-a309-7091df9a5d68
         */
        chunkID: string;
      };
      cookie?: never;
    };
    /** @description Refused with 409. Earlier releases deleted by integer chunk ID. */
    requestBody?: {
      content: {
        /**
         * @example {
         *       "chunk_ids": [
         *         0,
         *         1
         *       ]
         *     }
         */
        "application/json": components["schemas"]["DeleteChunksRequest"];
      };
    };
    responses: {
      /** @description Chunks deleted. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "deleted": 1,
           *       "index_id": "idx_abc123"
           *     }
           */
          "application/json": components["schemas"]["DeleteChunksResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      /**
       * @description The tenant or index does not exist (`not_found`), or no chunk has the ID. For a UUID the
       *     code is `chunk_uuid_unknown`. That does not mean that the text is gone: compaction drops
       *     chunk UUIDs and keeps the text. Read or delete the document by external ID.
       */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "chunk_uuid_unknown",
           *         "message": "no chunk has this UUID. Compaction drops chunk UUIDs, so the text can still exist: read or delete the document by external ID"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      /**
       * @description Nothing was deleted. The request names chunks by integer ID, the index has more than one
       *     shard, or the replicas cannot repeat the delete: the chunk is only a part of a document or
       *     has no external ID, or another replica gave out the UUID. Delete the document by external
       *     ID.
       *     Error code `conflict`.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
      /**
       * @description A compaction or other writes hold the index, or the leader changes. The same code answers when the chunk was
       *     not found and a replica did not answer. Nothing was deleted.
       *     Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  search: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "query": "storage efficient vector database",
         *       "k": 5
         *     }
         */
        "application/json": components["schemas"]["SearchRequest"];
      };
    };
    responses: {
      /** @description Search results. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SearchResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      409: components["responses"]["Conflict"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["RateLimited"];
      500: components["responses"]["InternalError"];
      503: components["responses"]["SearchUnavailable"];
    };
  };
  batchSearch: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "queries": [
         *         {
         *           "query": "storage efficient vector database",
         *           "k": 5
         *         },
         *         {
         *           "query": "hybrid search fusion",
         *           "k": 5,
         *           "hybrid": true
         *         }
         *       ]
         *     }
         */
        "application/json": components["schemas"]["BatchSearchRequest"];
      };
    };
    responses: {
      /** @description One result (or error) per query, in request order. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BatchSearchResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["RateLimited"];
      503: components["responses"]["SearchUnavailable"];
    };
  };
  compactIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Compaction started. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "status": "compacting",
           *       "message": "Index compaction started"
           *     }
           */
          "application/json": components["schemas"]["CompactResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /**
       * @description Compaction is already in progress for this index. Either the
       *     previous HTTP-triggered run hasn't finished, or auto-compaction
       *     is mid-flight. Wait for the in-flight job to complete (poll
       *     `graphann_compaction_in_progress{index_id}` Prometheus gauge)
       *     and retry. The same status reports a compaction blocked
       *     (`compaction blocked: <reason>`) while the replica of the index
       *     is converging.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "conflict",
           *         "message": "compaction already in progress for this index"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      500: components["responses"]["InternalError"];
    };
  };
  compactAllIndexes: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Compaction queued. */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "tenant_id": "t_acme",
           *       "total_indexes": 3,
           *       "queued": [
           *         "idx_a",
           *         "idx_b"
           *       ],
           *       "queued_count": 2,
           *       "skipped": [
           *         {
           *           "index_id": "idx_c",
           *           "reason": "already queued or in flight"
           *         }
           *       ],
           *       "skipped_count": 1,
           *       "message": "Compaction queued; indexes are compacted one at a time. Track progress via GET /v1/jobs."
           *     }
           */
          "application/json": components["schemas"]["CompactAllResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /** @description The server has no compaction scheduler wired; bulk compaction is unavailable. */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "conflict",
           *         "message": "bulk compaction requires the compaction scheduler; this server was started without it"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      500: components["responses"]["InternalError"];
    };
  };
  clearIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Index cleared. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "status": "cleared",
           *       "message": "Index data cleared successfully"
           *     }
           */
          "application/json": components["schemas"]["ClearResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  getLiveIndexStats: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Index statistics. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LiveStatsResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
    };
  };
  flushIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Delta flushed. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "flushed": true
           *     }
           */
          "application/json": components["schemas"]["FlushIndexResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  rebuildIndexGraph: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Graph rebuilt. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "rebuilt": true,
           *       "chunks": 1024,
           *       "wall_ms": 842
           *     }
           */
          "application/json": components["schemas"]["RebuildGraphResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /** @description A compaction is in progress on this index; retry after it completes. */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "conflict",
           *         "message": "graph rebuild refused: compaction in progress, retry after it completes"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      500: components["responses"]["InternalError"];
    };
  };
  importDocuments: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "documents": [
         *         {
         *           "id": "doc-001",
         *           "text": "First document to import."
         *         },
         *         {
         *           "id": "doc-002",
         *           "text": "Second document to import."
         *         }
         *       ]
         *     }
         */
        "application/json": components["schemas"]["ImportDocumentsRequest"];
      };
    };
    responses: {
      /** @description Documents queued for processing. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "imported": 2,
           *       "document_ids": [
           *         0,
           *         1
           *       ],
           *       "external_ids": [
           *         "doc-001",
           *         "doc-002"
           *       ],
           *       "index_id": "idx_abc123",
           *       "pending_total": 2,
           *       "status": "processing",
           *       "message": "Documents queued. Processing and compaction will happen automatically."
           *     }
           */
          "application/json": components["schemas"]["ImportDocumentsResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["RateLimited"];
      500: components["responses"]["InternalError"];
      503: components["responses"]["SearchUnavailable"];
      507: components["responses"]["InsufficientStorage"];
    };
  };
  getPendingStatus: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Pending status. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "pending_count": 5
           *     }
           */
          "application/json": components["schemas"]["PendingStatusResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  clearPending: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Pending queue cleared. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "status": "cleared",
           *       "message": "Pending documents cleared"
           *     }
           */
          "application/json": components["schemas"]["ClearPendingResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  processPending: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Processing completed. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "processed": 5,
           *       "chunks_created": 12,
           *       "chunk_ids": [
           *         0,
           *         1,
           *         2,
           *         3,
           *         4,
           *         5,
           *         6,
           *         7,
           *         8,
           *         9,
           *         10,
           *         11
           *       ]
           *     }
           */
          "application/json": components["schemas"]["ProcessPendingResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      429: components["responses"]["RateLimited"];
      500: components["responses"]["InternalError"];
      502: components["responses"]["BadGateway"];
      503: components["responses"]["SearchUnavailable"];
    };
  };
  syncDocuments: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "user_id": "user-42",
         *       "source_type": "github",
         *       "shared": true,
         *       "documents": [
         *         {
         *           "resource_id": "github:repo/file.go",
         *           "text": "package main ...",
         *           "metadata": {
         *             "repo_id": "repo-123",
         *             "file_path": "main.go",
         *             "commit_sha": "abc123"
         *           }
         *         }
         *       ]
         *     }
         */
        "application/json": components["schemas"]["SyncDocumentsRequest"];
      };
    };
    responses: {
      /** @description Documents synced. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "synced": 1,
           *       "org_id": "org-acme",
           *       "user_id": "user-42",
           *       "source_type": "github",
           *       "index_type": "shared"
           *     }
           */
          "application/json": components["schemas"]["SyncDocumentsResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["QuotaExceeded"];
      500: components["responses"]["InternalError"];
      507: components["responses"]["InsufficientStorage"];
    };
  };
  searchMultiIndex: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
        /**
         * @description User identifier within the org.
         * @example user-42
         */
        userID: components["parameters"]["userID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "query": "what happened today?",
         *       "include_text": true,
         *       "sources": [
         *         "github",
         *         "slack"
         *       ],
         *       "start_time": 1711670400
         *     }
         */
        "application/json": components["schemas"]["MultiSearchRequest"];
      };
    };
    responses: {
      /** @description Search results from multiple indexes. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["MultiSearchResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      409: components["responses"]["Conflict"];
      413: components["responses"]["PayloadTooLarge"];
      429: components["responses"]["RateLimited"];
      500: components["responses"]["InternalError"];
      503: components["responses"]["SearchUnavailable"];
    };
  };
  listUserIndexes: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
        /**
         * @description User identifier within the org.
         * @example user-42
         */
        userID: components["parameters"]["userID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description User index list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["OrgIndexListResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  listSharedIndexes: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Shared index list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["SharedIndexListResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  switchEmbeddingModel: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "embedding_backend": "openai",
         *       "model": "text-embedding-3-small",
         *       "dimension": 1536,
         *       "api_key": "sk-..."
         *     }
         */
        "application/json": components["schemas"]["SwitchEmbeddingModelRequest"];
      };
    };
    responses: {
      /** @description Job accepted and queued. */
      202: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "job_id": "job_d3f3...-...",
           *       "status": "queued"
           *     }
           */
          "application/json": components["schemas"]["SwitchEmbeddingModelResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /**
       * @description A reembed job is already in flight for this index. The same
       *     status reports a blocked re-embed (`reembed blocked: <reason>`):
       *     the index nests sibling shards on the node.
       */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "conflict",
           *         "message": "a reembed job is already in flight for this index",
           *         "details": {
           *           "job_id": "job_abcd...",
           *           "status": "running"
           *         }
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
      /** @description Job queue is full. */
      503: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  listAllJobs: {
    parameters: {
      query?: {
        /** @description Filter to one job status. */
        status?: "queued" | "running" | "completed" | "failed";
        /** @description `cluster` merges the jobs of every cluster node. Any other value returns 400. */
        scope?: "cluster";
        /**
         * @description Opaque cursor returned in `next_cursor` of a previous page. A
         *     cursor outside the job-ID character set or longer than 128
         *     characters returns 400.
         */
        cursor?: string;
        /**
         * @description Jobs per page. A value that is not a positive integer returns
         *     400. A value above 200 falls back to the default of 50.
         */
        limit?: number;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Job list. The cluster view with `scope=cluster` on a cluster node. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json":
            | components["schemas"]["JobListResponse"]
            | components["schemas"]["ClusterJobs"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      500: components["responses"]["InternalError"];
    };
  };
  getJob: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Job identifier returned by an earlier PATCH.
         * @example job_8b1c...-...
         */
        jobID: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Job found. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["Job"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      429: components["responses"]["RateLimited"];
      500: components["responses"]["InternalError"];
    };
  };
  listTenantJobs: {
    parameters: {
      query?: {
        status?: "queued" | "running" | "completed" | "failed";
        /**
         * @description Opaque cursor returned in `next_cursor` of a previous page. A
         *     cursor outside the job-ID character set or longer than 128
         *     characters returns 400.
         */
        cursor?: string;
        /**
         * @description Jobs per page. A value that is not a positive integer returns
         *     400. A value above 200 falls back to the default of 50.
         */
        limit?: number;
      };
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Job list scoped to tenant. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["JobListResponse"];
        };
      };
      400: components["responses"]["ValidationError"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  runIndexGC: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description TTL sweep completed. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "index_id": "idx_abc123",
           *       "deleted_count": 17
           *     }
           */
          "application/json": components["schemas"]["GCResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  runGlobalGC: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Aggregate TTL sweep result. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "deleted_count": 134
           *     }
           */
          "application/json": components["schemas"]["AdminGCResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
    };
  };
  cleanupOrphans: {
    parameters: {
      query?: {
        /**
         * @description Minimum age a compaction-tmp directory must have before it is
         *     eligible for removal, as a Go duration string. Defaults to 1h.
         *     The server rejects values below 5m, because a shorter cutoff can
         *     race an in-flight compaction and delete a directory still in use.
         */
        min_age?: string;
        /**
         * @description When true, report what would be removed without deleting anything.
         *     The response echoes this flag and `removed` lists the candidates.
         */
        dry_run?: boolean;
        /**
         * @description Switches the stale-file sweep on or off for this call. When absent,
         *     the `GRAPHANN_SWEEP_STALE_FILES` environment variable decides, and
         *     the sweep is on when the variable is unset. `dry_run` applies to
         *     this sweep too.
         */
        stale_files?: boolean;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Orphan cleanup result. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "removed": [
           *         "data/t_acme/i_abc/compaction-tmp-1714000000"
           *       ],
           *       "freed_bytes": 4096,
           *       "status": "ok"
           *     }
           */
          "application/json": components["schemas"]["AdminCleanupResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      500: components["responses"]["InternalError"];
    };
  };
  getEmbedSpaceAdmin: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Fleet embedding-space snapshot. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "server_model": "embeddinggemma-2",
           *       "server_dimension": 768,
           *       "server_embed_fingerprint": "fp_a1b2c3",
           *       "policy": "warn",
           *       "counts": {
           *         "unknown": 0,
           *         "verified": 40,
           *         "mismatch": 0,
           *         "external_unverified": 2,
           *         "external_agree": 1,
           *         "external_diverged": 0,
           *         "empty": 3
           *       },
           *       "indexes": [
           *         {
           *           "index_id": "idx_abc123",
           *           "tenant_id": "t_acme",
           *           "loaded": true,
           *           "state": "verified",
           *           "embed_fingerprint": "fp_a1b2c3",
           *           "detail": "",
           *           "num_chunks": 15000,
           *           "checked_at": "2026-08-10T12:00:00Z"
           *         }
           *       ]
           *     }
           */
          "application/json": components["schemas"]["EmbedSpaceAdminResponse"];
        };
      };
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
    };
  };
  getAPIKeyStatus: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Per-tenant key status plus the node's security posture. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "tenants": [
           *         {
           *           "tenant_id": "t_acme",
           *           "tenant_name": "Acme",
           *           "active_keys": 3,
           *           "locked": true
           *         }
           *       ],
           *       "strict_auth": true,
           *       "admin_token_configured": true,
           *       "metrics_public": false,
           *       "tenant_key_enforcement": true
           *     }
           */
          "application/json": components["schemas"]["APIKeyStatusResponse"];
        };
      };
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      500: components["responses"]["InternalError"];
    };
  };
  listAllBackups: {
    parameters: {
      query?: {
        /**
         * @description Restrict results to one tenant. Omit to list every tenant. For
         *     an authenticated tenant caller this is effectively forced to
         *     that tenant's own id; naming a different tenant returns an
         *     empty list rather than an error.
         */
        tenant_id?: string;
        /** @description Restrict results to one index (applied after tenant_id). */
        index_id?: string;
        /** @description Maximum rows to return. */
        limit?: number;
        /** @description Opaque keyset cursor from a previous response's next_cursor. */
        cursor?: string;
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Backups across all tenants */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["AdminBackupList"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  getBackupStatus: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Backup schedule status */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["BackupScheduleStatus"];
        };
      };
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
    };
  };
  listClusterNodes: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Cluster member list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "nodes": [
           *         {
           *           "id": "node1",
           *           "addr": "10.0.0.1:50051",
           *           "zone": "us-east-1a",
           *           "state": "alive",
           *           "last_seen": "2026-04-24T12:30:00Z"
           *         }
           *       ],
           *       "leader": "node1"
           *     }
           */
          "application/json": components["schemas"]["ListClusterNodesResponse"];
        };
      };
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      500: components["responses"]["InternalError"];
    };
  };
  listClusterShards: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Shard placement. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "shards": [
           *         {
           *           "id": "shard-0",
           *           "primary": "node1",
           *           "replicas": [
           *             "node1",
           *             "node2",
           *             "node3"
           *           ],
           *           "zone_placement": {
           *             "us-east-1a": "node1",
           *             "us-east-1b": "node2",
           *             "us-east-1c": "node3"
           *           }
           *         }
           *       ],
           *       "rf": 3
           *     }
           */
          "application/json": components["schemas"]["ListClusterShardsResponse"];
        };
      };
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      500: components["responses"]["InternalError"];
    };
  };
  clusterHealth: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Cluster healthy or degraded. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "status": "ok",
           *       "cluster_size": 3,
           *       "alive_nodes": 3,
           *       "raft_has_leader": true,
           *       "under_replicated_shards": 0
           *     }
           */
          "application/json": components["schemas"]["ClusterHealthResponse"];
        };
      };
      401: components["responses"]["Unauthorized"];
      /** @description Cluster is unhealthy. */
      503: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ClusterHealthResponse"];
        };
      };
    };
  };
  createBackup: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Unique index identifier within the tenant.
         * @example i_codebase
         */
        indexID: components["parameters"]["indexID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Backup created. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "backup_id": "backups/t_acme/idx_abc123/20260810T120000_000000000Z",
           *       "manifest": {
           *         "version": 1,
           *         "id": "backups/t_acme/idx_abc123/20260810T120000_000000000Z",
           *         "created_at": "2026-08-10T12:00:00Z",
           *         "meta": {
           *           "tenant_id": "t_acme",
           *           "index_id": "idx_abc123",
           *           "graphann_version": "1.0.0"
           *         },
           *         "chunks": [
           *           {
           *             "key": "base/index.bin",
           *             "size": 4096,
           *             "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a5"
           *           }
           *         ],
           *         "total_size": 4096
           *       }
           *     }
           */
          "application/json": components["schemas"]["CreateBackupResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      501: components["responses"]["BackupDisabled"];
    };
  };
  listBackups: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Backup list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "backups": [
           *         {
           *           "ID": "backups/t_acme/idx_abc123/20260810T120000_000000000Z",
           *           "TenantID": "t_acme",
           *           "IndexID": "idx_abc123",
           *           "CreatedAt": "2026-08-10T12:00:00Z",
           *           "TotalSize": 4096,
           *           "NumChunks": 1
           *         }
           *       ]
           *     }
           */
          "application/json": components["schemas"]["ListBackupsResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      501: components["responses"]["BackupDisabled"];
    };
  };
  restoreBackup: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Backup identifier. Percent-encoded by the client because a
         *     BackupID contains slashes (it embeds the tenant, index and
         *     timestamp).
         * @example backups%2Ft_acme%2Fidx_abc123%2F20260810T120000_000000000Z
         */
        backupID: components["parameters"]["backupID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "dest_index": "idx_restored"
         *     }
         */
        "application/json": components["schemas"]["RestoreBackupRequest"];
      };
    };
    responses: {
      /** @description Backup restored. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "status": "restored",
           *       "index_id": "idx_restored",
           *       "later_deletes": "not_applied",
           *       "warning": "The restored index holds the data of the backup time. Documents deleted after the backup can be in it.",
           *       "deleted_ids": 0
           *     }
           */
          "application/json": components["schemas"]["RestoreBackupResponse"];
        };
      };
      /**
       * @description The backup manifest holds no chunks, or the request body is
       *     malformed, `dest_index` is missing, or
       *     `dest_index` is not a valid new index id: it must start
       *     with the `i_` prefix, the same format enforced when
       *     creating an index directly.
       */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "bad_request",
           *         "message": "Invalid index ID format"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      /** @description An index with the requested `dest_index` id already exists (index ids are global across tenants). */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "conflict"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      413: components["responses"]["PayloadTooLarge"];
      /**
       * @description The backup predates stored index settings (made before a
       *     manifest carried `meta.index`) and its source index no
       *     longer exists, so restore has no settings to recreate the
       *     index with. Recreate the source index with the same
       *     settings, then restore.
       */
      422: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "error": {
           *         "code": "unprocessable_entity"
           *       }
           *     }
           */
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
      500: components["responses"]["InternalError"];
      501: components["responses"]["BackupDisabled"];
    };
  };
  deleteBackup: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description Backup identifier. Percent-encoded by the client because a
         *     BackupID contains slashes (it embeds the tenant, index and
         *     timestamp).
         * @example backups%2Ft_acme%2Fidx_abc123%2F20260810T120000_000000000Z
         */
        backupID: components["parameters"]["backupID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Backup deleted. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          /**
           * @example {
           *       "status": "deleted"
           *     }
           */
          "application/json": components["schemas"]["DeleteBackupResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      501: components["responses"]["BackupDisabled"];
    };
  };
  listAPIKeys: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description API key list. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ListAPIKeysResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  createAPIKey: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "user_id": "u_admin",
         *       "name": "deploy-bot"
         *     }
         */
        "application/json": components["schemas"]["CreateAPIKeyRequest"];
      };
    };
    responses: {
      /** @description API key created. Plaintext is in the response. */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["CreateAPIKeyResponse"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      409: components["responses"]["Conflict"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
      /**
       * @description In a raft cluster, the catalog took no API key command, for example during a leader election.
       *     Nothing changed. Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  revokeAPIKey: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description API key identifier (e.g. `k_abc123`).
         * @example k_abc123
         */
        keyID: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Key revoked. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      /**
       * @description In a raft cluster, the catalog took no API key command, for example during a leader election.
       *     Nothing changed. Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  deleteUser: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Unique tenant identifier.
         * @example t_acme
         */
        tenantID: components["parameters"]["tenantID"];
        /**
         * @description User identifier (for example `u_abc123`).
         * @example u_abc123
         */
        userID: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description User deleted and keys revoked. */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
      /**
       * @description In a raft cluster, the catalog took no API key command, for example during a leader election.
       *     Some keys of the user can already be revoked. Retry the request. Error code `service_unavailable`.
       */
      503: {
        headers: {
          "Retry-After": components["headers"]["RetryAfter"];
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["ErrorEnvelope"];
        };
      };
    };
  };
  getLLMSettings: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description LLM settings. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LLMSettings"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  deleteLLMSettings: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Settings reset. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LLMSettings"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      500: components["responses"]["InternalError"];
    };
  };
  updateLLMSettings: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /**
         * @description Organization identifier.
         * @example org-acme
         */
        orgID: components["parameters"]["orgID"];
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        /**
         * @example {
         *       "model": "gpt-4o-mini",
         *       "temperature": 0.2
         *     }
         */
        "application/json": components["schemas"]["LLMSettingsPatch"];
      };
    };
    responses: {
      /** @description Settings persisted. Response is masked. */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          "application/json": components["schemas"]["LLMSettings"];
        };
      };
      400: components["responses"]["BadRequest"];
      401: components["responses"]["Unauthorized"];
      403: components["responses"]["Forbidden"];
      404: components["responses"]["NotFound"];
      413: components["responses"]["PayloadTooLarge"];
      500: components["responses"]["InternalError"];
    };
  };
}
