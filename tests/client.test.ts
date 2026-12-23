/**
 * End-to-end client tests using msw to mock the GraphANN HTTP API.
 *
 * Covers: success path, error mapping for every HTTP status the SDK knows
 * about, retry-after honoring, gzip thresholds, header propagation,
 * cancellation via AbortSignal, and cache + singleflight coalescing.
 */

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Client } from "../src/client.js";
import {
  AuthenticationError,
  AuthorizationError,
  ConflictError,
  GraphANNError,
  NotFoundError,
  PayloadTooLargeError,
  RateLimitError,
  ServerError,
  ValidationError,
} from "../src/errors.js";
import { SDK_VERSION } from "../src/options.js";

const BASE = "http://graphann.test";

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function newClient(overrides: Partial<ConstructorParameters<typeof Client>[0]> = {}): Client {
  return new Client({
    baseUrl: BASE,
    apiKey: "ak_test",
    tenantId: "t_default",
    timeout: 5_000,
    maxRetries: 0,
    initialBackoff: 5,
    ...overrides,
  });
}

describe("Client.health", () => {
  it("returns 200 success", async () => {
    server.use(http.get(`${BASE}/health`, () => HttpResponse.json({ status: "healthy" })));
    const client = newClient();
    expect(await client.health()).toEqual({ status: "healthy" });
  });

  it("forwards X-API-Key and User-Agent", async () => {
    let captured: Headers | null = null;
    server.use(
      http.get(`${BASE}/health`, ({ request }) => {
        captured = request.headers;
        return HttpResponse.json({ status: "healthy" });
      }),
    );
    const client = newClient();
    await client.health();
    expect(captured).not.toBeNull();
    expect(captured!.get("x-api-key")).toBe("ak_test");
    expect(captured!.get("user-agent")).toContain(`graphann-typescript/${SDK_VERSION}`);
    expect(captured!.get("x-tenant-id")).toBe("t_default");
  });
});

describe("Client error mapping", () => {
  it("maps 400 to ValidationError", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants`, () =>
        HttpResponse.json(
          { error: { code: "validation_error", message: "name required" } },
          { status: 400 },
        ),
      ),
    );
    await expect(newClient().createTenant({ name: "" })).rejects.toBeInstanceOf(ValidationError);
  });

  it("maps 401 to AuthenticationError", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants`, () =>
        HttpResponse.json(
          { error: { code: "unauthorized", message: "Authentication required" } },
          { status: 401 },
        ),
      ),
    );
    await expect(newClient().listTenants()).rejects.toBeInstanceOf(AuthenticationError);
  });

  it("maps 403 to AuthorizationError", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants`, () =>
        HttpResponse.json(
          { error: { code: "forbidden", message: "Access denied" } },
          { status: 403 },
        ),
      ),
    );
    await expect(newClient().listTenants()).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("maps 404 to NotFoundError", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants/t_missing`, () =>
        HttpResponse.json(
          { error: { code: "not_found", message: "Tenant not found" } },
          { status: 404 },
        ),
      ),
    );
    await expect(newClient().getTenant("t_missing")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("maps 409 to ConflictError", async () => {
    server.use(
      http.patch(`${BASE}/v1/tenants/t_default/indexes/i_x/embedding-model`, () =>
        HttpResponse.json({ error: { code: "conflict", message: "in flight" } }, { status: 409 }),
      ),
    );
    await expect(
      newClient().switchEmbeddingModel({
        indexId: "i_x",
        embedding_backend: "ollama",
        model: "m",
        dimension: 768,
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("maps 413 to PayloadTooLargeError", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, () =>
        HttpResponse.json(
          { error: { code: "payload_too_large", message: "too big" } },
          { status: 413 },
        ),
      ),
    );
    await expect(newClient().addDocuments("i_x", [{ text: "hi" }])).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
  });

  it("maps 429 to RateLimitError with parsed Retry-After", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants`, () =>
        HttpResponse.json(
          { error: { code: "rate_limited", message: "slow down" } },
          { status: 429, headers: { "Retry-After": "7" } },
        ),
      ),
    );
    try {
      await newClient().listTenants();
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(RateLimitError);
      expect((err as RateLimitError).retryAfter).toBe(7_000);
    }
  });

  it("maps 5xx to ServerError preserving status", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants`, () =>
        HttpResponse.json({ error: { code: "internal_error", message: "boom" } }, { status: 502 }),
      ),
    );
    try {
      await newClient().listTenants();
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ServerError);
      expect((err as ServerError).status).toBe(502);
    }
  });

  it("base GraphANNError class is the parent", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants`, () =>
        HttpResponse.json({ error: { code: "internal_error", message: "boom" } }, { status: 500 }),
      ),
    );
    await expect(newClient().listTenants()).rejects.toBeInstanceOf(GraphANNError);
  });
});

describe("Retry behaviour", () => {
  it("retries on 503 then succeeds", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/health`, () => {
        calls++;
        if (calls < 2) {
          return HttpResponse.json(
            { error: { code: "internal_error", message: "warming up" } },
            { status: 503 },
          );
        }
        return HttpResponse.json({ status: "healthy" });
      }),
    );
    const client = newClient({ maxRetries: 3, initialBackoff: 5 });
    expect(await client.health()).toEqual({ status: "healthy" });
    expect(calls).toBe(2);
  });

  it("honors Retry-After on 429 then succeeds", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/health`, () => {
        calls++;
        if (calls < 2) {
          return HttpResponse.json(
            { error: { code: "rate_limited", message: "slow" } },
            { status: 429, headers: { "Retry-After": "0" } },
          );
        }
        return HttpResponse.json({ status: "healthy" });
      }),
    );
    const client = newClient({ maxRetries: 2, initialBackoff: 5 });
    expect(await client.health()).toEqual({ status: "healthy" });
    expect(calls).toBe(2);
  });

  it("does NOT retry on 400", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, () => {
        calls++;
        return HttpResponse.json(
          { error: { code: "bad_request", message: "no" } },
          { status: 400 },
        );
      }),
    );
    await expect(newClient({ maxRetries: 5 }).listTenants()).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(calls).toBe(1);
  });

  it("gives up after maxRetries", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/health`, () => {
        calls++;
        return HttpResponse.json(
          { error: { code: "internal_error", message: "down" } },
          { status: 503 },
        );
      }),
    );
    await expect(newClient({ maxRetries: 2, initialBackoff: 1 }).health()).rejects.toBeInstanceOf(
      ServerError,
    );
    expect(calls).toBe(3); // initial + 2 retries
  });
});

