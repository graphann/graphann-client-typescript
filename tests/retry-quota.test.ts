import { describe, expect, it, vi } from "vitest";
import { Client } from "../src/client.js";
import { RateLimitError } from "../src/errors.js";

describe("429 retry by error code", () => {
  it.each([
    ["quota_exceeded", 1],
    ["rate_limited", 3],
  ])("sends %s %i time(s)", async (code, requests) => {
    const fetch = vi.fn(() =>
      Promise.resolve(Response.json({ error: { code, message: "refused" } }, { status: 429 })),
    );
    const client = new Client({
      baseUrl: "http://retry.invalid",
      apiKey: "k",
      tenantId: "t",
      fetch,
      maxRetries: 2,
      initialBackoff: 1,
      maxBackoff: 1,
    });

    await expect(client.listTenants()).rejects.toBeInstanceOf(RateLimitError);
    expect(fetch).toHaveBeenCalledTimes(requests);
  });
});
