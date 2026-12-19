import { describe, expect, it } from "vitest";

import { Client } from "../src/client.js";
import { ValidationError } from "../src/errors.js";
import type {
  CleanupOrphansResponse,
  ExternalChunkerRequest,
  ExternalChunkerResponse,
  IndexInfo,
  SearchRequest,
  SearchResponse,
} from "../src/types.js";

interface Captured {
  url: string;
  method: string;
  body: Record<string, unknown>;
}

function clientReturning(payload: unknown, captured: Captured[]): Client {
  const fetchImpl = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    captured.push({
      url,
      method: init?.method ?? "GET",
      body:
        typeof init?.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : {},
    });
    return Promise.resolve(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
  }) as typeof fetch;
  return new Client({
    baseUrl: "http://graphann.test",
    tenantId: "t1",
    maxRetries: 0,
    fetch: fetchImpl,
  });
}

const CONTEXT = {
  token_count_source: "local_tokenizer",
  budget: 2000,
  tokens_used: 7,
  candidates: 10,
  dropped_duplicates: 1,
  dropped_over_budget: 2,
} as const;

describe("search request fields", () => {
  it("omits context_budget, min_score, min_score_on and recency when unset", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ results: [], total: 0 }, cap);
    await c.search({ indexId: "i1", query: "q" });
    const keys = Object.keys(cap[0]!.body);
    for (const k of ["context_budget", "min_score", "min_score_on", "recency"]) {
      expect(keys).not.toContain(k);
    }
  });

  it("sends the four new fields, including a min_score of 0", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ results: [], total: 0 }, cap);
    await c.search({
      indexId: "i1",
      query: "q",
      context_budget: { tokens: 2000 },
      min_score: 0,
      min_score_on: "rerank_score",
      recency: { field: "at", half_life: "24h", weight: 0.5 },
    });
    expect(cap[0]!.body).toMatchObject({
      context_budget: { tokens: 2000 },
      min_score: 0,
      min_score_on: "rerank_score",
      recency: { field: "at", half_life: "24h", weight: 0.5 },
    });
  });

  it("passes the new fields through a batch query", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ responses: [] }, cap);
    await c.batchSearch("i1", [{ query: "q", min_score: 0.4, min_score_on: "score" }]);
    expect(cap[0]!.body).toEqual({
      queries: [{ query: "q", min_score: 0.4, min_score_on: "score" }],
    });
  });
});

describe("metadata_filter operators", () => {
  it("sends operator objects unchanged", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ results: [], total: 0 }, cap);
    const metadata_filter = {
      at: { $gte: "2026-11-03T00:00:00Z" },
      severity: { $in: [3, 4] },
      team: "core",
    };
    await c.search({ indexId: "i1", query: "q", filter: { metadata_filter } });
    expect((cap[0]!.body.filter as Record<string, unknown>).metadata_filter).toEqual(
      metadata_filter,
    );
  });
});

describe("search response fields", () => {
  it("decodes answerable, citations, tokens and context", async () => {
    const cap: Captured[] = [];
    const payload = {
      results: [
        {
          id: "d1",
          text: "Alpha beta. Gamma delta.",
          score: 0.61,
          tokens: 7,
          cite: [{ text: "Gamma delta.", start: 12, end: 24 }],
        },
      ],
      total: 1,
      answerable: true,
      min_score_applied: true,
      recency_applied: true,
      context: CONTEXT,
    };
    const c = clientReturning(payload, cap);
    const res: SearchResponse = await c.search({ indexId: "i1", query: "q" });
    expect(res.answerable).toBe(true);
    expect(res.min_score_applied).toBe(true);
    expect(res.recency_applied).toBe(true);
    expect(res.context?.tokens_used).toBe(7);
    expect(res.context?.token_count_source).toBe("local_tokenizer");
    const hit = res.results?.[0];
    expect(hit?.tokens).toBe(7);
    expect(hit?.cite?.[0]).toEqual({ text: "Gamma delta.", start: 12, end: 24 });
  });

  it("decodes the batch result fields", async () => {
    const cap: Captured[] = [];
    const c = clientReturning(
      {
        responses: [
          {
            results: [],
            total: 0,
            answerable: false,
            min_score_applied: true,
            context: CONTEXT,
          },
        ],
      },
      cap,
    );
    const res = await c.batchSearch("i1", [{ query: "q", min_score: 0.9, min_score_on: "score" }]);
    const first = res.responses?.[0];
    expect(first?.answerable).toBe(false);
    expect(first?.min_score_applied).toBe(true);
    expect(first?.context?.dropped_over_budget).toBe(2);
  });
});