describe("AbortSignal", () => {
  it("cancels mid-request", async () => {
    server.use(
      http.get(`${BASE}/health`, async () => {
        await new Promise((r) => setTimeout(r, 100));
        return HttpResponse.json({ status: "healthy" });
      }),
    );
    const ctrl = new AbortController();
    const promise = newClient().health({ signal: ctrl.signal });
    setTimeout(() => ctrl.abort(new Error("user cancel")), 5);
    await expect(promise).rejects.toThrow();
  });
});

describe("Cache and singleflight", () => {
  it("collapses concurrent identical reads (singleflight)", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, async () => {
        calls++;
        await new Promise((r) => setTimeout(r, 20));
        return HttpResponse.json({ tenants: [], total: 0 });
      }),
    );
    const client = newClient({ singleflight: true });
    const [a, b, c] = await Promise.all([
      client.listTenants(),
      client.listTenants(),
      client.listTenants(),
    ]);
    expect(calls).toBe(1);
    expect(a).toEqual(b);
    expect(b).toEqual(c);
  });

  it("does NOT cache when cache:false (default)", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, () => {
        calls++;
        return HttpResponse.json({ tenants: [], total: calls });
      }),
    );
    const client = newClient({ singleflight: false });
    await client.listTenants();
    await client.listTenants();
    expect(calls).toBe(2);
  });

  it("caches reads when cache:true", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, () => {
        calls++;
        return HttpResponse.json({ tenants: [], total: calls });
      }),
    );
    const client = newClient({ cache: true, cacheTTL: 60_000, singleflight: false });
    const a = await client.listTenants();
    const b = await client.listTenants();
    expect(calls).toBe(1);
    expect(a).toEqual(b);
  });

  it("bypassCache forces a fresh request", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, () => {
        calls++;
        return HttpResponse.json({ tenants: [], total: calls });
      }),
    );
    const client = newClient({ cache: true, cacheTTL: 60_000, singleflight: false });
    await client.listTenants();
    await client.listTenants({ bypassCache: true });
    expect(calls).toBe(2);
  });

  it("isolates cached and concurrent reads by request-specific authorization headers", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants`, ({ request }) => {
        const authorized = request.headers.get("authorization") === "Bearer administrator";
        return HttpResponse.json({ tenants: [], total: authorized ? 2 : 1 });
      }),
    );
    const client = newClient({ cache: true, singleflight: true });
    const admin = { headers: { authorization: "Bearer administrator" } };
    const viewer = { headers: { authorization: "Bearer viewer" } };
    const [adminResult, viewerResult] = await Promise.all([
      client.listTenants(admin),
      client.listTenants(viewer),
    ]);
    expect(adminResult.total).toBe(2);
    expect(viewerResult.total).toBe(1);
    expect((await client.listTenants(viewer)).total).toBe(1);
    expect((await client.listTenants(admin)).total).toBe(2);
  });

  it("invalidates all read caches after a successful mutation", async () => {
    let total = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, () => HttpResponse.json({ tenants: [], total })),
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, () =>
        HttpResponse.json({ results: [], total }),
      ),
      http.post(`${BASE}/v1/tenants`, () => {
        total++;
        return HttpResponse.json({ id: "t_new", name: "new" }, { status: 201 });
      }),
    );
    const client = newClient({ cache: true });
    expect((await client.listTenants()).total).toBe(0);
    expect((await client.search({ indexId: "i_x", query: "hello" })).total).toBe(0);
    await client.createTenant({ name: "new" });
    expect((await client.listTenants()).total).toBe(1);
    expect((await client.search({ indexId: "i_x", query: "hello" })).total).toBe(1);
  });

  it("preserves cached reads after failed mutations and read-only POSTs", async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, () => HttpResponse.json({ tenants: [], total: ++calls })),
      http.post(`${BASE}/v1/tenants`, () =>
        HttpResponse.json(
          { error: { code: "validation_error", message: "invalid" } },
          { status: 400 },
        ),
      ),
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, () =>
        HttpResponse.json({ results: [], total: 0 }),
      ),
    );
    const client = newClient({ cache: true });
    expect((await client.listTenants()).total).toBe(1);
    await expect(client.createTenant({ name: "bad" })).rejects.toBeInstanceOf(ValidationError);
    expect((await client.listTenants()).total).toBe(1);
    await client.search({ indexId: "i_x", query: "hello" });
    expect((await client.listTenants()).total).toBe(1);
    expect(calls).toBe(1);
  });

  it.each([
    { cache: true, singleflight: true },
    { cache: true, singleflight: false },
    { cache: false, singleflight: true },
  ])("isolates delayed reads across mutations with %j", async (options) => {
    let releaseOld!: () => void;
    let markStarted!: () => void;
    const oldBlocked = new Promise<void>((resolve) => {
      releaseOld = resolve;
    });
    const oldStarted = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    let total = 0;
    let calls = 0;
    server.use(
      http.get(`${BASE}/v1/tenants`, async () => {
        calls++;
        const snapshot = total;
        if (calls === 1) {
          markStarted();
          await oldBlocked;
        }
        return HttpResponse.json({ tenants: [], total: snapshot });
      }),
      http.post(`${BASE}/v1/tenants`, () => {
        total++;
        return HttpResponse.json({ id: "t_new", name: "new" }, { status: 201 });
      }),
    );
    const client = newClient({ ...options, cacheSize: 1 });
    const oldRead = client.listTenants();
    await oldStarted;
    try {
      await client.createTenant({ name: "new" });
      // Must not join the read that started before the mutation.
      expect((await client.listTenants()).total).toBe(1);
    } finally {
      releaseOld();
      await oldRead;
    }
    expect((await oldRead).total).toBe(0);
    // The old completion must neither overwrite nor evict the fresh cache entry.
    expect((await client.listTenants()).total).toBe(1);
    expect(calls).toBe(options.cache ? 2 : 3);
  });
});

describe("Tenant override", () => {
  it("uses per-call tenantId in URL", async () => {
    let path = "";
    server.use(
      http.get(`${BASE}/v1/tenants/t_override/indexes`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ indexes: [], total: 0 });
      }),
    );
    await newClient().listIndexes({ tenantId: "t_override" });
    expect(path).toBe("/v1/tenants/t_override/indexes");
  });

  it("requires tenantId when none configured", async () => {
    const client = new Client({ baseUrl: BASE, apiKey: "ak_test" });
    await expect(client.listIndexes()).rejects.toThrow(/tenantId is required/);
  });
});

describe("Search request building", () => {
  it("rejects search() with neither query nor vector", async () => {
    await expect(newClient().search({ indexId: "i_x" })).rejects.toThrow(/query.*vector/i);
  });

  it("sends `query` for text search", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().search({ indexId: "i_x", query: "hello", k: 7 });
    expect(captured).toEqual({ query: "hello", k: 7 });
  });

  it("sends `vector` for vector search via search()", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().search({ indexId: "i_x", vector: [0.1, 0.2], k: 5 });
    expect(captured).toEqual({ vector: [0.1, 0.2], k: 5 });
  });

  it("sends ef_search in search body", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().search({ indexId: "i_x", query: "hello", k: 3, ef_search: 256 });
    expect(captured).toEqual({ query: "hello", k: 3, ef_search: 256 });
  });

  it("decodes the optional sharded-path response fields", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, () =>
        HttpResponse.json({
          results: [{ id: "doc-1", score: 0.9 }],
          total: 1,
          partial: true,
          shards_total: 4,
          shards_ok: 3,
          degraded_shards: ["shard-2"],
          rerank_applied: true,
        }),
      ),
    );
    const r = await newClient().search({ indexId: "i_x", query: "hello" });
    expect(r.partial).toBe(true);
    expect(r.shards_total).toBe(4);
    expect(r.shards_ok).toBe(3);
    expect(r.degraded_shards).toEqual(["shard-2"]);
    expect(r.rerank_applied).toBe(true);
  });

  it("leaves sharded-path fields undefined on local responses", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, () =>
        HttpResponse.json({ results: [], total: 0 }),
      ),
    );
    const r = await newClient().search({ indexId: "i_x", query: "hello" });
    expect(r.partial).toBeUndefined();
    expect(r.shards_total).toBeUndefined();
    expect(r.shards_ok).toBeUndefined();
    expect(r.degraded_shards).toBeUndefined();
    expect(r.rerank_applied).toBeUndefined();
  });

  it("sends filter.equals in search body", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().search({
      indexId: "i_x",
      query: "hi",
      filter: { equals: { lang: "en", env: "prod" } },
    });
    expect((captured as { filter: { equals: Record<string, string> } }).filter.equals).toEqual({
      lang: "en",
      env: "prod",
    });
  });
});

describe("upsertResource", () => {
  it("sends PUT with text and metadata", async () => {
    let captured: unknown = null;
    let capturedMethod = "";
    server.use(
      http.put(`${BASE}/v1/tenants/t_default/indexes/i_x/resources/doc-1`, async ({ request }) => {
        capturedMethod = request.method;
        captured = await request.json();
        return HttpResponse.json({
          resource_id: "doc-1",
          chunks_added: 3,
          chunks_tombstoned: 0,
          operation: "create",
        });
      }),
    );
    const resp = await newClient().upsertResource("i_x", "doc-1", {
      text: "hello world",
      metadata: { src: "test" },
    });
    expect(capturedMethod).toBe("PUT");
    expect(captured).toEqual({ text: "hello world", metadata: { src: "test" } });
    expect(resp.resource_id).toBe("doc-1");
    expect(resp.chunks_added).toBe(3);
    expect(resp.operation).toBe("create");
  });

  it("returns update operation on second call", async () => {
    server.use(
      http.put(`${BASE}/v1/tenants/t_default/indexes/i_x/resources/doc-1`, () =>
        HttpResponse.json({
          resource_id: "doc-1",
          chunks_added: 2,
          chunks_tombstoned: 3,
          operation: "update",
        }),
      ),
    );
    const resp = await newClient().upsertResource("i_x", "doc-1", { text: "updated" });
    expect(resp.operation).toBe("update");
    expect(resp.chunks_tombstoned).toBe(3);
  });
});

describe("createIndex with compression and approximate", () => {
  it("sends compression and approximate fields", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(
          {
            id: "i_new",
            tenant_id: "t_default",
            name: "demo",
            status: "empty",
            num_docs: 0,
            num_chunks: 0,
            dimension: 0,
            created_at: "2026-04-28T00:00:00Z",
            updated_at: "2026-04-28T00:00:00Z",
            compression: "pq",
            approximate: true,
          },
          { status: 201 },
        );
      }),
    );
    const idx = await newClient().createIndex({
      name: "demo",
      compression: "pq",
      approximate: true,
    });
    expect(captured).toEqual({ name: "demo", compression: "pq", approximate: true });
    expect(idx.compression).toBe("pq");
    expect(idx.approximate).toBe(true);
  });
});

describe("updateIndex", () => {
  it("PATCHes compression and returns the updated index", async () => {
    let captured: unknown = null;
    let method = "";
    server.use(
      http.patch(`${BASE}/v1/tenants/t_default/indexes/i_x`, async ({ request }) => {
        method = request.method;
        captured = await request.json();
        return HttpResponse.json({
          id: "i_x",
          tenant_id: "t_default",
          name: "demo",
          status: "ready",
          num_docs: 10,
          num_chunks: 40,
          dimension: 384,
          created_at: "2026-06-01T00:00:00Z",
          updated_at: "2026-06-10T00:00:00Z",
          compression: "scalar",
        });
      }),
    );
    const idx = await newClient().updateIndex("i_x", { compression: "scalar" });
    expect(method).toBe("PATCH");
    expect(captured).toEqual({ compression: "scalar" });
    expect(idx.compression).toBe("scalar");
  });
});

describe("compactIndex", () => {
  it("POSTs {} with Content-Type: application/json and decodes the 200 body", async () => {
    let contentType: string | null = null;
    let rawBody = "";
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/compact`, async ({ request }) => {
        contentType = request.headers.get("content-type");
        rawBody = await request.text();
        return HttpResponse.json({
          index_id: "i_x",
          status: "compacting",
          message: "Index compaction started",
        });
      }),
    );
    const r = await newClient().compactIndex("i_x");
    expect(contentType).toBe("application/json");
    expect(rawBody).toBe("{}");
    expect(r.status).toBe("compacting");
  });

  it("throws ConflictError while a compaction is in flight", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/compact`, () =>
        HttpResponse.json(
          { error: { code: "conflict", message: "compaction already in progress for this index" } },
          { status: 409 },
        ),
      ),
    );
    await expect(newClient().compactIndex("i_x")).rejects.toBeInstanceOf(ConflictError);
  });
});

describe("flushIndex", () => {
  it("POSTs /flush with a JSON content-type and decodes {flushed:true}", async () => {
    let contentType: string | null = null;
    let path = "";
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/flush`, ({ request }) => {
        contentType = request.headers.get("content-type");
        path = new URL(request.url).pathname;
        return HttpResponse.json({ flushed: true });
      }),
    );
    const r = await newClient().flushIndex("i_x");
    expect(path).toBe("/v1/tenants/t_default/indexes/i_x/flush");
    expect(contentType).toBe("application/json");
    expect(r.flushed).toBe(true);
  });
});

