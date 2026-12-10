import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";
import { Customer } from "../models/Customer.js";
import { ORDER_STATUSES, Order } from "../models/Order.js";
import {
  SupportTicket,
  TICKET_CHANNELS,
  TICKET_STATUSES,
} from "../models/SupportTicket.js";
import { normalizePhone } from "../utils/supportRules.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ORDERS_CSV = path.resolve(__dirname, "../../../data/orders.csv");
export const DEFAULT_TICKETS_CSV = path.resolve(__dirname, "../../../data/tickets.csv");

const STARTER_ORDER_IDS = new Set(["DB10231", "DB10232", "DB10233", "DB10234"]);
const STARTER_TICKET_IDS = new Set(["T501", "T502"]);

export function parseOrdersCsvText(csvText) {
  const rawRows = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const validOrders = [];
  const skippedRows = [];
  const seenOrderIds = new Set();

  for (let idx = 0; idx < rawRows.length; idx += 1) {
    const row = rawRows[idx];
    const rowNum = idx + 2; // 1-indexed header + row

    const orderId = (row.order_id || "").trim();
    const customerPhone = normalizePhone(row.customer_phone);
    const customerName = (row.customer_name || "").trim();
    const createdAt = new Date(row.created_at);
    const status = (row.status || "").trim().toLowerCase();
    const courier = (row.courier || "").trim() || null;
    const awbRaw = (row.awb || "").trim();
    const awb = awbRaw || undefined;
    const pincode = (row.pincode || "").trim();
    const items = (row.items || "").trim();
    const total = Number(row.total);

    const reasons = [];
    if (!orderId) reasons.push("missing order_id");
    if (orderId && seenOrderIds.has(orderId)) reasons.push(`duplicate order_id '${orderId}'`);
    if (!customerPhone || customerPhone.length < 10) reasons.push("invalid customer_phone");
    if (!customerName) reasons.push("missing customer_name");
    if (Number.isNaN(createdAt.getTime())) reasons.push("invalid created_at");
    if (!ORDER_STATUSES.includes(status)) reasons.push(`invalid status '${status}'`);
    if (!items) reasons.push("missing items");
    if (Number.isNaN(total) || total < 0) reasons.push("invalid total");

    if (reasons.length > 0) {
      skippedRows.push({ rowNumber: rowNum, orderId: orderId || null, reasons });
      continue;
    }

    seenOrderIds.add(orderId);
    const isStarter = STARTER_ORDER_IDS.has(orderId);

    validOrders.push({
      orderId,
      customerPhone,
      customerName,
      createdAt,
      status,
      courier,
      awb,
      pincode,
      items,
      total,
      isSynthetic: !isStarter,
      dataSource: isStarter ? "assignment_sample" : "synthetic_generator",
    });
  }

  return { validOrders, skippedRows };
}

export function parseTicketsCsvText(csvText) {
  const rawRows = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const validTickets = [];
  const skippedRows = [];
  const seenTicketIds = new Set();

  for (let idx = 0; idx < rawRows.length; idx += 1) {
    const row = rawRows[idx];
    const rowNum = idx + 2;

    const ticketId = (row.ticket_id || "").trim();
    const customerPhone = normalizePhone(row.customer_phone);
    const createdAt = new Date(row.created_at);
    const channel = (row.channel || "").trim().toLowerCase();
    const message = (row.message || "").trim();
    const status = (row.status || "open").trim().toLowerCase();

    const reasons = [];
    if (!ticketId) reasons.push("missing ticket_id");
    if (ticketId && seenTicketIds.has(ticketId)) reasons.push(`duplicate ticket_id '${ticketId}'`);
    if (!customerPhone || customerPhone.length < 10) reasons.push("invalid customer_phone");
    if (Number.isNaN(createdAt.getTime())) reasons.push("invalid created_at");
    if (!TICKET_CHANNELS.includes(channel)) reasons.push(`invalid channel '${channel}'`);
    if (!message) reasons.push("missing message");
    if (!TICKET_STATUSES.includes(status)) reasons.push(`invalid status '${status}'`);

    if (reasons.length > 0) {
      skippedRows.push({ rowNumber: rowNum, ticketId: ticketId || null, reasons });
      continue;
    }

    seenTicketIds.add(ticketId);
    const isStarter = STARTER_TICKET_IDS.has(ticketId);

    validTickets.push({
      ticketId,
      customerPhone,
      createdAt,
      channel,
      message,
      status,
      isSynthetic: !isStarter,
      dataSource: isStarter ? "assignment_sample" : "synthetic_generator",
    });
  }

  return { validTickets, skippedRows };
}

