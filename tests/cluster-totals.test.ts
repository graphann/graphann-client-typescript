import { describe, expect, it } from "vitest";

import { Client } from "../src/client.js";

function clientFor(body: unknown, seen: { url?: URL } = {}): Client {
  const fetchImpl = ((input: RequestInfo | URL) => {
    seen.url = new URL(input instanceof Request ? input.url : String(input));
    return Promise.resolve(
      new Response(JSON.stringify(body), {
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

const INDEX = {
  id: "idx1",
  tenant_id: "t1",
  name: "docs",
  status: "ready",
  num_docs: 120,
  num_chunks: 900,
  dimension: 384,
};

describe("getIndex cluster totals", () => {
  it("returns the totals over every shard", async () => {
    const cluster = {
      documents: 240,
      chunks: 1800,
      bytes: 73400320,
      shards_total: 2,
      shards_ok: 1,
      partial: true,
    };
    const got = await clientFor({ ...INDEX, cluster }).getIndex("idx1");
    expect(got.cluster).toEqual(cluster);
  });

  it("leaves cluster undefined on an older server", async () => {
    const got = await clientFor(INDEX).getIndex("idx1");
    expect(got.cluster).toBeUndefined();
  });
});

describe("listClusterJobs", () => {
  it("sends the cluster scope and decodes the node fields", async () => {
    const seen: { url?: URL } = {};
    const body = {
      jobs: [
        { job_id: "j2", kind: "compaction", status: "running", node: "node-b" },
        { job_id: "j1", kind: "backup", status: "completed", node: "node-a" },
      ],
      nodes_down: ["node-c"],
      total: 2,
      nodes_total: 3,
      nodes_ok: 2,
      partial: true,
    };
    const got = await clientFor(body, seen).listClusterJobs({ status: "running", limit: 25 });
    expect(seen.url?.pathname).toBe("/v1/jobs");
    expect(seen.url?.searchParams.get("scope")).toBe("cluster");
    expect(seen.url?.searchParams.get("status")).toBe("running");
    expect(seen.url?.searchParams.get("limit")).toBe("25");
    expect(seen.url?.searchParams.has("cursor")).toBe(false);
    expect(got.jobs.map((j) => j.node)).toEqual(["node-b", "node-a"]);
    expect(got.nodes_down).toEqual(["node-c"]);
    expect([got.total, got.nodes_total, got.nodes_ok, got.partial]).toEqual([2, 3, 2, true]);
  });
});