describe("rebuildGraph", () => {
  it("POSTs /rebuild-graph and decodes the response", async () => {
    let path = "";
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/rebuild-graph`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ rebuilt: true, chunks: 52000, wall_ms: 1234 });
      }),
    );
    const r = await newClient().rebuildGraph("i_x");
    expect(path).toBe("/v1/tenants/t_default/indexes/i_x/rebuild-graph");
    expect(r.rebuilt).toBe(true);
    expect(r.chunks).toBe(52000);
    expect(r.wall_ms).toBe(1234);
  });

  it("throws ConflictError while compaction is in progress", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/rebuild-graph`, () =>
        HttpResponse.json(
          { error: { code: "conflict", message: "compaction in progress" } },
          { status: 409 },
        ),
      ),
    );
    await expect(newClient().rebuildGraph("i_x")).rejects.toBeInstanceOf(ConflictError);
  });
});

describe("Document operations", () => {
  it("addDocuments wraps the array in `documents`", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(
          { added: 2, index_id: "i_x", chunk_ids: ["chunk-0", "chunk-1"] },
          { status: 201 },
        );
      }),
    );
    const docs = [{ text: "a" }, { text: "b" }];
    const r = await newClient().addDocuments("i_x", docs);
    expect(captured).toEqual({ documents: docs });
    expect(r.added).toBe(2);
  });

  it("addDocuments accepts an AddDocumentsRequest with defer_save and bulk", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(
          { added: 1, index_id: "i_x", chunk_ids: ["chunk-0"] },
          { status: 201 },
        );
      }),
    );
    const docs = [{ text: "a" }];
    await newClient().addDocuments("i_x", { documents: docs, defer_save: true, bulk: true });
    expect(captured).toEqual({ documents: docs, defer_save: true, bulk: true });
  });

  it("addDocuments passes per-document vectors through (precomputed ingest)", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(
          { added: 2, index_id: "i_x", chunk_ids: ["chunk-0", "chunk-1"] },
          { status: 201 },
        );
      }),
    );
    const docs = [
      { id: "ext-1", text: "a", vector: [0.1, 0.2] },
      { id: "ext-2", text: "b", vector: [0.3, 0.4] },
    ];
    await newClient().addDocuments("i_x", docs);
    expect(captured).toEqual({ documents: docs });
  });

  it("addDocuments decodes external_ids when the server minted IDs", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, () =>
        HttpResponse.json(
          {
            added: 2,
            index_id: "i_x",
            chunk_ids: ["chunk-0", "chunk-1"],
            external_ids: ["minted-1", "client-2"],
          },
          { status: 201 },
        ),
      ),
    );
    const r = await newClient().addDocuments("i_x", [{ text: "a" }, { id: "client-2", text: "b" }]);
    expect(r.external_ids).toEqual(["minted-1", "client-2"]);
  });

  it("bulkDeleteDocuments sends DELETE with body", async () => {
    let body: unknown = null;
    server.use(
      http.delete(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({
          index_id: "i_x",
          documents_deleted: 2,
          chunks_deleted: 5,
          deleted_per_doc: { "1": 3, "2": 2 },
        });
      }),
    );
    await newClient().bulkDeleteDocuments("i_x", [1, 2]);
    expect(body).toEqual({ document_ids: [1, 2] });
  });

  it("bulkDeleteByExternalIds posts to /documents/by-external-id", async () => {
    let url = "";
    let body: unknown = null;
    server.use(
      http.delete(
        `${BASE}/v1/tenants/t_default/indexes/i_x/documents/by-external-id`,
        async ({ request }) => {
          url = new URL(request.url).pathname;
          body = await request.json();
          return HttpResponse.json({
            index_id: "i_x",
            documents_deleted: 1,
            chunks_deleted: 1,
            deleted_per_id: { "ext-1": 1 },
          });
        },
      ),
    );
    await newClient().bulkDeleteByExternalIds("i_x", ["ext-1"]);
    expect(url).toBe("/v1/tenants/t_default/indexes/i_x/documents/by-external-id");
    expect(body).toEqual({ external_ids: ["ext-1"] });
  });

  it("listDocuments yields async pages", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, ({ request }) => {
        const url = new URL(request.url);
        const cursor = url.searchParams.get("cursor");
        if (!cursor) {
          return HttpResponse.json({
            documents: [{ id: "a" }, { id: "b" }],
            next_cursor: "c2",
          });
        }
        if (cursor === "c2") {
          return HttpResponse.json({
            documents: [{ id: "c" }],
            next_cursor: "",
          });
        }
        return HttpResponse.json({ documents: [], next_cursor: "" });
      }),
    );

    const collected: string[] = [];
    for await (const page of newClient().listDocuments({ indexId: "i_x" })) {
      for (const d of page.items) collected.push(d.id ?? "");
    }
    expect(collected).toEqual(["a", "b", "c"]);
  });
});

