/** The server encodes an unset list as `null`. Every call reads it as empty. */

import { describe, expect, it } from "vitest";

import { Client } from "../src/client.js";

function clientReturning(payload: unknown): Client {
  return new Client({
    baseUrl: "http://graphann.test",
    tenantId: "t1",
    maxRetries: 0,
    fetch: () =>
      Promise.resolve(
        new Response(JSON.stringify(payload), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
  });
}

const batch = [{ query: "q" }];

type Case = [name: string, payload: unknown, want: unknown, call: (c: Client) => Promise<unknown>];

// Each call returns the payload with every null list replaced.
const CASES: Case[] = [
  ["listTenants", { tenants: null }, { tenants: [] }, (c) => c.listTenants()],
  ["listIndexes", { indexes: null }, { indexes: [] }, (c) => c.listIndexes()],
  ["compactIndex", { shards: null }, { shards: [] }, (c) => c.compactIndex("i")],
  [
    "addDocuments",
    { chunk_ids: null, external_ids: null, warnings: null },
    { chunk_ids: [], external_ids: [], warnings: [] },
    (c) => c.addDocuments("i", []),
  ],
  [
    "importDocuments",
    { document_ids: null },
    { document_ids: [] },
    (c) => c.importDocuments("i", []),
  ],
  ["processPending", { chunk_ids: null }, { chunk_ids: [] }, (c) => c.processPending("i")],
  ["getDocument", { chunks: null }, { chunks: [] }, (c) => c.getDocument("i", 1)],
  ["listDocuments", { documents: null }, [], (c) => c.listDocuments({ indexId: "i" }).all()],
  [
    "cleanupOrphans",
    { removed: null, reembed_spills: null, stale_files: { removed: null } },
    { removed: [], reembed_spills: [], stale_files: { removed: [] } },
    (c) => c.cleanupOrphans(),
  ],
  [
    "search",
    { results: null, degraded_shards: null },
    { results: [], degraded_shards: [] },
    (c) => c.search({ indexId: "i", query: "q" }),
  ],
  ["batchSearch", { responses: null }, { responses: [] }, (c) => c.batchSearch("i", batch)],
  [
    "batchSearch results",
    { responses: [{ results: null }] },
    { responses: [{ results: [] }] },
    (c) => c.batchSearch("i", batch),
  ],
  ["listSharedIndexes", { indexes: null }, { indexes: [] }, (c) => c.listSharedIndexes("o")],
  ["listUserIndexes", { indexes: null }, { indexes: [] }, (c) => c.listUserIndexes("o", "u")],
  ["listJobs", { jobs: null }, { jobs: [] }, (c) => c.listJobs()],
  [
    "listClusterJobs",
    { jobs: null, nodes_down: null },
    { jobs: [], nodes_down: [] },
    (c) => c.listClusterJobs(),
  ],
  ["getClusterNodes", { nodes: null }, { nodes: [] }, (c) => c.getClusterNodes()],
  ["getClusterShards", { shards: null }, { shards: [] }, (c) => c.getClusterShards()],
  [
    "getClusterShards replicas",
    { shards: [{ replicas: null }] },
    { shards: [{ replicas: [] }] },
    (c) => c.getClusterShards(),
  ],
  ["listAPIKeys", { api_keys: null }, { api_keys: [] }, (c) => c.listAPIKeys()],
  [
    "compactAllIndexes",
    { queued: null, skipped: null },
    { queued: [], skipped: [] },
    (c) => c.compactAllIndexes(),
  ],
  ["getLicenseAudit", null, [], (c) => c.getLicenseAudit()],
  ["getEmbedSpaceAdmin", { indexes: null }, { indexes: [] }, (c) => c.getEmbedSpaceAdmin()],
  ["getAPIKeyStatus", { tenants: null }, { tenants: [] }, (c) => c.getAPIKeyStatus()],
  [
    "createBackup",
    { manifest: { chunks: null } },
    { manifest: { chunks: [] } },
    (c) => c.createBackup("i"),
  ],
  ["listBackups", { backups: null }, { backups: [] }, (c) => c.listBackups()],
  ["listAllBackups", { backups: null }, { backups: [] }, (c) => c.listAllBackups()],
];

describe("null lists", () => {
  it.each(CASES)("%s", async (_name, payload, want, call) => {
    expect(await call(clientReturning(payload))).toEqual(want);
  });

  it("leaves an absent list absent", async () => {
    expect(await clientReturning({ added: 1 }).addDocuments("i", [])).toEqual({ added: 1 });
  });
});
