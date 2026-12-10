import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { SupportTicket } from "../models/SupportTicket.js";
import {
  DELAYED_SHIPMENT_DAYS,
  getOrderAgeDays,
  hasMultipleOpenTickets,
  isOrderDelayed,
  normalizePhone,
} from "../utils/supportRules.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatOrderRecord(order, now, matchedOrderId = null) {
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
    isSynthetic: Boolean(order.isSynthetic),
    dataSource: order.dataSource || "live",
    isDelayed: isOrderDelayed(order, now),
    daysSinceOrder: getOrderAgeDays(order, now),
    isMatchedOrder: matchedOrderId ? order.orderId === matchedOrderId : false,
  };
}

/**
 * Indexed Part C Order Search:
 * Supports lookup by phone number, order ID, or AWB (explicit or unified `q`).
 * Resolves the matching Customer and returns ALL of that customer's orders sorted newest first.
 */
export async function searchCustomerOrders({
  q,
  phone,
  orderId,
  awb,
  now = new Date(),
}) {
  let matchedBy = null;
  let matchedOrderId = null;
  let resolvedPhone = null;
  let customerDoc = null;

  // 1. Explicit Order ID search (unique index: { orderId: 1 })
  if (orderId) {
    const cleanId = orderId.trim().toUpperCase();
    const order = await Order.findOne({ orderId: cleanId }).lean();
    if (order) {
      matchedBy = "orderId";
      matchedOrderId = order.orderId;
      resolvedPhone = order.customerPhone;
    }
  }
  // 2. Explicit AWB search (sparse index: { awb: 1 })
  else if (awb) {
    const cleanAwb = awb.trim().toUpperCase();
    const order = await Order.findOne({ awb: cleanAwb }).lean();
    if (order) {
      matchedBy = "awb";
      matchedOrderId = order.orderId;
      resolvedPhone = order.customerPhone;
    }
  }
  // 3. Explicit Phone search (unique index on Customer.phone + compound Order index)
  else if (phone) {
    const normalized = normalizePhone(phone);
    if (normalized.length >= 10) {
      customerDoc = await Customer.findOne({ phone: normalized }).lean();
      if (customerDoc) {
        matchedBy = "phone";
        resolvedPhone = customerDoc.phone;
      } else {
        const anyOrder = await Order.findOne({ customerPhone: normalized }).lean();
        if (anyOrder) {
          matchedBy = "phone";
          resolvedPhone = anyOrder.customerPhone;
        }
      }
    }
  }
  // 4. Unified `q` search — checks indexed orderId, awb, and normalized phone
  else if (q) {
    const raw = q.trim();
    const upper = raw.toUpperCase();
    const normalizedDigits = normalizePhone(raw);

    if (/^DB\d+$/i.test(upper)) {
      const order = await Order.findOne({ orderId: upper }).lean();
      if (order) {
        matchedBy = "orderId";
        matchedOrderId = order.orderId;
        resolvedPhone = order.customerPhone;
      }
    }

    if (!resolvedPhone && /^[A-Z]{2,4}\d{4,}$/i.test(upper)) {
      const order = await Order.findOne({ awb: upper }).lean();
      if (order) {
        matchedBy = "awb";
        matchedOrderId = order.orderId;
        resolvedPhone = order.customerPhone;
      }
    }

    if (!resolvedPhone && normalizedDigits.length >= 10) {
      customerDoc = await Customer.findOne({ phone: normalizedDigits }).lean();
      if (customerDoc) {
        matchedBy = "phone";
        resolvedPhone = customerDoc.phone;
      } else {
        const order = await Order.findOne({ customerPhone: normalizedDigits }).lean();
        if (order) {
          matchedBy = "phone";
          resolvedPhone = order.customerPhone;
        }
      }
    }

    // Fallback exact lookup on orderId then awb if format was non-standard
    if (!resolvedPhone) {
      const byOrder = await Order.findOne({ orderId: upper }).lean();
      if (byOrder) {
        matchedBy = "orderId";
        matchedOrderId = byOrder.orderId;
        resolvedPhone = byOrder.customerPhone;
      } else {
        const byAwb = await Order.findOne({ awb: upper }).lean();
        if (byAwb) {
          matchedBy = "awb";
          matchedOrderId = byAwb.orderId;
          resolvedPhone = byAwb.customerPhone;
        }
      }
    }
  }

  if (!resolvedPhone) {
    return {
      found: false,
      matchedBy: null,
      matchedOrderId: null,
      customer: null,
      orders: [],
      summary: {
        totalOrders: 0,
        delayedOrdersCount: 0,
        openTicketCount: 0,
        hasMultipleOpenTickets: false,
      },
    };
  }

  // Indexed queries:
  // - Customer: { phone: 1 }
  // - Orders: { customerPhone: 1, createdAt: -1 } (returns newest first without in-memory sort!)
  // - Tickets: { customerPhone: 1, status: 1 }
  const [customerRecord, customerOrders, openTicketCount] = await Promise.all([
    customerDoc
      ? Promise.resolve(customerDoc)
      : Customer.findOne({ phone: resolvedPhone }).lean(),
    Order.find({ customerPhone: resolvedPhone }).sort({ createdAt: -1 }).lean(),
    SupportTicket.countDocuments({ customerPhone: resolvedPhone, status: "open" }),
  ]);

  const formattedOrders = customerOrders.map((order) =>
    formatOrderRecord(order, now, matchedOrderId)
  );
  const delayedOrdersCount = formattedOrders.filter((o) => o.isDelayed).length;

  const customerSummary = customerRecord
    ? {
        id: String(customerRecord._id),
        phone: customerRecord.phone,
        name: customerRecord.name,
        defaultPincode: customerRecord.defaultPincode || null,
        isSynthetic: Boolean(customerRecord.isSynthetic),
        openTicketCount,
        hasMultipleOpenTickets: hasMultipleOpenTickets(openTicketCount),
      }
    : {
        id: null,
        phone: resolvedPhone,
        name: formattedOrders[0]?.customerName || "Unknown Customer",
        defaultPincode: formattedOrders[0]?.pincode || null,
        isSynthetic: false,
        openTicketCount,
        hasMultipleOpenTickets: hasMultipleOpenTickets(openTicketCount),
      };

  return {
    found: true,
    matchedBy,
    matchedOrderId,
    customer: customerSummary,
    orders: formattedOrders,
    summary: {
      totalOrders: formattedOrders.length,
      delayedOrdersCount,
      openTicketCount,
      hasMultipleOpenTickets: hasMultipleOpenTickets(openTicketCount),
    },
  };
}

/**
 * Paginated order listing using indexed filters (status, delayed >7d shipped).
 */
export async function listOrders({
  status,
  delayedOnly = false,
  page = 1,
  limit = 25,
  now = new Date(),
} = {}) {
  const filter = {};
  const cutoffDate = new Date(
    (now instanceof Date ? now.getTime() : new Date(now).getTime()) -
      DELAYED_SHIPMENT_DAYS * MS_PER_DAY
  );

  if (delayedOnly) {
    filter.status = "shipped";
    filter.createdAt = { $lt: cutoffDate };
  } else if (status && status !== "all") {
    filter.status = status;
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 25));
  const skip = (safePage - 1) * safeLimit;

  const [total, rows] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
  ]);

  return {
    items: rows.map((row) => formatOrderRecord(row, now)),
    meta: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      delayedCutoffDate: cutoffDate.toISOString(),
    },
  };
}

/**
 * Returns orders shipped more than 7 days ago and still not delivered,
 * using compound index { status: 1, createdAt: 1 }.
 */
export async function listDelayedShipments({
  page = 1,
  limit = 50,
  now = new Date(),
} = {}) {
  return listOrders({ delayedOnly: true, page, limit, now });
}