describe("Cluster + jobs", () => {
  it("getClusterHealth GETs /v1/cluster/health", async () => {
    server.use(
      http.get(`${BASE}/v1/cluster/health`, () =>
        HttpResponse.json({
          status: "ok",
          cluster_size: 0,
          alive_nodes: 0,
          raft_has_leader: false,
        }),
      ),
    );
    const r = await newClient().getClusterHealth();
    expect(r.status).toBe("ok");
  });

  it("listJobs scope:'all' hits /v1/jobs", async () => {
    let path = "";
    server.use(
      http.get(`${BASE}/v1/jobs`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ jobs: [], total: 0 });
      }),
    );
    await newClient().listJobs({ scope: "all" });
    expect(path).toBe("/v1/jobs");
  });

  it("listJobs default scope hits tenant-scoped path", async () => {
    let path = "";
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/jobs`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ jobs: [], total: 0 });
      }),
    );
    await newClient().listJobs();
    expect(path).toBe("/v1/tenants/t_default/jobs");
  });
});

describe("Metrics hook", () => {
  it("fires lifecycle events", async () => {
    server.use(http.get(`${BASE}/health`, () => HttpResponse.json({ status: "healthy" })));
    const spy = vi.fn();
    const client = newClient({ metricsHook: spy });
    await client.health();
    const names = spy.mock.calls.map((c) => c[0] as string);
    expect(names).toContain("request.start");
    expect(names).toContain("request.end");
  });
});

describe("Gzip threshold", () => {
  it("sends large bodies as plain JSON by default", async () => {
    const text = "x".repeat(70_000);
    let captured: unknown;
    let encoding: string | null = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, async ({ request }) => {
        encoding = request.headers.get("content-encoding");
        captured = await request.json();
        return HttpResponse.json({ added: 1, index_id: "i_x", chunk_ids: ["chunk-0"] });
      }),
    );
    await newClient().addDocuments("i_x", [{ text }]);
    expect(encoding).toBeNull();
    expect(captured).toEqual({ documents: [{ text }] });
  });

  it("compresses bodies above the threshold", async () => {
    let encoding: string | null = null;
    let length = 0;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, async ({ request }) => {
        encoding = request.headers.get("content-encoding");
        const buf = await request.arrayBuffer();
        length = buf.byteLength;
        return HttpResponse.json(
          { added: 1, index_id: "i_x", chunk_ids: ["chunk-0"] },
          { status: 201 },
        );
      }),
    );
    const big = "x".repeat(70_000);
    await newClient({ gzipThreshold: 1_024 }).addDocuments("i_x", [{ text: big }]);
    expect(encoding).toBe("gzip");
    expect(length).toBeLessThan(70_000); // gzip should compress repeated x's significantly
  });

  it("skips gzip when below the threshold", async () => {
    let encoding: string | null = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, ({ request }) => {
        encoding = request.headers.get("content-encoding");
        return HttpResponse.json(
          { added: 1, index_id: "i_x", chunk_ids: ["chunk-0"] },
          { status: 201 },
        );
      }),
    );
    await newClient({ gzipThreshold: 1024 * 1024 }).addDocuments("i_x", [{ text: "small" }]);
    expect(encoding).toBeNull();
  });
});

describe("204 No Content", () => {
  it("returns undefined for deleteIndex", async () => {
    server.use(
      http.delete(
        `${BASE}/v1/tenants/t_default/indexes/i_x`,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const r = await newClient().deleteIndex("i_x");
    expect(r).toBeUndefined();
  });
});

describe("ready()", () => {
  it("GETs /ready and returns the parsed body", async () => {
    server.use(http.get(`${BASE}/ready`, () => HttpResponse.json({ status: "ready" })));
    const r = await newClient().ready();
    expect(r).toEqual({ status: "ready" });
  });
});

describe("Chunk operations", () => {
  it("getChunk GETs /chunks/{id} and returns the chunk shape", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/indexes/i_x/chunks/42`, () =>
        HttpResponse.json({
          chunk_id: 42,
          text: "hello",
          document_id: 7,
          chunk_index: 0,
          start: 0,
          end: 5,
        }),
      ),
    );
    const r = await newClient().getChunk("i_x", 42);
    expect(r.chunk_id).toBe(42);
    expect(r.text).toBe("hello");
    expect(r.document_id).toBe(7);
  });

  it("getChunk accepts the chunk UUID that ingest returns", async () => {
    const uuid = "0190f5fe-7c1a-7c3e-9a55-3f1d2b4c5d6e";
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/indexes/i_x/chunks/${uuid}`, () =>
        HttpResponse.json({ chunk_id: 42, text: "hello" }),
      ),
    );
    const r = await newClient().getChunk("i_x", uuid);
    expect(r.chunk_id).toBe(42);
  });

  it("getChunk reads external_id", async () => {
    const uuid = "0190f5fe-7c1a-7c3e-9a55-3f1d2b4c5d6e";
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/indexes/i_x/chunks/${uuid}`, () =>
        HttpResponse.json({ chunk_id: 3, text: "hello", external_id: "doc-1" }),
      ),
    );
    const r = await newClient().getChunk("i_x", uuid);
    expect(r.external_id).toBe("doc-1");
  });

  it("deleteChunk DELETEs /chunks/{uuid} without a body", async () => {
    const uuid = "0190f5fe-7c1a-7c3e-9a55-3f1d2b4c5d6e";
    let body = "unset";
    let headers = new Headers();
    server.use(
      http.delete(
        `${BASE}/v1/tenants/t_default/indexes/i_x/chunks/${uuid}`,
        async ({ request }) => {
          body = await request.text();
          headers = request.headers;
          return HttpResponse.json({ deleted: 1, index_id: "i_x" });
        },
      ),
    );
    const r = await newClient().deleteChunk("i_x", uuid);
    // A body makes the server read the request as a delete by integer ID.
    expect(body).toBe("");
    // The server reads ContentLength: chunked encoding gives -1, not 0.
    expect(headers.get("transfer-encoding")).toBeNull();
    expect(headers.get("content-length") ?? "0").toBe("0");
    expect(r.deleted).toBe(1);
  });

  it("deleteChunk maps chunk_uuid_unknown to NotFoundError", async () => {
    server.use(
      http.delete(`${BASE}/v1/tenants/t_default/indexes/i_x/chunks/u1`, () =>
        HttpResponse.json(
          { error: { code: "chunk_uuid_unknown", message: "no chunk has this UUID" } },
          { status: 404 },
        ),
      ),
    );
    const err = await newClient()
      .deleteChunk("i_x", "u1")
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(NotFoundError);
    expect((err as NotFoundError).code).toBe("chunk_uuid_unknown");
  });

  it("deleteChunk retries a 503 with Retry-After", async () => {
    let calls = 0;
    server.use(
      http.delete(`${BASE}/v1/tenants/t_default/indexes/i_x/chunks/u1`, () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            { error: { code: "service_unavailable", message: "busy" } },
            { status: 503, headers: { "Retry-After": "0" } },
          );
        }
        return HttpResponse.json({ deleted: 1, index_id: "i_x" });
      }),
    );
    const r = await newClient({ maxRetries: 1 }).deleteChunk("i_x", "u1");
    expect(r.deleted).toBe(1);
    expect(calls).toBe(2);
  });

  it("deleteChunk refuses an ID that changes the path", async () => {
    for (const id of ["", ".", ".."]) {
      await expect(newClient().deleteChunk("i_x", id)).rejects.toThrow();
    }
  });

  it("deprecated deleteChunks throws ConflictError and sends no request", async () => {
    // onUnhandledRequest is "error": any request fails the test.
    const err = await newClient()
      .deleteChunks("i_x", [9, 10])
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ConflictError);
    expect((err as ConflictError).message).toContain("deleteChunk with a UUID");
    expect((err as ConflictError).message).toContain("bulkDeleteByExternalIds");
  });
});

