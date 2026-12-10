import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { Customer } from "./models/Customer.js";
import { Order } from "./models/Order.js";
import { SupportTicket } from "./models/SupportTicket.js";
import { signAuthToken } from "./services/authService.js";
import {
  parseOrdersCsvText,
  parseTicketsCsvText,
} from "./services/csvImportService.js";
import {
  generateSuggestedReply,
  hasMultipleOpenTickets,
  isOrderDelayed,
  normalizePhone,
} from "./utils/supportRules.js";

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function getAdminHeaders() {
  const token = signAuthToken({
    id: "test-admin-id",
    email: "support@dailybrew.in",
    name: "Test Admin",
    role: "admin",
  });
  return { Authorization: `Bearer ${token}` };
}

describe("Part C — CSV Parsing & Invalid/Duplicate Handling", () => {
  it("parses valid starter rows, handles empty courier/AWB, and skips duplicate or invalid order rows", () => {
    const csv = [
      "order_id,customer_phone,customer_name,created_at,status,courier,awb,pincode,items,total",
      'DB10231,9876500011,Asha R,2026-11-20T10:12:00,shipped,Delhivery,DL883201,560034,"Cold Brew 6-pack x1",540',
      'DB10233,9876500011,Asha R,2026-11-25T09:05:00,packed,,,560034,"Instant Coffee x3",747',
      'DB10231,9876500011,Asha R,2026-11-20T10:12:00,shipped,Delhivery,DL883201,560034,"Duplicate",540',
      'DB99999,123,Bad Phone,not-a-date,invalid_status,,,560034,"", -10',
    ].join("\n");

    const { validOrders, skippedRows } = parseOrdersCsvText(csv);
    assert.equal(validOrders.length, 2);
    assert.equal(validOrders[0].isSynthetic, false);
    assert.equal(validOrders[1].courier, null);
    assert.equal(validOrders[1].awb, undefined);
    assert.equal(skippedRows.length, 2);
  });

  it("parses quoted ticket messages with commas cleanly and skips invalid rows", () => {
    const csv = [
      "ticket_id,customer_phone,created_at,channel,message,status",
      'T502,9876500033,2026-11-26T12:30:00,email,"I never got my coffee, refund please",open',
      'T502,9876500033,2026-11-26T12:30:00,email,"Duplicate ID",open',
      'T999,9876500033,2026-11-26T12:30:00,carrier_pigeon,"Bad channel",open',
    ].join("\n");

    const { validTickets, skippedRows } = parseTicketsCsvText(csv);
    assert.equal(validTickets.length, 1);
    assert.equal(validTickets[0].message, "I never got my coffee, refund please");
    assert.equal(skippedRows.length, 2);
  });
});

describe("Part C — Delay (>7 days) & Repeat Ticket (>1) Rules", () => {
  const now = new Date("2026-12-10T12:00:00Z");

  it("respects exact >7 day boundary for shipped orders using current date math", () => {
    const under7d = {
      status: "shipped",
      createdAt: new Date("2026-12-03T12:00:01Z"), // 6d 23h 59m 59s ago
    };
    const exact7d = {
      status: "shipped",
      createdAt: new Date("2026-12-03T12:00:00Z"), // exactly 7.0 days ago
    };
    const over7d = {
      status: "shipped",
      createdAt: new Date("2026-12-03T11:59:59Z"), // 7 days + 1 second ago
    };

    assert.equal(isOrderDelayed(under7d, now), false);
    assert.equal(isOrderDelayed(exact7d, now), false);
    assert.equal(isOrderDelayed(over7d, now), true);
  });

  it("never flags delivered, packed, or returned orders as delayed shipments", () => {
    const oldDate = new Date("2026-11-01T10:00:00Z");
    assert.equal(isOrderDelayed({ status: "delivered", createdAt: oldDate }, now), false);
    assert.equal(isOrderDelayed({ status: "packed", createdAt: oldDate }, now), false);
    assert.equal(isOrderDelayed({ status: "returned", createdAt: oldDate }, now), false);
  });

  it("flags customers strictly when open ticket count > 1", () => {
    assert.equal(hasMultipleOpenTickets(0), false);
    assert.equal(hasMultipleOpenTickets(1), false);
    assert.equal(hasMultipleOpenTickets(2), true);
    assert.equal(normalizePhone("+91 98765-00011"), "9876500011");
  });
});

