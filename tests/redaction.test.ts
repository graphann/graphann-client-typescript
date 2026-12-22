/** `console.log` never shows a secret; the property and the JSON keep it. */

import { inspect } from "node:util";

import { expect, it } from "vitest";

import { Client } from "../src/client.js";

const SECRET = "ak_secret_0123456789";

function client(): Client {
  return new Client({
    baseUrl: "http://graphann.test",
    tenantId: "t1",
    apiKey: SECRET,
    nodeAdminToken: SECRET,
    fetch: () =>
      Promise.resolve(
        new Response(JSON.stringify({ id: "key_1", plaintext: SECRET }), {
          status: 201,
          headers: { "content-type": "application/json" },
        }),
      ),
  });
}

it("hides the plaintext of a new API key", async () => {
  const key = await client().createAPIKey({ name: "n", user_id: "u_1", role: "admin" });
  expect(inspect(key)).not.toContain(SECRET);
  expect(inspect({ nested: key })).toContain("key_1");
  expect(key.plaintext).toBe(SECRET);
  expect(JSON.parse(JSON.stringify(key))).toEqual({ id: "key_1", plaintext: SECRET });
});

it("hides the credentials of a client", () => {
  expect(inspect(client(), { depth: 5 })).not.toContain(SECRET);
});
