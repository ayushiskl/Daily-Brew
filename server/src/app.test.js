import { describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "./app.js";

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

describe("Express server health and error envelope", () => {
  it("responds with 200 OK on GET /api/health", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.service, "daily-brew-server");
      assert.equal(body.data.status, "ok");
    } finally {
      server.close();
    }
  });

  it("responds with 404 standardized error envelope on unknown route", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/does-not-exist`);
      const body = await res.json();
      assert.equal(res.status, 404);
      assert.equal(body.success, false);
      assert.equal(body.error.code, "ROUTE_NOT_FOUND");
    } finally {
      server.close();
    }
  });
});