describe("Part C — Suggested Reply Generator (All 4 Statuses + Missing Data)", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  const customer = { name: "Asha R", phone: "9876500011" };
  const ticket = { ticketId: "T501", customerPhone: "9876500011" };

  it("generates clean reply for packed order with missing courier/AWB", () => {
    const reply = generateSuggestedReply({
      order: {
        orderId: "DB10233",
        items: "Instant Coffee x3",
        status: "packed",
        courier: null,
        awb: null,
        createdAt: new Date("2026-12-09T09:05:00Z"),
      },
      customer,
      ticket,
      now,
    });
    assert.match(reply, /DB10233/);
    assert.match(reply, /packed/i);
    assert.doesNotMatch(reply, /\bnull\b|\bundefined\b/i);
  });

  it("generates normal in-transit reply for recent shipped order (<7d) and delay escalation for >7d", () => {
    const recentReply = generateSuggestedReply({
      order: {
        orderId: "DB20100",
        items: "Cold Brew 6-pack x1",
        status: "shipped",
        courier: "Delhivery",
        awb: "DL900100",
        createdAt: new Date("2026-12-07T10:00:00Z"),
      },
      customer,
      ticket,
      now,
    });
    assert.match(recentReply, /Delhivery/);
    assert.match(recentReply, /DL900100/);
    assert.match(recentReply, /in transit/i);

    const delayedReply = generateSuggestedReply({
      order: {
        orderId: "DB10231",
        items: "Cold Brew 6-pack x1",
        status: "shipped",
        courier: null,
        awb: null,
        createdAt: new Date("2026-11-20T10:12:00Z"),
      },
      customer,
      ticket,
      now,
    });
    assert.match(delayedReply, /sorry for the delay/i);
    assert.match(delayedReply, /escalated/i);
    assert.doesNotMatch(delayedReply, /\bnull\b|\bundefined\b/i);
  });

  it("generates tailored replies for delivered, returned, and missing order cases", () => {
    const deliveredReply = generateSuggestedReply({
      order: {
        orderId: "DB10232",
        items: "Beans 250g x2",
        status: "delivered",
        courier: "BlueDart",
        awb: "BD772110",
        createdAt: new Date("2026-11-21T14:40:00Z"),
      },
      customer: { name: "Rohit K" },
      ticket,
      now,
    });
    assert.match(deliveredReply, /marked delivered/i);
    assert.match(deliveredReply, /BlueDart/);

    const returnedReply = generateSuggestedReply({
      order: {
        orderId: "DB10234",
        items: "Cold Brew 6-pack x1",
        status: "returned",
        courier: "Delhivery",
        awb: "DL883355",
        createdAt: new Date("2026-11-18T18:22:00Z"),
      },
      customer: { name: "Meera S" },
      ticket,
      now,
    });
    assert.match(returnedReply, /returned to our warehouse/i);
    assert.match(returnedReply, /refund/i);

    const missingOrderReply = generateSuggestedReply({
      order: null,
      customer: null,
      ticket: { ticketId: "T619", customerPhone: "9876999999" },
      now,
    });
    assert.match(missingOrderReply, /could not find an order/i);
    assert.match(missingOrderReply, /9876999999/);
  });
});