describe("index reranker and chunker settings", () => {
  it("createIndex sends the fields it is given and nothing else", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ id: "i1" }, cap);
    await c.createIndex({ name: "n" });
    expect(cap[0]!.body).toEqual({ name: "n" });
    await c.createIndex({
      name: "n",
      reranker_url: "https://rr.internal/v1/rerank",
      reranker_model: "bge",
      reranker_api_key_env: "RR_KEY",
      chunker_url: "https://ch.internal/split",
      chunker_api_key_env: "CH_KEY",
      chunker_timeout_ms: 5000,
      chunker_max_chunks: 500,
    });
    expect(cap[1]!.body).toMatchObject({
      reranker_url: "https://rr.internal/v1/rerank",
      reranker_model: "bge",
      reranker_api_key_env: "RR_KEY",
      chunker_url: "https://ch.internal/split",
      chunker_api_key_env: "CH_KEY",
      chunker_timeout_ms: 5000,
      chunker_max_chunks: 500,
    });
  });

  it("updateIndex sends an empty string and a zero to clear a group", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ id: "i1" }, cap);
    await c.updateIndex("i1", { chunker_url: "", reranker_url: "", chunker_timeout_ms: 0 });
    expect(cap[0]!.method).toBe("PATCH");
    expect(cap[0]!.body).toEqual({ chunker_url: "", reranker_url: "", chunker_timeout_ms: 0 });
  });

  it("getIndex decodes the fields", async () => {
    const cap: Captured[] = [];
    const payload = {
      id: "i1",
      reranker_url: "https://rr/v1/rerank",
      reranker_model: "bge",
      reranker_api_key_env: "RR_KEY",
      chunker_url: "https://ch/split",
      chunker_api_key_env: "CH_KEY",
      chunker_timeout_ms: 5000,
      chunker_max_chunks: 500,
    };
    const c = clientReturning(payload, cap);
    const ix: IndexInfo = await c.getIndex("i1");
    expect(ix.reranker_url).toBe("https://rr/v1/rerank");
    expect(ix.chunker_timeout_ms).toBe(5000);
    expect(ix.chunker_max_chunks).toBe(500);
  });
});

describe("external chunker wire types", () => {
  it("types the webhook request and response", () => {
    const req: ExternalChunkerRequest = { text: "hello", chunk_size: 0, chunk_overlap: 0 };
    const res: ExternalChunkerResponse = {
      chunks: [{ text: "a", start: 0, end: 1 }, { text: "b" }],
    };
    expect(JSON.parse(JSON.stringify(req))).toEqual({
      text: "hello",
      chunk_size: 0,
      chunk_overlap: 0,
    });
    expect(res.chunks).toHaveLength(2);
  });
});

describe("cleanupOrphans stale_files", () => {
  const sweep = {
    removed: [],
    freed_bytes: 0,
    min_age: "1h0m0s",
    dry_run: true,
    stale_files: {
      removed: ["/data/x.part"],
      freed_bytes: 42,
      failed: 1,
      protected: 2,
      error: "boom",
    },
  };

  it("sends stale_files only when set and decodes the sweep", async () => {
    const cap: Captured[] = [];
    const c = clientReturning(sweep, cap);
    const res: CleanupOrphansResponse = await c.cleanupOrphans("", true, { staleFiles: false });
    expect(new URL(cap[0]!.url).searchParams.get("stale_files")).toBe("false");
    expect(new URL(cap[0]!.url).searchParams.get("dry_run")).toBe("true");
    expect(res.stale_files).toEqual(sweep.stale_files);

    await c.cleanupOrphans();
    expect(new URL(cap[1]!.url).search).toBe("");
  });
});

