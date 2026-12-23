/**
 * `Client` — the main entry point of the SDK.
 *
 * Mirrors the GraphANN HTTP API one method per route. Methods accept typed
 * request objects and an optional `RequestOptions` for cancellation, tenant
 * override, and per-call cache/singleflight bypass.
 */

import { LRUCache } from "./cache.js";
import { ConflictError, GraphANNError, ValidationError } from "./errors.js";
import { request, type HTTPRequest } from "./http.js";
import { nullListsAsEmpty } from "./lists.js";
import { type ClientOptions, resolveOptions, type ResolvedClientOptions } from "./options.js";
import { Paginator } from "./pagination.js";
import { hideWhenPrinted } from "./redact.js";
import { SingleFlight, stableHash } from "./singleflight.js";
import type {
  AddDocumentsRequest,
  AddDocumentsResponse,
  AdminBackupList,
  APIKey,
  APIKeyStatusResponse,
  BackupScheduleStatus,
  BatchSearchRequest,
  BatchSearchResponse,
  BulkDeleteByExternalIdsResponse,
  BulkDeleteDocumentsResponse,
  ChunkResponse,
  CleanupOrphansOptions,
  ClearIndexResponse,
  ClearPendingResponse,
  ClusterHealthResponse,
  ClusterNodesResponse,
  ClusterShardsResponse,
  CompactAllResponse,
  CompactIndexResponse,
  CleanupOrphansResponse,
  CreateAPIKeyRequest,
  CreateBackupResponse,
  DeleteBackupResponse,
  EmbedSpaceAdminResponse,
  GCResponse,
  CreateIndexRequest,
  CreateTenantRequest,
  CreateTenantResponse,
  DeleteChunksResponse,
  DeleteDocumentResponse,
  DeleteLLMSettingsResponse,
  DeleteTenantResponse,
  Document,
  FlushIndexResponse,
  GetDocumentResponse,
  HealthResponse,
  IndexID,
  IndexInfo,
  IndexStatusResponse,
  ImportDocumentsResponse,
  Job,
  LicenseAuditEvent,
  LicenseStatus,
  ListAllBackupsOptions,
  ListAPIKeysResponse,
  ListBackupsResponse,
  ListDocumentEntry,
  ListDocumentsOptions,
  ListDocumentsPage,
  ListIndexesResponse,
  ListJobsOptions,
  ClusterJobsResponse,
  ListClusterJobsOptions,
  ListJobsResponse,
  ListTenantsResponse,
  LiveIndexStats,
  LLMSettings,
  LLMSettingsPatch,
  MultiSearchRequest,
  MultiSearchResponse,
  OrgIndexListResponse,
  OrgSyncDocumentsRequest,
  OrgSyncDocumentsResponse,
  Page,
  PendingStatusResponse,
  ProcessPendingResponse,
  ReadyResponse,
  RebuildGraphResponse,
  RequestOptions,
  RestoreBackupRequest,
  RestoreBackupResponse,
  SearchRequest,
  SearchRequestBody,
  SearchResponse,
  SharedIndexListResponse,
  SwitchEmbeddingModelRequest,
  SwitchEmbeddingModelResponse,
  Tenant,
  TenantQuotaResponse,
  UpdateTenantQuotaRequest,
  TenantID,
  UpdateIndexRequest,
  UpdateLLMSettingsResponse,
  UpsertResourceRequest,
  UpsertResourceResponse,
} from "./types.js";

export class Client {
  private readonly opts: ResolvedClientOptions;
  private readonly singleflight: SingleFlight<unknown>;
  private readonly cache: LRUCache<string, unknown> | null;
  private generation = 0;

  constructor(options: ClientOptions) {
    this.opts = hideWhenPrinted(resolveOptions(options), "apiKey", "nodeAdminToken");
    this.singleflight = new SingleFlight<unknown>();
    this.cache = this.opts.cache
      ? new LRUCache<string, unknown>(this.opts.cacheSize, this.opts.cacheTTL)
      : null;
  }

  // -------------------------------------------------------------------------
  // Health
  // -------------------------------------------------------------------------

  /** GET /health */
  async health(opts: RequestOptions = {}): Promise<HealthResponse> {
    return this.send<HealthResponse>(
      { method: "GET", path: "/health", signal: opts.signal },
      { ...opts, idempotent: true },
    );
  }

  /**
   * GET /ready
   *
   * Server returns `{ status: "ready" }` on success and a 503 with an
   * explanatory `reason` payload while the manager is still warming up.
   * Non-2xx is mapped to the matching `GraphANNError` subclass like every
   * other call. Bodyless 200 responses (some proxies strip JSON) parse to
   * `{}` — the runtime body is whatever the server actually sent.
   */
  async ready(opts: RequestOptions = {}): Promise<ReadyResponse> {
    return this.send<ReadyResponse>(
      { method: "GET", path: "/ready", signal: opts.signal },
      { ...opts, idempotent: true },
    );
  }

  // -------------------------------------------------------------------------
  // Tenants
  // -------------------------------------------------------------------------

  /** GET /v1/tenants */
  async listTenants(opts: RequestOptions = {}): Promise<ListTenantsResponse> {
    return nullListsAsEmpty(
      await this.send<ListTenantsResponse>(
        { method: "GET", path: "/v1/tenants" },
        { ...opts, idempotent: true },
      ),
      "tenants",
    );
  }

  /**
   * POST /v1/tenants
   *
   * An `id` that exists throws `ConflictError`. With the node admin token the
   * server returns the existing tenant instead.
   */
  async createTenant(
    req: CreateTenantRequest,
    opts: RequestOptions = {},
  ): Promise<CreateTenantResponse> {
    return this.send<CreateTenantResponse>(
      { method: "POST", path: "/v1/tenants", body: req },
      opts,
    );
  }

  /** GET /v1/tenants/{id} */
  async getTenant(tenantId: TenantID, opts: RequestOptions = {}): Promise<Tenant> {
    return this.send<Tenant>(
      { method: "GET", path: `/v1/tenants/${encodeURIComponent(tenantId)}` },
      { ...opts, idempotent: true },
    );
  }

  /** DELETE /v1/tenants/{id} */
  async deleteTenant(tenantId: TenantID, opts: RequestOptions = {}): Promise<DeleteTenantResponse> {
    return this.send<DeleteTenantResponse>(
      { method: "DELETE", path: `/v1/tenants/${encodeURIComponent(tenantId)}` },
      opts,
    );
  }

