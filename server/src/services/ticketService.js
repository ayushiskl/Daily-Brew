import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { SupportTicket } from "../models/SupportTicket.js";
import {
  generateSuggestedReply,
  getOrderAgeDays,
  hasMultipleOpenTickets,
  isOrderDelayed,
} from "../utils/supportRules.js";

function formatOrderSnapshot(order, now) {
  if (!order) return null;
  return {
    orderId: order.orderId,
    customerPhone: order.customerPhone,
    customerName: order.customerName,
    createdAt: order.createdAt,
    status: order.status,
    courier: order.courier || null,
    awb: order.awb || null,
    pincode: order.pincode || "",
    items: order.items,
    total: order.total,
    isDelayed: isOrderDelayed(order, now),
    daysSinceOrder: getOrderAgeDays(order, now),
  };
}

/**
 * Lists support tickets enriched with:
 * - Customer details
 * - Customer's latest order (via indexed aggregation, zero N+1)
 * - Status-based editable suggested reply
 * - Operational flags: >1 open ticket & shipped >7 days delayed order
 */
export async function listEnrichedTickets({
  status = "open",
  flaggedOnly = false,
  page = 1,
  limit = 25,
  now = new Date(),
} = {}) {
  const filter = {};
  if (status && status !== "all") {
    filter.status = status;
  }

  // 1. Fetch open ticket counts per phone across ALL open tickets (uses { customerPhone: 1, status: 1 })
  const openCountAgg = await SupportTicket.aggregate([
    { $match: { status: "open" } },
    { $group: { _id: "$customerPhone", openCount: { $sum: 1 } } },
  ]);
  const openCountByPhone = new Map(openCountAgg.map((row) => [row._id, row.openCount]));

  // 2. Fetch tickets sorted newest first
  const tickets = await SupportTicket.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  const uniquePhones = [...new Set(tickets.map((t) => t.customerPhone))];

  // 3. Batch-fetch customers & each customer's latest order + delayed order check
  const [customers, latestOrdersAgg, delayedPhonesAgg] = await Promise.all([
    Customer.find({ phone: { $in: uniquePhones } }).lean(),
    Order.aggregate([
      { $match: { customerPhone: { $in: uniquePhones } } },
      { $sort: { customerPhone: 1, createdAt: -1 } },
      {
        $group: {
          _id: "$customerPhone",
          latestOrder: { $first: "$$ROOT" },
          orderCount: { $sum: 1 },
        },
      },
    ]),
    Order.find(
      {
        customerPhone: { $in: uniquePhones },
        status: "shipped",
      },
      { customerPhone: 1, status: 1, createdAt: 1 }
    ).lean(),
  ]);

  const customerByPhone = new Map(customers.map((c) => [c.phone, c]));
  const latestOrderByPhone = new Map(
    latestOrdersAgg.map((row) => [row._id, row])
  );

  const phonesWithAnyDelayedOrder = new Set();
  for (const order of delayedPhonesAgg) {
    if (isOrderDelayed(order, now)) {
      phonesWithAnyDelayedOrder.add(order.customerPhone);
    }
  }

  // 4. Enrich every ticket with customer, latest order, editable suggested reply, and flags
  let enriched = tickets.map((ticket) => {
    const customer = customerByPhone.get(ticket.customerPhone) || null;
    const orderGroup = latestOrderByPhone.get(ticket.customerPhone) || null;
    const latestOrderRaw = orderGroup?.latestOrder || null;
    const latestOrder = formatOrderSnapshot(latestOrderRaw, now);

    const openTicketCount = openCountByPhone.get(ticket.customerPhone) || 0;
    const repeatOpenTickets = hasMultipleOpenTickets(openTicketCount);
    const hasDelayedOrder =
      Boolean(latestOrder?.isDelayed) ||
      phonesWithAnyDelayedOrder.has(ticket.customerPhone);

    const suggestedReply = generateSuggestedReply({
      order: latestOrderRaw,
      customer,
      ticket,
      now,
    });

    return {
      ticketId: ticket.ticketId,
      customerPhone: ticket.customerPhone,
      createdAt: ticket.createdAt,
      channel: ticket.channel,
      message: ticket.message,
      status: ticket.status,
      isSynthetic: Boolean(ticket.isSynthetic),
      replies: ticket.replies || [],
      customer: customer
        ? {
            id: String(customer._id),
            phone: customer.phone,
            name: customer.name,
            defaultPincode: customer.defaultPincode || null,
          }
        : null,
      latestOrder,
      customerOrderCount: orderGroup?.orderCount || 0,
      suggestedReply,
      flags: {
        hasMultipleOpenTickets: repeatOpenTickets,
        openTicketCount,
        hasDelayedOrder,
        latestOrderDelayed: Boolean(latestOrder?.isDelayed),
        missingOrder: !latestOrder,
      },
    };
  });

  if (flaggedOnly) {
    enriched = enriched.filter(
      (t) => t.flags.hasMultipleOpenTickets || t.flags.hasDelayedOrder
    );
  }

  const total = enriched.length;
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 25));
  const start = (safePage - 1) * safeLimit;
  const items = enriched.slice(start, start + safeLimit);

  return {
    items,
    meta: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      flaggedRepeatCustomers: enriched.filter((t) => t.flags.hasMultipleOpenTickets)
        .length,
      flaggedDelayedOrders: enriched.filter((t) => t.flags.hasDelayedOrder).length,
    },
  };
}

