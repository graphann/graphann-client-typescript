/** Document listing over several shards: cursors, repeats, refusals. */

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { Client } from "../src/client.js";
import { NetworkError, RateLimitError, ServerError } from "../src/errors.js";

const BASE = "http://graphann.test";
const ROUTE = `${BASE}/v1/tenants/t_default/indexes/i_x/documents`;

const OK = { partial: false, shards_total: 2, shards_ok: 2 };
const LOST = { partial: true, shards_total: 2, shards_ok: 1, degraded_shards: ["shard-1"] };
const STALLED = {
  partial: true,
  shards_total: 2,
  shards_ok: 0,
  degraded_shards: ["shard-0", "shard-1"],
};

// A listing that loses shard-1 on its second page. The later pages are empty,
// repeat an ID and are short.
const PAGES: Record<string, object> = {
  "": { documents: [{ id: "a" }, { id: "b" }], next_cursor: "c1", ...OK },
  c1: { documents: [{ id: "c" }, { id: "d" }], next_cursor: "c2", ...LOST },
  c2: { documents: [], next_cursor: "c3", ...OK },
  c3: { documents: [{ id: "bb" }, { id: "c" }], next_cursor: "c4", ...OK },
  c4: { documents: [{ id: "e" }], ...OK },
};
const UNIQUE_IDS = ["a", "b", "c", "d", "bb", "e"];

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function refusal(status: 429 | 503, retryAfter = "1"): Response {
  const error =
    status === 503
      ? { code: "service_unavailable", message: "refused", details: STALLED }
      : { code: "rate_limited", message: "refused" };
  return HttpResponse.json({ error }, { status, headers: { "retry-after": retryAfter } });
}

/** Serves PAGES and returns the cursors. `refused` maps a request number to its answer. */
function serveListing(refused: Record<number, () => Response> = {}): string[] {
  const cursors: string[] = [];
  server.use(
    http.get(ROUTE, ({ request }) => {
      const cursor = new URL(request.url).searchParams.get("cursor") ?? "";
      cursors.push(cursor);
      return refused[cursors.length]?.() ?? HttpResponse.json(PAGES[cursor]);
    }),
  );
  return cursors;
}

function newClient(maxRetries = 0): Client {
  return new Client({ baseUrl: BASE, tenantId: "t_default", maxRetries, initialBackoff: 1 });
}

describe("listDocuments over several shards", () => {
  it("follows the cursor past an empty page and drops repeated IDs", async () => {
    const cursors = serveListing();
    const docs = await newClient().listDocuments({ indexId: "i_x" }).all();
    expect(docs.map((d) => d.id)).toEqual(UNIQUE_IDS);
    expect(cursors).toEqual(["", "c1", "c2", "c3", "c4"]);
  });

  it("starts again without the IDs of the last iteration", async () => {
    serveListing();
    const listing = newClient().listDocuments({ indexId: "i_x" });
    await listing.all();
    expect((await listing.all()).map((d) => d.id)).toEqual(UNIQUE_IDS);
  });

  it("reports the shards of each page", async () => {
    serveListing();
    const shards = [];
    for await (const page of newClient().listDocuments({ indexId: "i_x" })) {
      shards.push(page.shards);
    }
    expect(shards).toEqual([OK, LOST, OK, OK, OK]);
  });

  it("has no shard status for an index with one shard", async () => {
    server.use(http.get(ROUTE, () => HttpResponse.json({ documents: [{ id: "a" }] })));
    for await (const page of newClient().listDocuments({ indexId: "i_x" })) {
      expect(page).toEqual({ items: [{ id: "a" }], nextCursor: null });
    }
  });

  it.each([429, 503] as const)("repeats the cursor after Retry-After on %i", async (status) => {
    const cursors = serveListing({ 2: () => refusal(status) });
    const start = Date.now();
    const docs = await newClient(1).listDocuments({ indexId: "i_x" }).all();
    expect(Date.now() - start).toBeGreaterThanOrEqual(990);
    expect(docs.map((d) => d.id)).toEqual(UNIQUE_IDS);
    expect(cursors).toEqual(["", "c1", "c1", "c2", "c3", "c4"]);
  });

  it("continues with the same cursor when the caller calls next() after an error", async () => {
    const cursors = serveListing({ 1: () => refusal(429), 4: () => refusal(503) });
    const pages = newClient().listDocuments({ indexId: "i_x" })[Symbol.asyncIterator]();
    const ids: (string | undefined)[] = [];
    const errors: unknown[] = [];
    for (;;) {
      try {
        const page = await pages.next();
        if (page.done) break;
        ids.push(...page.value.items.map((d) => d.id));
      } catch (err) {
        errors.push(err);
      }
    }
    expect(errors[0]).toBeInstanceOf(RateLimitError);
    expect(errors[1]).toBeInstanceOf(ServerError);
    expect(errors[1]).toMatchObject({ status: 503, retryAfter: 1000, details: STALLED });
    expect(ids).toEqual(UNIQUE_IDS);
    expect(cursors).toEqual(["", "", "c1", "c2", "c2", "c3", "c4"]);
  });

  it("stops the Retry-After wait on abort", async () => {
    const cursors = serveListing({ 1: () => refusal(503, "30") });
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(), 100);
    const listing = newClient(3).listDocuments({ indexId: "i_x" }, { signal: ctrl.signal });
    await expect(listing.all()).rejects.toBeInstanceOf(NetworkError);
    expect(cursors).toEqual([""]);
  });
});
