import { describe, expect, it } from "vitest";

import { Client } from "../src/client.js";
import { ConflictError, NotFoundError, ServerError } from "../src/errors.js";

function clientFor(status: number, code: string, headers: Record<string, string> = {}): Client {
  const fetchImpl = (() =>
    Promise.resolve(
      new Response(JSON.stringify({ error: { code, message: "refused" } }), {
        status,
        headers: { "content-type": "application/json", ...headers },
      }),
    )) as typeof fetch;
  return new Client({
    baseUrl: "http://graphann.test",
    tenantId: "t1",
    maxRetries: 0,
    fetch: fetchImpl,
  });
}

describe("API key operations on a cluster", () => {
  it("createAPIKey maps 409 to ConflictError", async () => {
    const c = clientFor(409, "conflict");
    await expect(c.createAPIKey({ user_id: "u_1", name: "ci" })).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it("createAPIKey keeps Retry-After on 503", async () => {
    const c = clientFor(503, "service_unavailable", { "retry-after": "3" });
    const err = await c.createAPIKey({ user_id: "u_1", name: "ci" }).catch((e) => e);
    expect(err).toBeInstanceOf(ServerError);
    expect((err as ServerError).status).toBe(503);
    expect((err as ServerError).retryAfter).toBe(3_000);
  });

  it("revokeAPIKey keeps Retry-After on 503", async () => {
    const c = clientFor(503, "service_unavailable", { "retry-after": "3" });
    const err = await c.revokeAPIKey("k1").catch((e) => e);
    expect(err).toBeInstanceOf(ServerError);
    expect((err as ServerError).retryAfter).toBe(3_000);
  });

  it("a 500 carries no retryAfter", async () => {
    const c = clientFor(500, "internal_error", { "retry-after": "3" });
    const err = await c.revokeAPIKey("k1").catch((e) => e);
    expect((err as ServerError).retryAfter).toBeNull();
  });

  it("deleteUser maps 404 to NotFoundError", async () => {
    const c = clientFor(404, "not_found");
    await expect(c.deleteUser("t1", "u_1")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("deleteUser keeps Retry-After on 503", async () => {
    const c = clientFor(503, "service_unavailable", { "retry-after": "3" });
    const err = await c.deleteUser("t1", "u_1").catch((e) => e);
    expect(err).toBeInstanceOf(ServerError);
    expect((err as ServerError).retryAfter).toBe(3_000);
  });
});