  /** GET /v1/tenants/{id}/quota — `max_storage_gb` 0 means no quota. */
  async getTenantQuota(
    tenantId: TenantID,
    opts: RequestOptions = {},
  ): Promise<TenantQuotaResponse> {
    return this.send<TenantQuotaResponse>(
      { method: "GET", path: `/v1/tenants/${encodeURIComponent(tenantId)}/quota` },
      { ...opts, idempotent: true },
    );
  }

  /**
   * PUT /v1/tenants/{id}/quota
   *
   * `max_storage_gb` 0 removes the quota. Ingest over the quota answers 507
   * (`ServerError`). Needs the node admin token when the node requires one.
   */
  async updateTenantQuota(
    tenantId: TenantID,
    req: UpdateTenantQuotaRequest,
    opts: RequestOptions = {},
  ): Promise<TenantQuotaResponse> {
    return this.send<TenantQuotaResponse>(
      { method: "PUT", path: `/v1/tenants/${encodeURIComponent(tenantId)}/quota`, body: req },
      opts,
    );
  }

  // -------------------------------------------------------------------------
  // Indexes
  // -------------------------------------------------------------------------

  /** GET /v1/tenants/{tid}/indexes */
  async listIndexes(opts: RequestOptions = {}): Promise<ListIndexesResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<ListIndexesResponse>(
        { method: "GET", path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes` },
        { ...opts, idempotent: true },
      ),
      "indexes",
    );
  }

  /** POST /v1/tenants/{tid}/indexes */
  async createIndex(req: CreateIndexRequest, opts: RequestOptions = {}): Promise<IndexInfo> {
    const tenantId = this.requireTenant(opts);
    return this.send<IndexInfo>(
      { method: "POST", path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes`, body: req },
      opts,
    );
  }

  /** GET /v1/tenants/{tid}/indexes/{iid} */
  async getIndex(indexId: IndexID, opts: RequestOptions = {}): Promise<IndexInfo> {
    const tenantId = this.requireTenant(opts);
    return this.send<IndexInfo>(
      {
        method: "GET",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}`,
      },
      { ...opts, idempotent: true },
    );
  }

  /** DELETE /v1/tenants/{tid}/indexes/{iid} */
  async deleteIndex(indexId: IndexID, opts: RequestOptions = {}): Promise<void> {
    const tenantId = this.requireTenant(opts);
    await this.send<void>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}`,
      },
      opts,
    );
  }

  /** PATCH /v1/tenants/{tid}/indexes/{iid} */
  async updateIndex(
    indexId: IndexID,
    req: UpdateIndexRequest,
    opts: RequestOptions = {},
  ): Promise<IndexInfo> {
    const tenantId = this.requireTenant(opts);
    return this.send<IndexInfo>(
      {
        method: "PATCH",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}`,
        body: req,
      },
      opts,
    );
  }

  /** GET /v1/tenants/{tid}/indexes/{iid}/status */
  async getIndexStatus(indexId: IndexID, opts: RequestOptions = {}): Promise<IndexStatusResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<IndexStatusResponse>(
      {
        method: "GET",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/status`,
      },
      { ...opts, idempotent: true },
    );
  }

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/compact
   *
   * Returns `200 OK` with `status: "compacting"` — compaction runs
   * asynchronously; this endpoint provides no poll, observe completion
   * via live-stats/logs. Throws `ConflictError` (HTTP 409) when a
   * compaction is already running. Callers should catch and retry after
   * a back-off. (The transport sends `{}` with
   * `Content-Type: application/json` — the server's middleware requires
   * the header on every mutating verb, body-less POSTs included.)
   */
  async compactIndex(indexId: IndexID, opts: RequestOptions = {}): Promise<CompactIndexResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<CompactIndexResponse>(
        {
          method: "POST",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/compact`,
        },
        opts,
      ),
      "shards",
    );
  }

  /** POST /v1/tenants/{tid}/indexes/{iid}/clear */
  async clearIndex(indexId: IndexID, opts: RequestOptions = {}): Promise<ClearIndexResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<ClearIndexResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/clear`,
      },
      opts,
    );
  }

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/flush
   *
   * Persists the live index's in-memory delta. Any pending bulk-deferred
   * HNSW graph (see `AddDocumentsRequest.bulk`) is built once —
   * concurrently — inside the flush and persisted with it. Pairs with
   * `defer_save`/`bulk` ingest; safe to call on a clean index.
   */
  async flushIndex(indexId: IndexID, opts: RequestOptions = {}): Promise<FlushIndexResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<FlushIndexResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/flush`,
      },
      opts,
    );
  }

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/rebuild-graph
   *
   * In-place delta-HNSW rebuild — migration endpoint for indexes
   * ingested before the 2026-06 neighbor-selection fix (fragmented
   * graphs). Throws `ConflictError` (HTTP 409) while a compaction is in
   * progress.
   */
  async rebuildGraph(indexId: IndexID, opts: RequestOptions = {}): Promise<RebuildGraphResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<RebuildGraphResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/rebuild-graph`,
      },
      opts,
    );
  }

  /** GET /v1/tenants/{tid}/indexes/{iid}/live-stats */
  async getLiveStats(indexId: IndexID, opts: RequestOptions = {}): Promise<LiveIndexStats> {
    const tenantId = this.requireTenant(opts);
    return this.send<LiveIndexStats>(
      {
        method: "GET",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/live-stats`,
      },
      { ...opts, idempotent: true },
    );
  }

  // -------------------------------------------------------------------------
  // Chunks
  // -------------------------------------------------------------------------

  /**
   * GET /v1/tenants/{tid}/indexes/{iid}/chunks/{chunkID}
   *
   * `chunkId` is the integer chunk ID, or a UUID from the `chunk_ids` that
   * ingest returns. A UUID stops working when the server compacts the chunk:
   * the call then throws `NotFoundError`. On a sharded index, servers before
   * v4.177.19 also throw `NotFoundError` when another node holds the chunk.
   * Servers before v4.174.24 answer 400 to a UUID. The `chunk_id` of the
   * response is always the integer ID.
   *
   * The integer ID is for display: the server gives the number to another chunk
   * after a compaction, a delete or a restart. When two chunks have the number,
   * or the index has more than one shard, the server answers 409
   * (`ConflictError`). A UUID that the server does not know throws
   * `NotFoundError` with the code `chunk_uuid_unknown`; the text can still
   * exist, so read the document by external ID. On an index with more than one
   * shard, a UUID read asks every replica, sets `external_id`, and throws
   * `ServerError` (503, retried) when a replica did not answer.
   */
  async getChunk(
    indexId: IndexID,
    chunkId: number | string,
    opts: RequestOptions = {},
  ): Promise<ChunkResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<ChunkResponse>(
      {
        method: "GET",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/chunks/${encodeURIComponent(String(chunkId))}`,
      },
      { ...opts, idempotent: true },
    );
  }

  /**
   * DELETE /v1/tenants/{tid}/indexes/{iid}/chunks/{chunkUUID}
   *
   * Deletes the one chunk that has a UUID from the `chunk_ids` of
   * `addDocuments`. The request has no body. `NotFoundError` with the code
   * `chunk_uuid_unknown` does not mean that the text is deleted: after
   * compaction a chunk has no UUID, so use `bulkDeleteByExternalIds`. After a
   * retry, it can also mean that an earlier attempt deleted the chunk. The server
   * throws `ConflictError` on an index with more than one shard, and on an index
   * with replicas when the chunk is only a part of a document. It answers 503
   * with `Retry-After` while other writes hold the index; the client retries.
   * This needs server v4.177.19 or later. An older server answers
   * 400 and deletes nothing.
   */
  async deleteChunk(
    indexId: IndexID,
    chunkUuid: string,
    opts: RequestOptions = {},
  ): Promise<DeleteChunksResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<DeleteChunksResponse>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/chunks/${encodeURIComponent(chunkUuid)}`,
      },
      opts,
    );
  }

  /**
   * Throws `ConflictError` and sends no request. Servers from v4.177.19 refuse
   * every delete by integer chunk ID with 409, and on an older server the ID
   * can name a chunk of another document.
   *
   * @deprecated Use `deleteChunk` with a chunk UUID, or `bulkDeleteByExternalIds`.
   */
  // eslint-disable-next-line @typescript-eslint/require-await
  async deleteChunks(
    _indexId: IndexID,
    _chunkIds: number[],
    _opts: RequestOptions = {},
  ): Promise<DeleteChunksResponse> {
    throw new ConflictError(DELETE_CHUNKS_REFUSED, { code: "conflict" });
  }

  // -------------------------------------------------------------------------
  // Pending queue (batch import)
  // -------------------------------------------------------------------------

  /** GET /v1/tenants/{tid}/indexes/{iid}/pending */
  async getPendingStatus(
    indexId: IndexID,
    opts: RequestOptions = {},
  ): Promise<PendingStatusResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<PendingStatusResponse>(
      {
        method: "GET",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/pending`,
      },
      { ...opts, idempotent: true },
    );
  }

  /** POST /v1/tenants/{tid}/indexes/{iid}/process */
  async processPending(
    indexId: IndexID,
    opts: RequestOptions = {},
  ): Promise<ProcessPendingResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<ProcessPendingResponse>(
        {
          method: "POST",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/process`,
        },
        opts,
      ),
      "chunk_ids",
    );
  }

  /** DELETE /v1/tenants/{tid}/indexes/{iid}/pending */
  async clearPending(indexId: IndexID, opts: RequestOptions = {}): Promise<ClearPendingResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<ClearPendingResponse>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/pending`,
      },
      opts,
    );
  }

  // -------------------------------------------------------------------------
  // Documents
  // -------------------------------------------------------------------------

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/documents
   *
   * Accepts either a plain `Document[]` (unchanged behavior) or a full
   * `AddDocumentsRequest` to set the `defer_save` / `bulk` ingest
   * options. Per-document `vector` enables precomputed-vector ingest —
   * all-or-nothing per batch (see `Document.vector`). Request bodies are
   * capped at 16 MB server-side (throws `PayloadTooLargeError`), which
   * caps precomputed batches at roughly 1700 documents.
   */
  async addDocuments(
    indexId: IndexID,
    documents: Document[] | AddDocumentsRequest,
    opts: RequestOptions = {},
  ): Promise<AddDocumentsResponse> {
    const tenantId = this.requireTenant(opts);
    const req: AddDocumentsRequest = Array.isArray(documents) ? { documents } : documents;
    const body: Record<string, unknown> = { documents: req.documents };
    if (req.defer_save !== undefined) body.defer_save = req.defer_save;
    if (req.bulk !== undefined) body.bulk = req.bulk;
    return nullListsAsEmpty(
      await this.send<AddDocumentsResponse>(
        {
          method: "POST",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/documents`,
          body,
        },
        opts,
      ),
      "chunk_ids",
      "external_ids",
      "warnings",
    );
  }

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/import
   *
   * Keep the `external_ids` of the response to find the documents later. The
   * `document_ids` are numbers of the import queue, not document IDs of the
   * index. Servers before v4.177.19 do not send `external_ids`.
   */
  async importDocuments(
    indexId: IndexID,
    documents: Document[],
    opts: RequestOptions = {},
  ): Promise<ImportDocumentsResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<ImportDocumentsResponse>(
        {
          method: "POST",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/import`,
          body: { documents },
        },
        opts,
      ),
      "document_ids",
      "external_ids",
    );
  }

  /**
   * Async iterator over /v1/tenants/{tid}/indexes/{iid}/documents.
   * Yields one `{ items, nextCursor, shards }` per server page.
   *
   * On an index with more than one shard, `shards.partial` tells whether the
   * page lacks the documents of a shard. A later page returns them, so a listing
   * that reaches its end is complete. From the first partial page on, the
   * iterator keeps the returned IDs in memory and drops an ID that comes again.
   */
  listDocuments(
    args: ListDocumentsOptions,
    opts: RequestOptions = {},
  ): Paginator<ListDocumentEntry> {
    const tenantId = args.tenantId ?? this.requireTenant(opts);
    const path = `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(args.indexId)}/documents`;
    const fetcher = async (
      cursor: string | undefined,
      signal?: AbortSignal,
    ): Promise<Page<ListDocumentEntry>> => {
      const query: Record<string, string | number | undefined> = {};
      if (args.prefix !== undefined) query.prefix = args.prefix;
      if (args.limit !== undefined) query.limit = args.limit;
      if (cursor !== undefined) query.cursor = cursor;
      const resp = await this.send<ListDocumentsPage>(
        { method: "GET", path, query, signal: signal ?? opts.signal },
        { ...opts, idempotent: true },
      );
      return {
        items: resp.documents ?? [],
        nextCursor:
          typeof resp.next_cursor === "string" && resp.next_cursor.length > 0
            ? resp.next_cursor
            : null,
        ...(typeof resp.partial === "boolean" && {
          shards: {
            partial: resp.partial,
            shards_total: resp.shards_total ?? 0,
            shards_ok: resp.shards_ok ?? 0,
            ...(resp.degraded_shards && { degraded_shards: resp.degraded_shards }),
          },
        }),
      };
    };
    return new Paginator(fetcher, opts.signal, (doc) => doc.id);
  }

  /**
   * GET /v1/tenants/{tid}/indexes/{iid}/documents/{docID}
   *
   * The integer document ID is for display. The server throws `ConflictError`
   * (409) when several documents have the ID, and always on an index with more
   * than one shard. Use `listDocuments` with the external ID as prefix.
   */
  async getDocument(
    indexId: IndexID,
    documentId: number | string,
    opts: RequestOptions = {},
  ): Promise<GetDocumentResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<GetDocumentResponse>(
        {
          method: "GET",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/documents/${encodeURIComponent(String(documentId))}`,
        },
        { ...opts, idempotent: true },
      ),
      "chunks",
    );
  }

  /**
   * DELETE /v1/tenants/{tid}/indexes/{iid}/documents/{docID}
   *
   * The integer document ID is for display. The server throws `ConflictError`
   * (409) and deletes nothing when several documents have the ID, and always on
   * an index with more than one shard. Use `bulkDeleteByExternalIds`.
   */
  async deleteDocument(
    indexId: IndexID,
    documentId: number | string,
    opts: RequestOptions = {},
  ): Promise<DeleteDocumentResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<DeleteDocumentResponse>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/documents/${encodeURIComponent(String(documentId))}`,
      },
      opts,
    );
  }

  /**
   * DELETE /v1/tenants/{tid}/indexes/{iid}/documents (bulk)
   *
   * Each ID has the limits of `deleteDocument`: the server throws
   * `ConflictError` (409) and deletes nothing when one ID names several
   * documents or the index has more than one shard. Use
   * `bulkDeleteByExternalIds`.
   */
  async bulkDeleteDocuments(
    indexId: IndexID,
    documentIds: number[],
    opts: RequestOptions = {},
  ): Promise<BulkDeleteDocumentsResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<BulkDeleteDocumentsResponse>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/documents`,
        body: { document_ids: documentIds },
      },
      opts,
    );
  }

  /** DELETE /v1/tenants/{tid}/indexes/{iid}/documents/by-external-id (bulk) */
  async bulkDeleteByExternalIds(
    indexId: IndexID,
    externalIds: string[],
    opts: RequestOptions = {},
  ): Promise<BulkDeleteByExternalIdsResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<BulkDeleteByExternalIdsResponse>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/documents/by-external-id`,
        body: { external_ids: externalIds },
      },
      opts,
    );
  }

  /**
   * `POST /v1/admin/cleanup-orphans` — admin-only.
   *
   * Sweeps stale compaction artifacts (`*.old` / `*.compact` / `*.backup`
   * / `*.failed`) and pre-reembed snapshots
   * (`*.pre-reembed.<timestamp>`) from every tenant's data tree.
   *
   * @param minAge Go-style duration string controlling the minimum age
   *   before an artifact is eligible for removal (e.g. `"1h"`, `"24h"`,
   *   `"30m"`). Empty string `""` uses the server default (1h). The
   *   server enforces a 5-minute floor — passing a smaller positive
   *   value yields HTTP 400.
   * @param dryRun When `true`, the server enumerates what *would* have
   *   been removed without touching disk.
   * @param opts `staleFiles` switches the stale `.part` / temporary file
   *   sweep on or off; when it runs the response carries `stale_files`.
   */
  async cleanupOrphans(
    minAge: string = "",
    dryRun: boolean = false,
    opts: CleanupOrphansOptions = {},
  ): Promise<CleanupOrphansResponse> {
    const query: Record<string, string> = {};
    if (minAge) {
      query.min_age = minAge;
    }
    if (dryRun) {
      query.dry_run = "true";
    }
    if (opts.staleFiles !== undefined) {
      query.stale_files = String(opts.staleFiles);
    }
    const resp = await this.send<CleanupOrphansResponse>(
      {
        method: "POST",
        path: "/v1/admin/cleanup-orphans",
        ...(Object.keys(query).length > 0 ? { query } : {}),
      },
      opts,
    );
    const out = nullListsAsEmpty(resp, "removed", "reembed_spills");
    return out.stale_files
      ? { ...out, stale_files: nullListsAsEmpty(out.stale_files, "removed") }
      : out;
  }

  /**
   * POST /v1/tenants/{tenantId}/indexes/{indexId}/gc — sweep expired
   * documents for one index. Idempotent (returns 0 the second time).
   */
  async runIndexGC(
    tenantId: string,
    indexId: string,
    opts: RequestOptions = {},
  ): Promise<GCResponse> {
    return this.send<GCResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/gc`,
      },
      opts,
    );
  }

  /** POST /v1/admin/gc — sweep expired documents across every loaded index. */
  async runAdminGC(opts: RequestOptions = {}): Promise<GCResponse> {
    return this.send<GCResponse>({ method: "POST", path: "/v1/admin/gc" }, opts);
  }

  // -------------------------------------------------------------------------
  // Search
  // -------------------------------------------------------------------------

  /** POST /v1/tenants/{tid}/indexes/{iid}/search (hybrid) */
  async search(req: SearchRequest, opts: RequestOptions = {}): Promise<SearchResponse> {
    const tenantId = req.tenantId ?? this.requireTenant(opts);
    if (
      !req.query &&
      (!req.vector || req.vector.length === 0) &&
      !req.vector_b64 &&
      !req.related_to
    ) {
      throw new GraphANNError("search() requires `query`, `vector`, `vector_b64`, or `related_to`");
    }
    validateSearchOptions(req);
    const body: Record<string, unknown> = {};
    if (req.query !== undefined) body.query = req.query;
    if (req.vector !== undefined) body.vector = req.vector;
    if (req.vector_b64 !== undefined) body.vector_b64 = req.vector_b64;
    if (req.k !== undefined) body.k = req.k;
    if (req.filter !== undefined) body.filter = req.filter;
    if (req.rerank !== undefined) body.rerank = req.rerank;
    if (req.candidate_k !== undefined) body.candidate_k = req.candidate_k;
    if (req.rerank_k !== undefined) body.rerank_k = req.rerank_k;
    if (req.ef_search !== undefined) body.ef_search = req.ef_search;
    if (req.hybrid !== undefined) body.hybrid = req.hybrid;
    if (req.group_by !== undefined) body.group_by = req.group_by;
    if (req.max_per_doc !== undefined) body.max_per_doc = req.max_per_doc;
    if (req.related_to !== undefined) body.related_to = req.related_to;
    if (req.hops !== undefined) body.hops = req.hops;
    if (req.fanout !== undefined) body.fanout = req.fanout;
    if (req.novel_only !== undefined) body.novel_only = req.novel_only;
    if (req.diversity !== undefined) body.diversity = req.diversity;
    if (req.context_budget !== undefined) body.context_budget = req.context_budget;
    if (req.min_score !== undefined) body.min_score = req.min_score;
    if (req.min_score_on !== undefined) body.min_score_on = req.min_score_on;
    if (req.recency !== undefined) body.recency = req.recency;
    const resp = await this.send<SearchResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(req.indexId)}/search`,
        body,
      },
      { ...opts, idempotent: true },
    );
    return { ...nullListsAsEmpty(resp, "degraded_shards"), results: resp.results ?? [] };
  }

  /** POST /v1/orgs/{orgID}/users/{userID}/search */
  async multiSearch(
    req: MultiSearchRequest,
    opts: RequestOptions = {},
  ): Promise<MultiSearchResponse> {
    const body: Record<string, unknown> = { query: req.query };
    if (req.k !== undefined) body.k = req.k;
    if (req.max_results !== undefined) body.max_results = req.max_results;
    if (req.sources !== undefined) body.sources = req.sources;
    if (req.ef_search !== undefined) body.ef_search = req.ef_search;
    if (req.include_text !== undefined) body.include_text = req.include_text;
    if (req.start_time !== undefined) body.start_time = req.start_time;
    if (req.end_time !== undefined) body.end_time = req.end_time;
    if (req.distance_threshold !== undefined) body.distance_threshold = req.distance_threshold;
    const resp = await this.send<MultiSearchResponse>(
      {
        method: "POST",
        path: `/v1/orgs/${encodeURIComponent(req.orgId)}/users/${encodeURIComponent(req.userId)}/search`,
        body,
      },
      { ...opts, idempotent: true },
    );
    return { ...resp, results: resp.results ?? [] };
  }

  // -------------------------------------------------------------------------
  // Org-level sync
  // -------------------------------------------------------------------------

  /** POST /v1/orgs/{orgID}/documents */
  async syncDocuments(
    req: OrgSyncDocumentsRequest,
    opts: RequestOptions = {},
  ): Promise<OrgSyncDocumentsResponse> {
    const body: Record<string, unknown> = {
      user_id: req.user_id,
      source_type: req.source_type,
      shared: req.shared,
      documents: req.documents,
    };
    return this.send<OrgSyncDocumentsResponse>(
      {
        method: "POST",
        path: `/v1/orgs/${encodeURIComponent(req.orgId)}/documents`,
        body,
      },
      opts,
    );
  }

  /** GET /v1/orgs/{orgID}/shared/indexes */
  async listSharedIndexes(
    orgId: string,
    opts: RequestOptions = {},
  ): Promise<SharedIndexListResponse> {
    return nullListsAsEmpty(
      await this.send<SharedIndexListResponse>(
        {
          method: "GET",
          path: `/v1/orgs/${encodeURIComponent(orgId)}/shared/indexes`,
        },
        { ...opts, idempotent: true },
      ),
      "indexes",
    );
  }

  /** GET /v1/orgs/{orgID}/users/{userID}/indexes */
  async listUserIndexes(
    orgId: string,
    userId: string,
    opts: RequestOptions = {},
  ): Promise<OrgIndexListResponse> {
    return nullListsAsEmpty(
      await this.send<OrgIndexListResponse>(
        {
          method: "GET",
          path: `/v1/orgs/${encodeURIComponent(orgId)}/users/${encodeURIComponent(userId)}/indexes`,
        },
        { ...opts, idempotent: true },
      ),
      "indexes",
    );
  }

  // -------------------------------------------------------------------------
  // Jobs (hot-model-switch + read/list)
  // -------------------------------------------------------------------------

  /** PATCH /v1/tenants/{tid}/indexes/{iid}/embedding-model */
  async switchEmbeddingModel(
    req: SwitchEmbeddingModelRequest,
    opts: RequestOptions = {},
  ): Promise<SwitchEmbeddingModelResponse> {
    const tenantId = req.tenantId ?? this.requireTenant(opts);
    const body: Record<string, unknown> = {
      embedding_backend: req.embedding_backend,
      model: req.model,
      dimension: req.dimension,
    };
    if (req.endpoint_override !== undefined) body.endpoint_override = req.endpoint_override;
    if (req.api_key !== undefined) body.api_key = req.api_key;
    return this.send<SwitchEmbeddingModelResponse>(
      {
        method: "PATCH",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(req.indexId)}/embedding-model`,
        body,
      },
      opts,
    );
  }

  /** GET /v1/jobs/{jobID} */
  async getJob(jobId: string, opts: RequestOptions = {}): Promise<Job> {
    return this.send<Job>(
      { method: "GET", path: `/v1/jobs/${encodeURIComponent(jobId)}` },
      { ...opts, idempotent: true },
    );
  }

  /** GET /v1/jobs or /v1/tenants/{tid}/jobs */
  async listJobs(args: ListJobsOptions = {}, opts: RequestOptions = {}): Promise<ListJobsResponse> {
    const query: Record<string, string | number | undefined> = {};
    if (args.status !== undefined) query.status = args.status;
    if (args.cursor !== undefined) query.cursor = args.cursor;
    if (args.limit !== undefined) query.limit = args.limit;

    let path: string;
    if (args.scope === "all") {
      path = "/v1/jobs";
    } else {
      const tenantId = args.tenantId ?? this.requireTenant(opts);
      path = `/v1/tenants/${encodeURIComponent(tenantId)}/jobs`;
    }
    return nullListsAsEmpty(
      await this.send<ListJobsResponse>(
        { method: "GET", path, query },
        { ...opts, idempotent: true },
      ),
      "jobs",
    );
  }

  /**
   * GET /v1/jobs?scope=cluster. Merges the jobs of every cluster node, newest first.
   * The server refuses a cursor with this scope, so the call returns one page. A node
   * that does not answer is in `nodes_down` and the answer is `partial`.
   */
  async listClusterJobs(
    args: ListClusterJobsOptions = {},
    opts: RequestOptions = {},
  ): Promise<ClusterJobsResponse> {
    const query: Record<string, string | number | undefined> = { scope: "cluster" };
    if (args.status !== undefined) query.status = args.status;
    if (args.limit !== undefined) query.limit = args.limit;
    return nullListsAsEmpty(
      await this.send<ClusterJobsResponse>(
        { method: "GET", path: "/v1/jobs", query },
        { ...opts, idempotent: true },
      ),
      "jobs",
      "nodes_down",
    );
  }

  // -------------------------------------------------------------------------
  // Cluster (read-only)
  // -------------------------------------------------------------------------

  /** GET /v1/cluster/nodes (Admin) */
  async getClusterNodes(opts: RequestOptions = {}): Promise<ClusterNodesResponse> {
    return nullListsAsEmpty(
      await this.send<ClusterNodesResponse>(
        { method: "GET", path: "/v1/cluster/nodes" },
        { ...opts, idempotent: true },
      ),
      "nodes",
    );
  }

  /** GET /v1/cluster/shards (Admin) */
  async getClusterShards(opts: RequestOptions = {}): Promise<ClusterShardsResponse> {
    const resp = await this.send<ClusterShardsResponse>(
      { method: "GET", path: "/v1/cluster/shards" },
      { ...opts, idempotent: true },
    );
    const out = nullListsAsEmpty(resp, "shards");
    return out.shards
      ? { ...out, shards: out.shards.map((s) => nullListsAsEmpty(s, "replicas")) }
      : out;
  }

  /** GET /v1/cluster/health */
  async getClusterHealth(opts: RequestOptions = {}): Promise<ClusterHealthResponse> {
    return this.send<ClusterHealthResponse>(
      { method: "GET", path: "/v1/cluster/health" },
      { ...opts, idempotent: true },
    );
  }

  // -------------------------------------------------------------------------
  // LLM Settings (org-scoped)
  //
  // Server route is /v1/orgs/{orgID}/llm-settings. Updates are partial-merge via
  // PATCH; pass only the fields you want to change. DELETE resets to
  // server defaults.
  // -------------------------------------------------------------------------

  /** GET /v1/orgs/{orgID}/llm-settings */
  async getLLMSettings(orgId: string, opts: RequestOptions = {}): Promise<LLMSettings> {
    return this.send<LLMSettings>(
      {
        method: "GET",
        path: `/v1/orgs/${encodeURIComponent(orgId)}/llm-settings`,
      },
      { ...opts, idempotent: true },
    );
  }

  /** PATCH /v1/orgs/{orgID}/llm-settings (partial merge) */
  async updateLLMSettings(
    orgId: string,
    settings: LLMSettingsPatch,
    opts: RequestOptions = {},
  ): Promise<UpdateLLMSettingsResponse> {
    return this.send<UpdateLLMSettingsResponse>(
      {
        method: "PATCH",
        path: `/v1/orgs/${encodeURIComponent(orgId)}/llm-settings`,
        body: settings,
      },
      opts,
    );
  }

  /** DELETE /v1/orgs/{orgID}/llm-settings */
  async deleteLLMSettings(
    orgId: string,
    opts: RequestOptions = {},
  ): Promise<DeleteLLMSettingsResponse> {
    return this.send<DeleteLLMSettingsResponse>(
      {
        method: "DELETE",
        path: `/v1/orgs/${encodeURIComponent(orgId)}/llm-settings`,
      },
      opts,
    );
  }

  // -------------------------------------------------------------------------
  // API keys
  // -------------------------------------------------------------------------

  /** POST /v1/tenants/{tid}/api-keys */
  async createAPIKey(req: CreateAPIKeyRequest, opts: RequestOptions = {}): Promise<APIKey> {
    const tenantId = req.tenantId ?? this.requireTenant(opts);
    const body: Record<string, unknown> = { name: req.name, user_id: req.user_id };
    if (req.role !== undefined) body.role = req.role;
    const key = await this.send<APIKey>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/api-keys`,
        body,
      },
      opts,
    );
    return hideWhenPrinted(key, "plaintext");
  }

  /** GET /v1/tenants/{tid}/api-keys */
  async listAPIKeys(opts: RequestOptions = {}): Promise<ListAPIKeysResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<ListAPIKeysResponse>(
        {
          method: "GET",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/api-keys`,
        },
        { ...opts, idempotent: true },
      ),
      "api_keys",
    );
  }

  /** DELETE /v1/tenants/{tid}/api-keys/{keyId} */
  async revokeAPIKey(keyId: string, opts: RequestOptions = {}): Promise<void> {
    const tenantId = this.requireTenant(opts);
    await this.send<void>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/api-keys/${encodeURIComponent(keyId)}`,
      },
      opts,
    );
  }

  /** DELETE /v1/tenants/{tid}/users/{userID} */
  async deleteUser(tenantId: TenantID, userId: string, opts: RequestOptions = {}): Promise<void> {
    await this.send<void>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/users/${encodeURIComponent(userId)}`,
      },
      opts,
    );
  }

  // -------------------------------------------------------------------------
  // Resources (atomic upsert)
  // -------------------------------------------------------------------------

  /**
   * PUT /v1/tenants/{tid}/indexes/{iid}/resources/{resourceID}
   *
   * Atomically creates or replaces a named resource: parses the text, chunks
   * it, embeds it, and swaps any prior chunks for this resource in one round-
   * trip. The response indicates whether the resource was `"create"`d or
   * `"update"`d and how many chunks were added / tombstoned.
   */
  async upsertResource(
    indexId: IndexID,
    resourceId: string,
    req: UpsertResourceRequest,
    opts: RequestOptions = {},
  ): Promise<UpsertResourceResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<UpsertResourceResponse>(
      {
        method: "PUT",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/resources/${encodeURIComponent(resourceId)}`,
        body: req,
      },
      opts,
    );
  }

  // -------------------------------------------------------------------------
  // Batch search
  // -------------------------------------------------------------------------

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/search/batch
   *
   * Runs multiple independent queries against one index in a single HTTP
   * request — amortizes per-request socket overhead for offline/pipeline
   * callers (evaluation runs, reranking stages, migrations). Capped at 128
   * queries per request. One query failing does not fail the batch: its
   * slot in the response carries `error` instead of `results`/`total`.
   * `recency` is refused in a batch (400 for the whole batch). When an
   * entry has `error` set, its `results` is empty.
   */
  async batchSearch(
    indexId: IndexID,
    queries: BatchSearchRequest["queries"],
    opts: RequestOptions = {},
  ): Promise<BatchSearchResponse> {
    const tenantId = this.requireTenant(opts);
    queries.forEach((q, i) => validateSearchOptions(q, `queries[${i}]`));
    const resp = await this.send<BatchSearchResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/search/batch`,
        body: { queries },
      },
      { ...opts, idempotent: true },
    );
    const out = nullListsAsEmpty(resp, "responses");
    return out.responses
      ? { ...out, responses: out.responses.map((r) => nullListsAsEmpty(r, "results")) }
      : out;
  }

  // -------------------------------------------------------------------------
  // Index maintenance: compact-all
  // -------------------------------------------------------------------------

  /**
   * POST /v1/tenants/{tid}/indexes/compact-all
   *
   * Queues every index owned by the tenant onto the compaction scheduler;
   * indexes compact one at a time. An index already queued or in flight is
   * reported in `skipped` rather than re-queued. Throws `ConflictError`
   * (HTTP 409) when the server has no compaction scheduler wired. Track
   * progress via `listJobs`.
   */
  async compactAllIndexes(opts: RequestOptions = {}): Promise<CompactAllResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<CompactAllResponse>(
        {
          method: "POST",
          path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/compact-all`,
        },
        opts,
      ),
      "queued",
      "skipped",
    );
  }

  // -------------------------------------------------------------------------
  // License
  // -------------------------------------------------------------------------

  /**
   * GET /v1/license/status
   *
   * Unauthenticated, like `health`. Returns this node's license activation
   * state, entitlements, and fingerprint match — `current_fingerprint` is
   * what to paste into the licensing panel to rebind. 404s (not 501) when
   * the server was started without a license manager.
   */
  async getLicenseStatus(opts: RequestOptions = {}): Promise<LicenseStatus> {
    return this.send<LicenseStatus>(
      { method: "GET", path: "/v1/license/status", signal: opts.signal },
      { ...opts, idempotent: true },
    );
  }

  /**
   * GET /v1/license/audit
   *
   * This node's own local license state-transition history, newest first —
   * not the staff panel's cross-customer audit trail. Unauthenticated, same
   * posture as `getLicenseStatus`.
   *
   * @param limit Maximum events to return. Omitted, zero, negative, or
   *   greater than 1000 are all clamped to 1000 server-side.
   */
  async getLicenseAudit(limit?: number, opts: RequestOptions = {}): Promise<LicenseAuditEvent[]> {
    const query: Record<string, number | undefined> = {};
    if (limit !== undefined) query.limit = limit;
    const events = await this.send<LicenseAuditEvent[] | null>(
      {
        method: "GET",
        path: "/v1/license/audit",
        ...(Object.keys(query).length > 0 ? { query } : {}),
        signal: opts.signal,
      },
      { ...opts, idempotent: true },
    );
    return events ?? [];
  }

  // -------------------------------------------------------------------------
  // Admin: fleet embedding-space observability
  // -------------------------------------------------------------------------

  /**
   * GET /v1/admin/embed-space
   *
   * Fleet-wide answer to "how many indexes are actually being
   * fingerprint-checked, and which ones are not" — one row per catalog
   * index (cold indexes included; their on-disk header is peeked, not
   * loaded). `sum(counts.values())` always equals `indexes.length`.
   */
  async getEmbedSpaceAdmin(opts: RequestOptions = {}): Promise<EmbedSpaceAdminResponse> {
    return nullListsAsEmpty(
      await this.send<EmbedSpaceAdminResponse>(
        { method: "GET", path: "/v1/admin/embed-space" },
        { ...opts, idempotent: true },
      ),
      "indexes",
    );
  }

  /**
   * GET /v1/admin/api-key-status
   *
   * Per-tenant active-key counts plus the node's security posture. Rows are
   * scoped to the caller (node admin sees all, a tenant key sees its own).
   * Never returns key material.
   */
  async getAPIKeyStatus(opts: RequestOptions = {}): Promise<APIKeyStatusResponse> {
    return nullListsAsEmpty(
      await this.send<APIKeyStatusResponse>(
        { method: "GET", path: "/v1/admin/api-key-status" },
        { ...opts, idempotent: true },
      ),
      "tenants",
    );
  }

  // -------------------------------------------------------------------------
  // Backups
  // -------------------------------------------------------------------------

  /**
   * POST /v1/tenants/{tid}/indexes/{iid}/backups
   *
   * Snapshots the index into the server's configured backup storage and
   * returns the new backup id plus its manifest. Only mounted with
   * `--backup-dir` or `--backup-s3-bucket`. HTTP 501 means backups are
   * disabled; 404 means the route is missing.
   */
  async createBackup(indexId: IndexID, opts: RequestOptions = {}): Promise<CreateBackupResponse> {
    const tenantId = this.requireTenant(opts);
    const resp = await this.send<CreateBackupResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/indexes/${encodeURIComponent(indexId)}/backups`,
      },
      opts,
    );
    return resp.manifest ? { ...resp, manifest: nullListsAsEmpty(resp.manifest, "chunks") } : resp;
  }

  /** GET /v1/tenants/{tid}/backups — every backup summary for the tenant. */
  async listBackups(opts: RequestOptions = {}): Promise<ListBackupsResponse> {
    const tenantId = this.requireTenant(opts);
    return nullListsAsEmpty(
      await this.send<ListBackupsResponse>(
        { method: "GET", path: `/v1/tenants/${encodeURIComponent(tenantId)}/backups` },
        { ...opts, idempotent: true },
      ),
      "backups",
    );
  }

  /**
   * POST /v1/tenants/{tid}/backups/{backupID}/restore
   *
   * Restores the named backup into a new index within the path tenant.
   * Pass a bare destination index id, or a `RestoreBackupRequest` to also
   * set the restored index's display `name` (server default
   * `"<source name> (restored)"`). `backupId` is percent-encoded here
   * because a backup id contains slashes (it embeds the tenant, index, and
   * timestamp).
   */
  async restoreBackup(
    backupId: string,
    dest: IndexID | RestoreBackupRequest,
    opts: RequestOptions = {},
  ): Promise<RestoreBackupResponse> {
    const tenantId = this.requireTenant(opts);
    const body: RestoreBackupRequest = typeof dest === "string" ? { dest_index: dest } : dest;
    return this.send<RestoreBackupResponse>(
      {
        method: "POST",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/backups/${encodeURIComponent(backupId)}/restore`,
        body,
      },
      opts,
    );
  }

  /**
   * DELETE /v1/tenants/{tid}/backups/{backupID}
   *
   * Permanently deletes a backup from storage. `backupId` is
   * percent-encoded here because a backup id contains slashes.
   */
  async deleteBackup(backupId: string, opts: RequestOptions = {}): Promise<DeleteBackupResponse> {
    const tenantId = this.requireTenant(opts);
    return this.send<DeleteBackupResponse>(
      {
        method: "DELETE",
        path: `/v1/tenants/${encodeURIComponent(tenantId)}/backups/${encodeURIComponent(backupId)}`,
      },
      opts,
    );
  }

  /**
   * GET /v1/admin/backups
   *
   * Cross-tenant backup list with tenant/index display names, newest first.
   * Keyset-paged: pass the previous `next_cursor` as `cursor`; it is empty on
   * the last page. Only mounted when the server has backup storage configured.
   */
  async listAllBackups(
    args: ListAllBackupsOptions = {},
    opts: RequestOptions = {},
  ): Promise<AdminBackupList> {
    const query: Record<string, string | number | undefined> = {};
    if (args.tenantId !== undefined) query.tenant_id = args.tenantId;
    if (args.indexId !== undefined) query.index_id = args.indexId;
    if (args.limit !== undefined) query.limit = args.limit;
    if (args.cursor !== undefined) query.cursor = args.cursor;
    return nullListsAsEmpty(
      await this.send<AdminBackupList>(
        { method: "GET", path: "/v1/admin/backups", query },
        { ...opts, idempotent: true },
      ),
      "backups",
    );
  }

  /**
   * GET /v1/admin/backups/status
   *
   * State of the scheduled backup loop; `enabled` is false when no
   * `--backup-cron` schedule is configured. Only mounted when the server has
   * backup storage configured.
   */
  async getBackupStatus(opts: RequestOptions = {}): Promise<BackupScheduleStatus> {
    return this.send<BackupScheduleStatus>(
      { method: "GET", path: "/v1/admin/backups/status" },
      { ...opts, idempotent: true },
    );
  }

  // -------------------------------------------------------------------------
  // Internal request dispatcher
  // -------------------------------------------------------------------------

  /**
   * Single dispatcher that all public methods route through. Handles:
   *   - merging per-call options into the http request
   *   - cache lookup/storage (only when `idempotent: true` and cache is on)
   *   - singleflight coalescing (only when `idempotent: true` and singleflight is on)
   *
   * Mutations bypass both layers and invalidate all cached reads on success.
   * Read-only POST requests are marked idempotent by their callers.
   */
  private async send<T>(
    req: HTTPRequest,
    flags: RequestOptions & { idempotent?: boolean } = {},
  ): Promise<T> {
    const merged: HTTPRequest = {
      ...req,
      signal: flags.signal ?? req.signal,
      timeoutMs: flags.timeout ?? req.timeoutMs,
      headers: {
        ...(req.headers ?? {}),
        ...(flags.tenantId ? { "x-tenant-id": flags.tenantId } : {}),
        ...(flags.headers ?? {}),
      },
    };

    const generation = this.generation;
    const key =
      flags.idempotent && (this.cache !== null || this.opts.singleflight)
        ? `${generation} ${merged.method} ${merged.path}?${stableHash(merged.query ?? null)} :: ${stableHash(merged.body ?? null)} :: ${stableHash(merged.headers ?? null)}`
        : "";

    if (flags.idempotent && this.cache !== null && !flags.bypassCache && key) {
      const hit = this.cache.get(key);
      if (hit !== undefined) {
        this.opts.metricsHook?.("cache.hit", 1, { path: merged.path });
        return hit as T;
      }
      this.opts.metricsHook?.("cache.miss", 1, { path: merged.path });
    }

    const exec = async (): Promise<T> => {
      const result = await request<T>(this.opts, merged);
      if (!flags.idempotent) {
        this.generation++;
        this.cache?.clear();
      } else if (
        generation === this.generation &&
        this.cache !== null &&
        !flags.bypassCache &&
        key
      ) {
        this.cache.set(key, result);
      }
      return result;
    };

    if (flags.idempotent && this.opts.singleflight && !flags.bypassSingleflight && key) {
      if (this.singleflight.has(key)) {
        this.opts.metricsHook?.("singleflight.coalesced", 1, { path: merged.path });
      }
      return this.singleflight.do(key, exec) as Promise<T>;
    }
    return exec();
  }

  private requireTenant(opts: RequestOptions): TenantID {
    const tenantId = opts.tenantId ?? this.opts.tenantId;
    if (!tenantId) {
      throw new GraphANNError(
        "tenantId is required: pass it in ClientOptions or in the per-request options",
      );
    }
    return tenantId;
  }
}
/** Error text of the deprecated `deleteChunks`. */
const DELETE_CHUNKS_REFUSED =
  "deleteChunks cannot delete by integer chunk ID, because the server gives the numbers to other chunks " +
  "after a compaction, a delete or a restart. Use deleteChunk with a UUID from the chunk_ids of " +
  "addDocuments, or bulkDeleteByExternalIds. No request was sent.";