describe("Part C — MongoDB Indexes, Order Search & Ticket APIs (Integration)", () => {
  before(async () => {
    const connected = await connectDatabase();
    assert.equal(connected, true, "Local MongoDB must be running for Part C integration tests");
  });

  after(async () => {
    await disconnectDatabase();
  });

  it("verifies required MongoDB indexes exist and duplicate orderId is rejected", async () => {
    const [customerIdx, orderIdx, ticketIdx] = await Promise.all([
      Customer.collection.indexes(),
      Order.collection.indexes(),
      SupportTicket.collection.indexes(),
    ]);

    const orderIndexNames = orderIdx.map((i) => i.name);
    assert.ok(orderIndexNames.includes("orderId_1"));
    assert.ok(orderIndexNames.includes("customerPhone_1_createdAt_-1"));
    assert.ok(orderIndexNames.includes("customer_1_createdAt_-1"));
    assert.ok(orderIndexNames.includes("awb_1"));
    assert.ok(orderIndexNames.includes("status_1_createdAt_1"));

    const customerIndexNames = customerIdx.map((i) => i.name);
    assert.ok(customerIndexNames.includes("phone_1"));

    const ticketIndexNames = ticketIdx.map((i) => i.name);
    assert.ok(ticketIndexNames.includes("ticketId_1"));
    assert.ok(ticketIndexNames.includes("status_1_createdAt_-1"));
    assert.ok(ticketIndexNames.includes("customerPhone_1_status_1"));
    assert.ok(ticketIndexNames.includes("customer_1_status_1"));

    // Duplicate orderId must fail with MongoDB E11000 unique constraint error
    const asha = await Customer.findOne({ phone: "9876500011" }).lean();
    await assert.rejects(
      () =>
        Order.create({
          orderId: "DB10231",
          customer: asha._id,
          customerPhone: "9876500011",
          customerName: "Asha R",
          createdAt: new Date(),
          status: "packed",
          items: "Duplicate test",
          total: 540,
        }),
      (err) => err.code === 11000
    );
  });

  it("searches by phone, order ID, and AWB — returning matching customer and ALL orders newest first", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    const headers = getAdminHeaders();
    try {
      // 1. Search by phone (including formatted +91)
      const phoneRes = await fetch(
        `http://127.0.0.1:${port}/api/orders/search?phone=${encodeURIComponent("+91 98765-00011")}`,
        { headers }
      );
      const phoneBody = await phoneRes.json();
      assert.equal(phoneRes.status, 200);
      assert.equal(phoneBody.data.found, true);
      assert.equal(phoneBody.data.matchedBy, "phone");
      assert.equal(phoneBody.data.customer.name, "Asha R");
      assert.equal(phoneBody.data.orders.length, 2);
      // Newest first: DB10233 (2026-11-25) before DB10231 (2026-11-20)
      assert.equal(phoneBody.data.orders[0].orderId, "DB10233");
      assert.equal(phoneBody.data.orders[1].orderId, "DB10231");
      assert.equal(phoneBody.data.orders[1].isDelayed, true);

      // 2. Search by Order ID -> still resolves customer and returns ALL orders newest first
      const idRes = await fetch(
        `http://127.0.0.1:${port}/api/orders/search?orderId=db10231`,
        { headers }
      );
      const idBody = await idRes.json();
      assert.equal(idRes.status, 200);
      assert.equal(idBody.data.found, true);
      assert.equal(idBody.data.matchedBy, "orderId");
      assert.equal(idBody.data.matchedOrderId, "DB10231");
      assert.equal(idBody.data.orders.length, 2);
      assert.equal(idBody.data.orders[0].orderId, "DB10233");
      assert.equal(idBody.data.orders[1].isMatchedOrder, true);

      // 3. Search by AWB -> resolves customer and returns ALL orders newest first
      const awbRes = await fetch(
        `http://127.0.0.1:${port}/api/orders/search?awb=DL883201`,
        { headers }
      );
      const awbBody = await awbRes.json();
      assert.equal(awbRes.status, 200);
      assert.equal(awbBody.data.found, true);
      assert.equal(awbBody.data.matchedBy, "awb");
      assert.equal(awbBody.data.orders.length, 2);
      assert.equal(awbBody.data.orders[0].orderId, "DB10233");
      assert.equal(awbBody.data.orders[1].courier, "Delhivery");
      assert.equal(awbBody.data.orders[1].awb, "DL883201");

      // 4. Invalid empty search -> 400 VALIDATION_ERROR
      const badRes = await fetch(`http://127.0.0.1:${port}/api/orders/search`, { headers });
      assert.equal(badRes.status, 400);

      // 5. No-results search -> 200 with found: false
      const emptyRes = await fetch(
        `http://127.0.0.1:${port}/api/orders/search?q=DB999999`,
        { headers }
      );
      const emptyBody = await emptyRes.json();
      assert.equal(emptyRes.status, 200);
      assert.equal(emptyBody.data.found, false);
      assert.deepEqual(emptyBody.data.orders, []);
    } finally {
      server.close();
    }
  });

  it("enriches open tickets with latest order, editable suggested reply, and >1 open ticket & >7d delayed flags", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    const headers = getAdminHeaders();
    try {
      const listRes = await fetch(
        `http://127.0.0.1:${port}/api/tickets?status=open&limit=50`,
        { headers }
      );
      const listBody = await listRes.json();
      assert.equal(listRes.status, 200);
      assert.ok(listBody.data.length > 0);
      assert.ok(listBody.meta.flaggedRepeatCustomers > 0);
      assert.ok(listBody.meta.flaggedDelayedOrders > 0);

      // Starter ticket T501 (Asha R): has 2 open tickets (T501 + T601), latest order DB10233 (packed), older order DB10231 (delayed shipped)
      const t501Res = await fetch(`http://127.0.0.1:${port}/api/tickets/T501`, { headers });
      const t501Body = await t501Res.json();
      assert.equal(t501Res.status, 200);
      assert.equal(t501Body.data.customer.name, "Asha R");
      assert.equal(t501Body.data.latestOrder.orderId, "DB10233");
      assert.equal(t501Body.data.latestOrder.status, "packed");
      assert.equal(t501Body.data.flags.hasMultipleOpenTickets, true);
      assert.equal(t501Body.data.flags.hasDelayedOrder, true);
      assert.match(t501Body.data.suggestedReply, /DB10233/);
      assert.match(t501Body.data.suggestedReply, /packed/i);

      // Starter ticket T502 (Meera S): latest order DB10234 (returned)
      const t502Res = await fetch(`http://127.0.0.1:${port}/api/tickets/T502`, { headers });
      const t502Body = await t502Res.json();
      assert.equal(t502Res.status, 200);
      assert.equal(t502Body.data.latestOrder.orderId, "DB10234");
      assert.equal(t502Body.data.latestOrder.status, "returned");
      assert.match(t502Body.data.suggestedReply, /returned/i);

      // Missing-order synthetic ticket (phone 9876999999)
      const missingOrderTicket = listBody.data.find(
        (t) => t.customerPhone === "9876999999"
      );
      assert.ok(missingOrderTicket, "Expected synthetic no-order ticket to exist");
      assert.equal(missingOrderTicket.flags.missingOrder, true);
      assert.equal(missingOrderTicket.latestOrder, null);
      assert.match(missingOrderTicket.suggestedReply, /could not find an order/i);

      // Delayed shipments endpoint returns only shipped orders older than 7 days
      const delayedRes = await fetch(
        `http://127.0.0.1:${port}/api/orders/flagged/delayed?limit=50`,
        { headers }
      );
      const delayedBody = await delayedRes.json();
      assert.equal(delayedRes.status, 200);
      assert.ok(delayedBody.data.length > 0);
      for (const order of delayedBody.data) {
        assert.equal(order.status, "shipped");
        assert.equal(order.isDelayed, true);
      }

      // Test saving an edited agent reply on an isolated temporary ticket (cleaned up right after)
      await SupportTicket.create({
        ticketId: "T_TEST_TMP",
        customerPhone: "9876500022",
        createdAt: new Date(),
        channel: "whatsapp",
        message: "Test editable reply",
        status: "open",
        isSynthetic: true,
        dataSource: "live",
      });
      try {
        const replyRes = await fetch(
          `http://127.0.0.1:${port}/api/tickets/T_TEST_TMP/reply`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...headers },
            body: JSON.stringify({
              replyText: "Custom edited support reply sent to Rohit K.",
              sentBy: "QA Agent",
              resolve: true,
            }),
          }
        );
        const replyBody = await replyRes.json();
        assert.equal(replyRes.status, 200);
        assert.equal(replyBody.data.status, "resolved");
        assert.equal(replyBody.data.replies.length, 1);
        assert.equal(
          replyBody.data.replies[0].body,
          "Custom edited support reply sent to Rohit K."
        );
      } finally {
        await SupportTicket.deleteOne({ ticketId: "T_TEST_TMP" });
      }
    } finally {
      server.close();
    }
  });
});
