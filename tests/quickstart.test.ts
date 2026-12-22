/** The quickstart runs twice against one server. */

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";

const BASE = "http://quickstart.test";
const TENANT_KEY = "ak_quickstart_secret_0123456789";
const ADMIN_TOKEN = "node-admin-token";
const tenants: string[] = [];
const indexIds: unknown[] = [];
const createHeaders: Headers[] = [];
const jobHeaders: Headers[] = [];

const server = setupServer(
  http.get(`${BASE}/health`, () => HttpResponse.json({ status: "healthy" })),
  http.post(`${BASE}/v1/tenants`, async ({ request }) => {
    createHeaders.push(request.headers);
    const body = (await request.json()) as { id: string };
    if (tenants.includes(body.id)) {
      return HttpResponse.json({ error: { code: "conflict", message: "exists" } }, { status: 409 });
    }
    tenants.push(body.id);
    return HttpResponse.json({ id: body.id }, { status: 201 });
  }),
  http.get(`${BASE}/v1/tenants/t_mine`, () => HttpResponse.json({ id: "t_mine" })),
  http.post(`${BASE}/v1/tenants/:t/indexes`, async ({ request }) => {
    indexIds.push(((await request.json()) as { id?: string }).id);
    return HttpResponse.json({ id: "i_1" }, { status: 201 });
  }),
  http.post(`${BASE}/v1/tenants/:t/api-keys`, () =>
    HttpResponse.json({ id: "key_1", plaintext: TENANT_KEY }, { status: 201 }),
  ),
  http.put(`${BASE}/v1/tenants/:t/indexes/:i/resources/:r`, () =>
    HttpResponse.json({ resource_id: "r" }),
  ),
  http.post(`${BASE}/v1/tenants/:t/indexes/:i/documents`, () => HttpResponse.json({ added: 10 })),
  http.post(`${BASE}/v1/tenants/:t/indexes/:i/search`, () => HttpResponse.json({ results: [] })),
  http.patch(`${BASE}/v1/tenants/:t/indexes/:i/embedding-model`, () =>
    HttpResponse.json({ job_id: "j_1" }, { status: 202 }),
  ),
  http.get(`${BASE}/v1/jobs/j_1`, ({ request }) => {
    jobHeaders.push(request.headers);
    return HttpResponse.json({ job_id: "j_1", status: "completed" });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
afterAll(() => server.close());

/** Runs the quickstart and fails when it reports an error or prints a credential. */
async function runQuickstart(env: Record<string, string>, times = 1): Promise<void> {
  vi.stubEnv("GRAPHANN_BASE_URL", BASE);
  vi.stubEnv("GRAPHANN_API_KEY", "");
  vi.stubEnv("GRAPHANN_TENANT_ID", "");
  vi.stubEnv("GRAPHANN_ADMIN_KEY", "");
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const failure = vi.spyOn(console, "error").mockImplementation(() => {});
  const finished = () =>
    log.mock.calls.filter(([line]) => line === "Top results after swap:").length;

  for (let run = 1; run <= times; run++) {
    vi.resetModules();
    await import("../examples/quickstart.js");
    await vi.waitFor(() => expect(finished()).toBe(run));
    await new Promise((r) => setTimeout(r, 5));
  }
  expect(failure).not.toHaveBeenCalled();
  const output = JSON.stringify([...log.mock.calls, ...warn.mock.calls]);
  expect(output).not.toContain(TENANT_KEY);
  expect(output).not.toContain(ADMIN_TOKEN);
}

it("uses a new tenant and a server index ID on each run", async () => {
  await runQuickstart({}, 2);
  expect(new Set(tenants).size).toBe(2);
  expect(indexIds).toEqual([undefined, undefined]);
  expect(createHeaders.at(-1)?.has("x-graphann-admin-token")).toBe(false);
});

it("creates the tenant with the node admin token, then uses only the tenant key", async () => {
  await runQuickstart({ GRAPHANN_ADMIN_KEY: ADMIN_TOKEN });
  const admin = createHeaders.at(-1);
  expect(admin?.get("x-graphann-admin-token")).toBe(ADMIN_TOKEN);
  expect(admin?.has("x-api-key")).toBe(false);
  const scoped = jobHeaders.at(-1);
  expect(scoped?.get("x-api-key")).toBe(TENANT_KEY);
  expect(scoped?.get("x-tenant-id")).toBe(tenants.at(-1));
  expect(scoped?.has("x-graphann-admin-token")).toBe(false);
});

it("keeps the node admin token when the server refuses the key", async () => {
  server.use(
    http.post(`${BASE}/v1/tenants/:t/api-keys`, () =>
      HttpResponse.json({ error: { code: "forbidden", message: "no" } }, { status: 403 }),
    ),
  );
  await runQuickstart({ GRAPHANN_ADMIN_KEY: ADMIN_TOKEN });
  expect(jobHeaders.at(-1)?.get("x-graphann-admin-token")).toBe(ADMIN_TOKEN);
  expect(jobHeaders.at(-1)?.has("x-api-key")).toBe(false);
});

it("uses an existing tenant and its key", async () => {
  const created = tenants.length;
  await runQuickstart({
    GRAPHANN_TENANT_ID: "t_mine",
    GRAPHANN_API_KEY: "ak_mine",
    GRAPHANN_ADMIN_KEY: ADMIN_TOKEN,
  });
  expect(tenants).toHaveLength(created);
  const headers = jobHeaders.at(-1);
  expect(headers?.get("x-api-key")).toBe("ak_mine");
  expect(headers?.get("x-tenant-id")).toBe("t_mine");
  expect(headers?.has("x-graphann-admin-token")).toBe(false);
});