/** Largest `context_budget.tokens` the server accepts; the smallest is 1. */
const MAX_CONTEXT_BUDGET_TOKENS = 32768;

/**
 * Repeats the server checks that need only the request: `min_score` and
 * `min_score_on` go together, `min_score` is finite, and `context_budget.tokens`
 * is an integer within bounds. Throws {@link ValidationError} before anything is sent.
 */
function validateSearchOptions(
  q: Pick<SearchRequestBody, "min_score" | "min_score_on" | "context_budget">,
  where = "search",
): void {
  const fail = (msg: string): never => {
    throw new ValidationError(`${where}: ${msg}`);
  };
  if (q.min_score === undefined) {
    if (q.min_score_on !== undefined) fail("min_score_on requires min_score");
  } else {
    if (!Number.isFinite(q.min_score)) fail("min_score must be a finite number");
    if (q.min_score_on !== "score" && q.min_score_on !== "rerank_score") {
      fail('min_score requires min_score_on ("score" or "rerank_score")');
    }
  }
  const tokens = q.context_budget?.tokens;
  if (
    q.context_budget !== undefined &&
    (!Number.isInteger(tokens) ||
      (tokens as number) < 1 ||
      (tokens as number) > MAX_CONTEXT_BUDGET_TOKENS)
  ) {
    fail(`context_budget.tokens must be between 1 and ${MAX_CONTEXT_BUDGET_TOKENS}`);
  }
}