/**
 * Idempotently imports Customers, Orders, and SupportTickets from CSV files into MongoDB.
 * Safe to re-run repeatedly without duplicating records.
 */
export async function importSupportCsvsToMongo({
  ordersCsvPath = DEFAULT_ORDERS_CSV,
  ticketsCsvPath = DEFAULT_TICKETS_CSV,
} = {}) {
  const [ordersText, ticketsText] = await Promise.all([
    fs.readFile(ordersCsvPath, "utf-8"),
    fs.readFile(ticketsCsvPath, "utf-8"),
  ]);

  const { validOrders, skippedRows: skippedOrders } = parseOrdersCsvText(ordersText);
  const { validTickets, skippedRows: skippedTickets } = parseTicketsCsvText(ticketsText);

  // 1. Derive unique Customers from orders (preserving starter customers as non-synthetic)
  const customerMap = new Map();
  for (const order of validOrders) {
    const existing = customerMap.get(order.customerPhone);
    if (!existing) {
      customerMap.set(order.customerPhone, {
        phone: order.customerPhone,
        name: order.customerName,
        defaultPincode: order.pincode || null,
        isSynthetic: order.isSynthetic,
        dataSource: order.dataSource,
      });
    } else if (!order.isSynthetic) {
      existing.isSynthetic = false;
      existing.dataSource = "assignment_sample";
    }
  }

  const customerDocs = Array.from(customerMap.values());
  if (customerDocs.length > 0) {
    await Customer.bulkWrite(
      customerDocs.map((cust) => ({
        updateOne: {
          filter: { phone: cust.phone },
          update: { $set: cust },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  }

  // Fetch customer ObjectIds by phone for relational linking
  const allCustomers = await Customer.find({}, { _id: 1, phone: 1 }).lean();
  const phoneToCustomerId = new Map(allCustomers.map((c) => [c.phone, c._id]));

  // 2. Idempotently upsert Orders linked to Customer ObjectId
  if (validOrders.length > 0) {
    await Order.bulkWrite(
      validOrders.map((order) => {
        const updateDoc = {
          $set: {
            orderId: order.orderId,
            customer: phoneToCustomerId.get(order.customerPhone),
            customerPhone: order.customerPhone,
            customerName: order.customerName,
            createdAt: order.createdAt,
            status: order.status,
            courier: order.courier,
            pincode: order.pincode,
            items: order.items,
            total: order.total,
            isSynthetic: order.isSynthetic,
            dataSource: order.dataSource,
          },
        };
        if (order.awb) {
          updateDoc.$set.awb = order.awb;
        } else {
          // Unset missing AWB so sparse index ignores packed orders cleanly
          updateDoc.$unset = { awb: "" };
        }
        return {
          updateOne: {
            filter: { orderId: order.orderId },
            update: updateDoc,
            upsert: true,
          },
        };
      }),
      { ordered: false }
    );
  }

  // 3. Idempotently upsert SupportTickets linked to Customer ObjectId (nullable if unknown customer)
  if (validTickets.length > 0) {
    await SupportTicket.bulkWrite(
      validTickets.map((ticket) => ({
        updateOne: {
          filter: { ticketId: ticket.ticketId },
          update: {
            $set: {
              ticketId: ticket.ticketId,
              customer: phoneToCustomerId.get(ticket.customerPhone) || null,
              customerPhone: ticket.customerPhone,
              createdAt: ticket.createdAt,
              channel: ticket.channel,
              message: ticket.message,
              status: ticket.status,
              isSynthetic: ticket.isSynthetic,
              dataSource: ticket.dataSource,
            },
          },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  }

  return {
    customersImported: customerDocs.length,
    ordersImported: validOrders.length,
    ticketsImported: validTickets.length,
    skippedOrders,
    skippedTickets,
  };
}