describe("Import", () => {
  it.each([
    [
      ["a", "doc_7f3c"],
      ["a", "doc_7f3c"],
    ],
    [null, []],
  ])("importDocuments reads external_ids %j", async (sent, want) => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/import`, () =>
        HttpResponse.json(
          {
            index_id: "i_x",
            imported: 2,
            document_ids: [0, 1],
            external_ids: sent,
            status: "processing",
          },
          { status: 201 },
        ),
      ),
    );
    const r = await newClient().importDocuments("i_x", [{ text: "a", id: "a" }, { text: "b" }]);
    expect(r.external_ids).toEqual(want);
  });
});

describe("Pending queue", () => {
  it("getPendingStatus GETs /pending", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/indexes/i_x/pending`, () =>
        HttpResponse.json({ index_id: "i_x", pending_count: 3 }),
      ),
    );
    const r = await newClient().getPendingStatus("i_x");
    expect(r.pending_count).toBe(3);
  });

  it("processPending POSTs /process", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/process`, () =>
        HttpResponse.json({
          index_id: "i_x",
          processed: 2,
          chunks_created: 4,
          chunk_ids: ["c-10", "c-11", "c-12", "c-13"],
        }),
      ),
    );
    const r = await newClient().processPending("i_x");
    expect(r.processed).toBe(2);
    expect(r.chunks_created).toBe(4);
    expect(r.chunk_ids).toEqual(["c-10", "c-11", "c-12", "c-13"]);
  });

  it("clearPending DELETEs /pending", async () => {
    server.use(
      http.delete(`${BASE}/v1/tenants/t_default/indexes/i_x/pending`, () =>
        HttpResponse.json({
          index_id: "i_x",
          status: "cleared",
          message: "Pending documents cleared",
        }),
      ),
    );
    const r = await newClient().clearPending("i_x");
    expect(r.status).toBe("cleared");
  });
});

describe("Org index listings", () => {
  it("listSharedIndexes GETs /v1/orgs/{org}/shared/indexes", async () => {
    let path = "";
    server.use(
      http.get(`${BASE}/v1/orgs/org_a/shared/indexes`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ indexes: [], total: 0, org_id: "org_a" });
      }),
    );
    const r = await newClient().listSharedIndexes("org_a");
    expect(path).toBe("/v1/orgs/org_a/shared/indexes");
    expect(r.org_id).toBe("org_a");
  });

  it("listUserIndexes GETs /v1/orgs/{org}/users/{user}/indexes", async () => {
    let path = "";
    server.use(
      http.get(`${BASE}/v1/orgs/org_a/users/u_1/indexes`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({
          indexes: [],
          total: 0,
          org_id: "org_a",
          user_id: "u_1",
        });
      }),
    );
    const r = await newClient().listUserIndexes("org_a", "u_1");
    expect(path).toBe("/v1/orgs/org_a/users/u_1/indexes");
    expect(r.user_id).toBe("u_1");
  });
});

describe("LLM settings (org-scoped)", () => {
  it("getLLMSettings GETs /v1/orgs/{org}/llm-settings", async () => {
    let path = "";
    server.use(
      http.get(`${BASE}/v1/orgs/org_a/llm-settings`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ provider: "openai", model: "gpt-4o-mini" });
      }),
    );
    const r = await newClient().getLLMSettings("org_a");
    expect(path).toBe("/v1/orgs/org_a/llm-settings");
    expect(r.provider).toBe("openai");
  });

  it("updateLLMSettings PATCHes the new path with partial body", async () => {
    let method = "";
    let body: unknown = null;
    server.use(
      http.patch(`${BASE}/v1/orgs/org_a/llm-settings`, async ({ request }) => {
        method = request.method;
        body = await request.json();
        return HttpResponse.json({ provider: "openai", model: "gpt-4o-mini", temperature: 0.2 });
      }),
    );
    const r = await newClient().updateLLMSettings("org_a", { temperature: 0.2 });
    expect(method).toBe("PATCH");
    expect(body).toEqual({ temperature: 0.2 });
    expect(r.temperature).toBe(0.2);
  });

  it("deleteLLMSettings DELETEs the new path", async () => {
    let path = "";
    server.use(
      http.delete(`${BASE}/v1/orgs/org_a/llm-settings`, ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ provider: "openai", model: "default-model" });
      }),
    );
    const r = await newClient().deleteLLMSettings("org_a");
    expect(path).toBe("/v1/orgs/org_a/llm-settings");
    expect(r.model).toBe("default-model");
  });
});

describe("cleanupOrphans", () => {
  it("default call sends no query params and decodes the response", async () => {
    let url: URL | null = null;
    server.use(
      http.post(`${BASE}/v1/admin/cleanup-orphans`, ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json({
          removed: ["/data/tenants/t/indexes/i.compact"],
          freed_bytes: 4096,
          min_age: "1h0m0s",
          dry_run: false,
        });
      }),
    );

    const resp = await newClient().cleanupOrphans();
    expect(url).not.toBeNull();
    expect(url!.searchParams.get("min_age")).toBeNull();
    expect(url!.searchParams.get("dry_run")).toBeNull();
    expect(resp.freed_bytes).toBe(4096);
    expect(resp.removed).toEqual(["/data/tenants/t/indexes/i.compact"]);
    expect(resp.min_age).toBe("1h0m0s");
    expect(resp.dry_run).toBe(false);
  });

  it("forwards minAge and dryRun as query params", async () => {
    let url: URL | null = null;
    server.use(
      http.post(`${BASE}/v1/admin/cleanup-orphans`, ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json({
          removed: ["/data/tenants/t/indexes/i.pre-reembed.20260101T000000Z"],
          freed_bytes: 0,
          min_age: "24h0m0s",
          dry_run: true,
        });
      }),
    );

    const resp = await newClient().cleanupOrphans("24h", true);
    expect(url).not.toBeNull();
    expect(url!.searchParams.get("min_age")).toBe("24h");
    expect(url!.searchParams.get("dry_run")).toBe("true");
    expect(resp.dry_run).toBe(true);
    expect(resp.min_age).toBe("24h0m0s");
    expect(resp.removed).toHaveLength(1);
  });
});

describe("API keys", () => {
  it("createAPIKey sends { name, user_id } and parses the one-time plaintext", async () => {
    let captured: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/api-keys`, async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(
          {
            id: "key_1",
            name: "ci-runner",
            user_id: "u_1",
            plaintext: "ak_live_secret_value",
            created_at: "2026-06-17T00:00:00Z",
          },
          { status: 201 },
        );
      }),
    );
    const key = await newClient().createAPIKey({ name: "ci-runner", user_id: "u_1" });
    expect(captured).toEqual({ name: "ci-runner", user_id: "u_1" });
    expect(key.id).toBe("key_1");
    expect(key.name).toBe("ci-runner");
    expect(key.user_id).toBe("u_1");
    // The one-time secret is decoded from the "plaintext" json field.
    expect(key.plaintext).toBe("ak_live_secret_value");
    expect(key.created_at).toBe("2026-06-17T00:00:00Z");
  });

  it("listAPIKeys parses the api_keys wrapper and item fields", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants/t_default/api-keys`, () =>
        HttpResponse.json({
          api_keys: [
            {
              id: "key_1",
              user_id: "u_1",
              name: "ci-runner",
              created_at: "2026-06-17T00:00:00Z",
              last_used_at: "2026-06-17T01:00:00Z",
            },
          ],
        }),
      ),
    );
    const resp = await newClient().listAPIKeys();
    expect(resp.api_keys).toHaveLength(1);
    const item = resp.api_keys[0]!;
    expect(item.id).toBe("key_1");
    expect(item.user_id).toBe("u_1");
    expect(item.name).toBe("ci-runner");
    expect(item.created_at).toBe("2026-06-17T00:00:00Z");
    expect(item.last_used_at).toBe("2026-06-17T01:00:00Z");
    // List items never carry the secret.
    expect((item as unknown as Record<string, unknown>)["plaintext"]).toBeUndefined();
  });

  it("revokeAPIKey issues DELETE on the key path", async () => {
    let method = "";
    let path = "";
    server.use(
      http.delete(`${BASE}/v1/tenants/t_default/api-keys/key_1`, ({ request }) => {
        method = request.method;
        path = new URL(request.url).pathname;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await newClient().revokeAPIKey("key_1");
    expect(method).toBe("DELETE");
    expect(path).toBe("/v1/tenants/t_default/api-keys/key_1");
  });

  it("deleteUser issues DELETE on the user path and resolves to undefined on 204", async () => {
    let method = "";
    let path = "";
    server.use(
      http.delete(`${BASE}/v1/tenants/t_a/users/u%2F1`, ({ request }) => {
        method = request.method;
        path = new URL(request.url).pathname;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await expect(newClient().deleteUser("t_a", "u/1")).resolves.toBeUndefined();
    expect(method).toBe("DELETE");
    expect(path).toBe("/v1/tenants/t_a/users/u%2F1");
  });
});

describe("Tenant quota", () => {
  it("getTenantQuota GETs the quota path and decodes usage", async () => {
    server.use(
      http.get(`${BASE}/v1/tenants/t_a/quota`, () =>
        HttpResponse.json({ max_storage_gb: 5, used_storage_gb: 1.25 }),
      ),
    );
    const q = await newClient().getTenantQuota("t_a");
    expect(q).toEqual({ max_storage_gb: 5, used_storage_gb: 1.25 });
  });

  it("updateTenantQuota PUTs the body and invalidates cached reads", async () => {
    let stored = 5;
    let gets = 0;
    let body: unknown = null;
    server.use(
      http.get(`${BASE}/v1/tenants/t_a/quota`, () => {
        gets++;
        return HttpResponse.json({ max_storage_gb: stored, used_storage_gb: 0 });
      }),
      http.put(`${BASE}/v1/tenants/t_a/quota`, async ({ request }) => {
        body = await request.json();
        stored = (body as { max_storage_gb: number }).max_storage_gb;
        return HttpResponse.json({ max_storage_gb: stored, used_storage_gb: 0 });
      }),
    );
    const client = newClient({ cache: true });
    expect((await client.getTenantQuota("t_a")).max_storage_gb).toBe(5);
    await client.getTenantQuota("t_a");
    expect(gets).toBe(1);
    const updated = await client.updateTenantQuota("t_a", { max_storage_gb: 0 });
    expect(body).toEqual({ max_storage_gb: 0 });
    expect(updated.max_storage_gb).toBe(0);
    expect((await client.getTenantQuota("t_a")).max_storage_gb).toBe(0);
    expect(gets).toBe(2);
  });

  it("updateTenantQuota maps 403 to AuthorizationError", async () => {
    server.use(
      http.put(`${BASE}/v1/tenants/t_a/quota`, () =>
        HttpResponse.json({ error: { code: "forbidden", message: "admin only" } }, { status: 403 }),
      ),
    );
    await expect(
      newClient().updateTenantQuota("t_a", { max_storage_gb: 1 }),
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("surfaces insufficient_storage (507) as ServerError with the code", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, () =>
        HttpResponse.json(
          { error: { code: "insufficient_storage", message: "quota exceeded" } },
          { status: 507 },
        ),
      ),
    );
    const err = await newClient()
      .addDocuments("i_x", [{ text: "x" }])
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ServerError);
    expect((err as ServerError).code).toBe("insufficient_storage");
  });
});

describe("Admin: API-key status and backups", () => {
  it("getAPIKeyStatus GETs the admin path and decodes posture + rows", async () => {
    server.use(
      http.get(`${BASE}/v1/admin/api-key-status`, () =>
        HttpResponse.json({
          tenants: [{ tenant_id: "t_a", tenant_name: "Acme", active_keys: 3, locked: true }],
          strict_auth: true,
          admin_token_configured: true,
          metrics_public: false,
          tenant_key_enforcement: true,
        }),
      ),
    );
    const r = await newClient().getAPIKeyStatus();
    expect(r.tenants?.[0]).toEqual({
      tenant_id: "t_a",
      tenant_name: "Acme",
      active_keys: 3,
      locked: true,
    });
    expect(r.strict_auth).toBe(true);
    expect(r.tenant_key_enforcement).toBe(true);
  });

  it("listAllBackups sends only the supplied filters as query params", async () => {
    let url: URL | null = null;
    server.use(
      http.get(`${BASE}/v1/admin/backups`, ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json({
          backups: [
            {
              id: "b1",
              tenant_id: "t_a",
              tenant_name: "Acme",
              index_id: "i_1",
              index_name: "docs",
              created_at: "2026-06-17T00:00:00Z",
              total_size: 1024,
              num_chunks: 2,
            },
          ],
          next_cursor: "cur2",
          total: 5,
        });
      }),
    );
    const client = newClient();
    const r = await client.listAllBackups({
      tenantId: "t_a",
      indexId: "i_1",
      limit: 1,
      cursor: "cur1",
    });
    expect(url!.pathname).toBe("/v1/admin/backups");
    expect(Object.fromEntries(url!.searchParams)).toEqual({
      tenant_id: "t_a",
      index_id: "i_1",
      limit: "1",
      cursor: "cur1",
    });
    expect(r.next_cursor).toBe("cur2");
    expect(r.total).toBe(5);
    expect(r.backups[0]!.num_chunks).toBe(2);

    await client.listAllBackups({}, { bypassCache: true });
    expect(url!.search).toBe("");
  });

  it("listAllBackups maps 403 to AuthorizationError", async () => {
    server.use(
      http.get(`${BASE}/v1/admin/backups`, () =>
        HttpResponse.json({ error: { code: "forbidden", message: "admin only" } }, { status: 403 }),
      ),
    );
    await expect(newClient().listAllBackups()).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("getBackupStatus decodes the schedule status", async () => {
    server.use(
      http.get(`${BASE}/v1/admin/backups/status`, () =>
        HttpResponse.json({
          enabled: true,
          schedule: "0 2 * * *",
          interval_seconds: 86400,
          keep: 7,
          runs_ok: 4,
          runs_failed: 1,
          last_run_ok: true,
          next_run: "2026-06-18T02:00:00Z",
        }),
      ),
    );
    const s = await newClient().getBackupStatus();
    expect(s.enabled).toBe(true);
    expect(s.keep).toBe(7);
    expect(s.runs_failed).toBe(1);
    expect(s.next_run).toBe("2026-06-18T02:00:00Z");
  });

  it("restoreBackup sends a bare dest index id as { dest_index }", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/backups/:id/restore`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ status: "restored", index_id: "i_new" });
      }),
    );
    await newClient().restoreBackup("t/i/1", "i_new");
    expect(body).toEqual({ dest_index: "i_new" });
  });

  it("restoreBackup forwards the optional restored-index name", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/backups/:id/restore`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ status: "restored", index_id: "i_new" });
      }),
    );
    await newClient().restoreBackup("t/i/1", { dest_index: "i_new", name: "Docs copy" });
    expect(body).toEqual({ dest_index: "i_new", name: "Docs copy" });
  });

  it("restoreBackup sends apply_later_deletes and returns its outcome", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/backups/:id/restore`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({
          status: "restored",
          index_id: "i_new",
          later_deletes: "applied",
          warning: "w",
          deleted_ids: 3,
        });
      }),
    );
    const resp = await newClient().restoreBackup("t/i/1", {
      dest_index: "i_new",
      apply_later_deletes: true,
    });
    expect(body).toEqual({ dest_index: "i_new", apply_later_deletes: true });
    expect([resp.later_deletes, resp.warning, resp.deleted_ids]).toEqual(["applied", "w", 3]);
  });
});