describe("cleanupOrphans reembed_spills", () => {
  it("exposes the removed spill directories and tolerates their absence", async () => {
    const withSpills = clientReturning(
      {
        removed: [],
        freed_bytes: 7,
        min_age: "1h0m0s",
        dry_run: false,
        reembed_spills: ["/data/.reembed-resume/t/i"],
      },
      [],
    );
    const res: CleanupOrphansResponse = await withSpills.cleanupOrphans();
    expect(res.reembed_spills).toEqual(["/data/.reembed-resume/t/i"]);

    const without = clientReturning(
      { removed: [], freed_bytes: 0, min_age: "1h0m0s", dry_run: false },
      [],
    );
    expect((await without.cleanupOrphans()).reembed_spills).toBeUndefined();
  });
});

describe("client-side option validation", () => {
  const fixture = (): { cap: Captured[]; c: Client } => {
    const cap: Captured[] = [];
    return { cap, c: clientReturning({ results: [], total: 0, responses: [] }, cap) };
  };

  it.each([
    [{ min_score_on: "score" }, "min_score_on requires min_score"],
    [{ min_score: 0.3 }, "requires min_score_on"],
    [{ min_score: 0.3, min_score_on: "cosine" }, "requires min_score_on"],
    [{ min_score: Number.NaN, min_score_on: "score" }, "finite"],
    [{ min_score: Number.POSITIVE_INFINITY, min_score_on: "score" }, "finite"],
    [{ context_budget: { tokens: 0 } }, "between 1 and 32768"],
    [{ context_budget: { tokens: 32769 } }, "between 1 and 32768"],
    [{ context_budget: { tokens: 1.5 } }, "between 1 and 32768"],
  ])("search refuses %j before sending", async (extra, message) => {
    const { cap, c } = fixture();
    const req = { indexId: "i1", query: "q", ...extra } as unknown as SearchRequest;
    await expect(c.search(req)).rejects.toThrow(ValidationError);
    await expect(c.search(req)).rejects.toThrow(message);
    expect(cap).toHaveLength(0);
  });

  it.each([
    [{ min_score: 0, min_score_on: "rerank_score" }],
    [{ min_score: 0.3, min_score_on: "score" }],
    [{ context_budget: { tokens: 1 } }],
    [{ context_budget: { tokens: 32768 } }],
  ])("search accepts %j", async (extra) => {
    const { cap, c } = fixture();
    await c.search({ indexId: "i1", query: "q", ...extra } as unknown as SearchRequest);
    expect(cap).toHaveLength(1);
  });

  it("batchSearch names the offending query and sends nothing", async () => {
    const { cap, c } = fixture();
    await expect(
      c.batchSearch("i1", [{ query: "ok" }, { query: "q", context_budget: { tokens: 40000 } }]),
    ).rejects.toThrow("queries[1]: context_budget.tokens must be between 1 and 32768");
    expect(cap).toHaveLength(0);
    await c.batchSearch("i1", [{ query: "q", min_score: 0.4, min_score_on: "score" }]);
    expect(cap).toHaveLength(1);
  });
});

describe("results: null from servers before the GRAPH-392 fix", () => {
  it.each<[string, Partial<SearchRequest>]>([
    ["text", { query: "q" }],
    ["vector", { vector: [0.1, 0.2] }],
    ["related", { related_to: "doc-1" }],
  ])("search normalises null results to [] (%s)", async (_name, extra) => {
    const cap: Captured[] = [];
    const c = clientReturning({ results: null, total: 0 }, cap);
    const res = await c.search({ indexId: "i1", ...extra });
    expect(res.results).toEqual([]);
    expect(res.total).toBe(0);
  });

  it("multiSearch normalises null results to []", async () => {
    const cap: Captured[] = [];
    const c = clientReturning({ results: null, total: 0, query: "q", org_id: "o1" }, cap);
    const res = await c.multiSearch({ orgId: "o1", userId: "u1", query: "q" });
    expect(res.results).toEqual([]);
    expect(res.org_id).toBe("o1");
  });
});
