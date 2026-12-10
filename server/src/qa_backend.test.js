import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { getOfferLifecycleStatus, isOfferActive } from "./utils/offerDateUtils.js";
import { signAuthToken } from "./services/authService.js";

function getAdminHeaders() {
  const token = signAuthToken({
    id: "qa-admin-id",
    email: "support@dailybrew.in",
    name: "QA Admin",
    role: "admin",
  });
  return { Authorization: `Bearer ${token}` };
}

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

describe("Backend QA — Edge cases across Parts A, B Proxy, and C", () => {
  before(async () => {
    const ok = await connectDatabase();
    assert.equal(ok, true);
  });

  after(async () => {
    await disconnectDatabase();
  });

  it("marks inverted offer date range (endDate < startDate) as invalid and inactive", () => {
    const badOffer = {
      offerId: "bad-range",
      title: "Broken Date Range",
      description: "Invalid",
      promoCode: "BAD",
      startDate: "2026-12-20T00:00:00Z",
      endDate: "2026-12-10T00:00:00Z",
      isActive: true,
    };
    assert.equal(isOfferActive(badOffer, "2026-12-15T00:00:00Z"), false);
    assert.equal(getOfferLifecycleStatus(badOffer, "2026-12-15T00:00:00Z"), "invalid");
  });

  it("rejects non-numeric phone search cleanly with 400 VALIDATION_ERROR", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/orders/search?phone=abcdefghij`, {
        headers: getAdminHeaders(),
      });
      const body = await res.json();
      assert.equal(res.status, 400);
      assert.equal(body.success, false);
      assert.equal(body.error.code, "VALIDATION_ERROR");
    } finally {
      server.close();
    }
  });

  it("serves real MongoDB KPIs on GET /api/dashboard/overview without hardcoded figures", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/dashboard/overview`, {
        headers: getAdminHeaders(),
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.kpis.totalOrders, 1000);
      assert.ok(body.data.kpis.delayedShipmentsCount > 0);
      assert.ok(body.data.kpis.openTicketsCount > 0);
      assert.ok(body.data.kpis.repeatTicketCustomersCount > 0);
      assert.equal(
        body.data.ordersByStatus.packed +
          body.data.ordersByStatus.shipped +
          body.data.ordersByStatus.delivered +
          body.data.ordersByStatus.returned,
        1000
      );
    } finally {
      server.close();
    }
  });

  it("serves persisted authentic evaluation report on GET /api/ai/evaluation and returns 503 when AI service is down", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const evalRes = await fetch(`http://127.0.0.1:${port}/api/ai/evaluation`, {
        headers: getAdminHeaders(),
      });
      const evalBody = await evalRes.json();
      assert.equal(evalRes.status, 200);
      assert.equal(evalBody.success, true);
      assert.equal(evalBody.data.perQuestion.length, 15);
      assert.equal(evalBody.data.comparison.kb_entry_count, 18);

      // POST /api/ai/chat returns either 200 (when FastAPI is running) or clean 503 (when FastAPI is down)
      const chatRes = await fetch(`http://127.0.0.1:${port}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "Where is my order DB10231?" }),
      });
      const chatBody = await chatRes.json();
      if (chatRes.status === 200) {
        assert.equal(chatBody.success, true);
        assert.equal(chatBody.data.llm_called, false);
      } else {
        assert.equal(chatRes.status, 503);
        assert.equal(chatBody.success, false);
        assert.equal(chatBody.error.code, "AI_SERVICE_UNAVAILABLE");
      }
    } finally {
      server.close();
    }
  });
});
