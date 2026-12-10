import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { User } from "./models/User.js";
import { seedDefaultUsers } from "./services/authService.js";
import { env } from "./config/env.js";

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

describe("Dual-Role Authentication & RBAC (Customer vs Admin)", () => {
  before(async () => {
    const connected = await connectDatabase();
    assert.equal(connected, true, "MongoDB must be running for auth tests");
    await User.syncIndexes();
    await seedDefaultUsers();
  });

  after(async () => {
    await User.deleteOne({ email: "qa-new-customer@dailybrew.in" });
    await disconnectDatabase();
  });

  it("allows customer registration, blocks duplicate email, and issues a customer JWT", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      await User.deleteOne({ email: "qa-new-customer@dailybrew.in" });

      const regRes = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "QA Coffee Lover",
          email: "qa-new-customer@dailybrew.in",
          password: "TestPassword@123",
          phone: "9876500022",
        }),
      });
      const regBody = await regRes.json();
      assert.equal(regRes.status, 201);
      assert.equal(regBody.success, true);
      assert.equal(regBody.data.user.role, "customer");
      assert.ok(regBody.data.token);

      // Duplicate registration must fail with 409
      const dupRes = await fetch(`http://127.0.0.1:${port}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "QA Duplicate",
          email: "qa-new-customer@dailybrew.in",
          password: "TestPassword@123",
        }),
      });
      assert.equal(dupRes.status, 409);
    } finally {
      server.close();
    }
  });

  it("enforces separate Customer vs Admin login tabs and RBAC on internal support endpoints", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      // 1. Unauthenticated request to admin endpoint -> 401
      const unauthRes = await fetch(`http://127.0.0.1:${port}/api/tickets`);
      assert.equal(unauthRes.status, 401);

      // 2. Customer tries signing in via Admin tab -> 403 ROLE_MISMATCH
      const wrongTabRes = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "asha@dailybrew.in",
          password: "Coffee@2026",
          expectedRole: "admin",
        }),
      });
      const wrongTabBody = await wrongTabRes.json();
      assert.equal(wrongTabRes.status, 403);
      assert.equal(wrongTabBody.error.code, "ROLE_MISMATCH");

      // 3. Customer signs in via Customer tab -> 200 OK
      const custRes = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "asha@dailybrew.in",
          password: "Coffee@2026",
          expectedRole: "customer",
        }),
      });
      const custBody = await custRes.json();
      assert.equal(custRes.status, 200);
      assert.equal(custBody.data.user.role, "customer");
      const custToken = custBody.data.token;

      // 4. Customer can view ONLY their own orders via /api/auth/my-orders
      const myOrdersRes = await fetch(
        `http://127.0.0.1:${port}/api/auth/my-orders`,
        { headers: { Authorization: `Bearer ${custToken}` } }
      );
      const myOrdersBody = await myOrdersRes.json();
      assert.equal(myOrdersRes.status, 200);
      assert.equal(myOrdersBody.data.orders.length, 2);
      assert.equal(myOrdersBody.data.orders[0].orderId, "DB10233");
      assert.equal(myOrdersBody.data.orders[1].orderId, "DB10231");

      // 5. Customer token calling Admin endpoint -> 403 FORBIDDEN
      const forbiddenRes = await fetch(`http://127.0.0.1:${port}/api/tickets`, {
        headers: { Authorization: `Bearer ${custToken}` },
      });
      assert.equal(forbiddenRes.status, 403);

      // 6. Admin signs in via Admin tab -> 200 OK & can access /api/tickets & /api/dashboard/overview
      const adminRes = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: env.ADMIN_SEED_EMAIL,
          password: env.ADMIN_SEED_PASSWORD,
          expectedRole: "admin",
        }),
      });
      const adminBody = await adminRes.json();
      assert.equal(adminRes.status, 200);
      assert.equal(adminBody.data.user.role, "admin");
      const adminToken = adminBody.data.token;

      const dashRes = await fetch(
        `http://127.0.0.1:${port}/api/dashboard/overview`,
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      assert.equal(dashRes.status, 200);
    } finally {
      server.close();
    }
  });
});
