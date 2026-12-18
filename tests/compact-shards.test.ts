import { describe, expect, it } from "vitest";

import { Client } from "../src/client.js";
import type { CompactIndexResponse } from "../src/types.js";

async function compact(body: Record<string, unknown>): Promise<CompactIndexResponse> {
  const fetchImpl = (() =>
    Promise.resolve(
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    )) as typeof fetch;
  const c = new Client({
    baseUrl: "http://graphann.test",
    tenantId: "t1",
    maxRetries: 0,
    fetch: fetchImpl,
  });
  return c.compactIndex("i1");
}

describe("compactIndex shards", () => {
  it("returns the shard keys of a sharded index", async () => {
    const got = await compact({ index_id: "i1", status: "compacting", shards: ["i1#1", "i1#2"] });
    expect(got.shards).toEqual(["i1#1", "i1#2"]);
  });

  it("leaves shards undefined for a single-shard index", async () => {
    const got = await compact({ index_id: "i1", status: "compacting" });
    expect(got.shards).toBeUndefined();
  });
});