describe("New request and response fields", () => {
  it("search forwards group_by and max_per_doc", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/search`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().search({ indexId: "i_x", query: "q", group_by: "document", max_per_doc: 2 });
    expect(body).toEqual({ query: "q", group_by: "document", max_per_doc: 2 });
  });

  it("createAPIKey forwards role only when set", async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/api-keys`, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ id: "k", plaintext: "s" }, { status: 201 });
      }),
    );
    const client = newClient();
    await client.createAPIKey({ name: "n", user_id: "u", role: "admin" });
    await client.createAPIKey({ name: "n", user_id: "u" });
    expect(bodies).toEqual([
      { name: "n", user_id: "u", role: "admin" },
      { name: "n", user_id: "u" },
    ]);
  });

  it("createIndex passes chunk_size and chunk_overlap through", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { id: "i", name: "docs", chunk_size: 512, chunk_overlap: 64 },
          { status: 201 },
        );
      }),
    );
    const idx = await newClient().createIndex({ name: "docs", chunk_size: 512, chunk_overlap: 64 });
    expect(body).toEqual({ name: "docs", chunk_size: 512, chunk_overlap: 64 });
    expect(idx.chunk_size).toBe(512);
    expect(idx.chunk_overlap).toBe(64);
  });

  it("addDocuments decodes response warnings", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants/t_default/indexes/i_x/documents`, () =>
        HttpResponse.json({ added: 1, warnings: ["chunk_size ignored"] }, { status: 201 }),
      ),
    );
    const r = await newClient().addDocuments("i_x", [{ text: "x" }]);
    expect(r.warnings).toEqual(["chunk_size ignored"]);
  });
});

describe("Tenant response shapes", () => {
  it("createTenant, getTenant and listTenants decode their distinct shapes", async () => {
    server.use(
      http.post(`${BASE}/v1/tenants`, () =>
        HttpResponse.json(
          { id: "t_1", name: "acme", created_at: "2026-01-01T00:00:00Z" },
          { status: 201 },
        ),
      ),
      http.get(`${BASE}/v1/tenants/t_1`, () =>
        HttpResponse.json({
          id: "t_1",
          name: "acme",
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-02T00:00:00Z",
        }),
      ),
      http.get(`${BASE}/v1/tenants`, () =>
        HttpResponse.json({
          tenants: [
            {
              id: "t_1",
              name: "acme",
              updated_at: "2026-01-02T00:00:00Z",
              index_count: 3,
              metadata: { env: "prod" },
            },
          ],
          total: 1,
        }),
      ),
    );
    const client = newClient();
    const created = await client.createTenant({ name: "acme" });
    expect(created).toEqual({ id: "t_1", name: "acme", created_at: "2026-01-01T00:00:00Z" });
    // @ts-expect-error updated_at is not part of the create response
    void created.updated_at;
    const got = await client.getTenant("t_1");
    expect(got.updated_at).toBe("2026-01-02T00:00:00Z");
    // @ts-expect-error index_count is list-only
    void got.index_count;
    const list = await client.listTenants();
    expect(list.tenants?.[0]?.index_count).toBe(3);
    expect(list.tenants?.[0]?.metadata).toEqual({ env: "prod" });
  });
});

describe("multiSearch", () => {
  it("forwards k and the deprecated max_results", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/orgs/o_1/users/u_1/search`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().multiSearch({
      orgId: "o_1",
      userId: "u_1",
      query: "hello",
      k: 5,
      max_results: 7,
    });
    expect(body).toEqual({ query: "hello", k: 5, max_results: 7 });
  });

  it("omits max_results when unset", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${BASE}/v1/orgs/o_1/users/u_1/search`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ results: [], total: 0 });
      }),
    );
    await newClient().multiSearch({ orgId: "o_1", userId: "u_1", query: "hello" });
    expect(body).toEqual({ query: "hello" });
  });
});