export async function getEnrichedTicketById(ticketId, now = new Date()) {
  const cleanId = String(ticketId || "").trim().toUpperCase();
  const ticket = await SupportTicket.findOne({ ticketId: cleanId }).lean();
  if (!ticket) return null;

  const [customer, customerOrders, openTicketCount] = await Promise.all([
    Customer.findOne({ phone: ticket.customerPhone }).lean(),
    Order.find({ customerPhone: ticket.customerPhone })
      .sort({ createdAt: -1 })
      .lean(),
    SupportTicket.countDocuments({
      customerPhone: ticket.customerPhone,
      status: "open",
    }),
  ]);

  const latestOrderRaw = customerOrders[0] || null;
  const formattedOrders = customerOrders.map((o) => formatOrderSnapshot(o, now));
  const latestOrder = formattedOrders[0] || null;
  const hasDelayedOrder = formattedOrders.some((o) => o.isDelayed);

  return {
    ticketId: ticket.ticketId,
    customerPhone: ticket.customerPhone,
    createdAt: ticket.createdAt,
    channel: ticket.channel,
    message: ticket.message,
    status: ticket.status,
    isSynthetic: Boolean(ticket.isSynthetic),
    replies: ticket.replies || [],
    customer: customer
      ? {
          id: String(customer._id),
          phone: customer.phone,
          name: customer.name,
          defaultPincode: customer.defaultPincode || null,
        }
      : null,
    latestOrder,
    orders: formattedOrders,
    suggestedReply: generateSuggestedReply({
      order: latestOrderRaw,
      customer,
      ticket,
      now,
    }),
    flags: {
      hasMultipleOpenTickets: hasMultipleOpenTickets(openTicketCount),
      openTicketCount,
      hasDelayedOrder,
      latestOrderDelayed: Boolean(latestOrder?.isDelayed),
      missingOrder: !latestOrder,
    },
  };
}

export async function sendTicketReply(
  ticketId,
  { replyText, sentBy = "Support Agent", resolve = false }
) {
  const cleanId = String(ticketId || "").trim().toUpperCase();
  const ticket = await SupportTicket.findOne({ ticketId: cleanId });
  if (!ticket) return null;

  const latestOrder = await Order.findOne({ customerPhone: ticket.customerPhone })
    .sort({ createdAt: -1 })
    .lean();

  ticket.replies.push({
    body: replyText.trim(),
    sentBy: sentBy.trim() || "Support Agent",
    sentAt: new Date(),
    orderStatusAtReply: latestOrder?.status || null,
  });

  if (resolve) {
    ticket.status = "resolved";
  }

  await ticket.save();
  return getEnrichedTicketById(cleanId);
}
