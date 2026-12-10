export const DELAYED_SHIPMENT_DAYS = 7;
export const REPEAT_TICKET_THRESHOLD = 1;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Normalizes Indian phone numbers to canonical 10-digit strings
 * (strips spaces, hyphens, parentheses, leading +91/91/0).
 */
export function normalizePhone(raw) {
  if (raw === null || raw === undefined) return "";
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Computes age in days from order.createdAt relative to current date `now`.
 */
export function getOrderAgeDays(order, now = new Date()) {
  if (!order?.createdAt) return null;
  const createdMs = new Date(order.createdAt).getTime();
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (Number.isNaN(createdMs) || Number.isNaN(nowMs)) return null;
  return Math.max(0, Math.floor((nowMs - createdMs) / MS_PER_DAY));
}

/**
 * Flags orders that were shipped MORE THAN 7 days ago and are still not delivered.
 * Strictly compares against current date `now` (never hardcoded dates).
 */
export function isOrderDelayed(order, now = new Date()) {
  if (!order || order.status !== "shipped" || !order.createdAt) {
    return false;
  }
  const createdMs = new Date(order.createdAt).getTime();
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (Number.isNaN(createdMs) || Number.isNaN(nowMs)) {
    return false;
  }
  const elapsedMs = nowMs - createdMs;
  return elapsedMs > DELAYED_SHIPMENT_DAYS * MS_PER_DAY;
}

export function hasMultipleOpenTickets(openTicketCount) {
  return Number(openTicketCount || 0) > REPEAT_TICKET_THRESHOLD;
}

function formatReadableDate(value) {
  if (!value) return "recently";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "recently";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Generates an editable status-tailored suggested reply for support agents.
 * Handles all 4 order statuses (packed, shipped, delivered, returned),
 * delayed shipments (>7 days), and missing order / AWB / courier fields cleanly.
 */
export function generateSuggestedReply({
  order,
  customer,
  ticket,
  now = new Date(),
}) {
  const customerName =
    customer?.name || order?.customerName || "there";

  if (!order) {
    return (
      `Hi ${customerName}, thank you for reaching out to Daily Brew Support! ` +
      `We could not find an order linked to phone number ${ticket?.customerPhone || "this contact"}. ` +
      `Could you please share your Order ID (for example, DB10231) or the phone number used at checkout so we can locate your shipment immediately?`
    );
  }

  const orderId = order.orderId;
  const items = order.items || "your Daily Brew coffee order";
  const orderDate = formatReadableDate(order.createdAt);
  const courier = order.courier && String(order.courier).trim() ? order.courier.trim() : null;
  const awb = order.awb && String(order.awb).trim() ? order.awb.trim() : null;

  switch (order.status) {
    case "packed": {
      const dispatchNote =
        courier && awb
          ? `It has been assigned to ${courier} (AWB: ${awb}) and is awaiting courier scan.`
          : "Your courier and tracking AWB will be shared as soon as it is picked up from our roastery (orders dispatch within 1–2 business days).";
      return (
        `Hi ${customerName}, thanks for checking in on Daily Brew order ${orderId} (${items}, placed on ${orderDate}). ` +
        `Good news — your order is currently packed and ready for dispatch! ${dispatchNote} ` +
        `Once shipped, delivery usually takes 3–7 business days. Please let us know if you need any address changes before pickup.`
      );
    }

    case "shipped": {
      const delayed = isOrderDelayed(order, now);
      const daysOld = getOrderAgeDays(order, now);
      const trackingPhrase =
        courier && awb
          ? `via ${courier} (AWB: ${awb})`
          : courier
          ? `via ${courier} (tracking AWB is being updated by the courier)`
          : awb
          ? `(AWB: ${awb})`
          : "with our courier partner (tracking details are being refreshed)";

      if (delayed) {
        return (
          `Hi ${customerName}, we are genuinely sorry for the delay on your Daily Brew order ${orderId} (${items}), ` +
          `which shipped ${daysOld} days ago ${trackingPhrase} and has not been delivered yet. ` +
          `We have flagged this shipment as delayed and escalated it with our courier partner for priority delivery. ` +
          `We will share a confirmed delivery update within 24 hours, or we can arrange a priority replacement right away — please let us know what works best for you.`
        );
      }

      return (
        `Hi ${customerName}, thanks for reaching out! Your Daily Brew order ${orderId} (${items}, placed on ${orderDate}) ` +
        `has already been shipped ${trackingPhrase} and is currently in transit. ` +
        `Standard delivery takes 3–7 business days depending on your pin code. Please reply if you need help tracking it further!`
      );
    }

    case "delivered": {
      const deliveryPhrase =
        courier && awb
          ? `by ${courier} (AWB: ${awb})`
          : courier
          ? `by ${courier}`
          : "by our courier partner";
      return (
        `Hi ${customerName}, our courier records show that your Daily Brew order ${orderId} (${items}, placed on ${orderDate}) ` +
        `has been marked delivered ${deliveryPhrase}. ` +
        `If you haven't received the package or if any item arrived damaged, please reply here (with photos if damaged) so we can resolve it immediately with a replacement or refund.`
      );
    }

    case "returned": {
      const rtoPhrase =
        courier && awb
          ? `by ${courier} (AWB: ${awb})`
          : "by our courier partner";
      return (
        `Hi ${customerName}, we checked your Daily Brew order ${orderId} (${items}, placed on ${orderDate}) and see that the shipment was returned to our warehouse ${rtoPhrase}. ` +
        `We're sorry you didn't receive your coffee! Please confirm whether you would prefer a full refund (processed within 5–7 business days) or a free re-shipment to a confirmed address.`
      );
    }

    default:
      return (
        `Hi ${customerName}, thank you for contacting Daily Brew Support regarding order ${orderId} (${items}). ` +
        `Our team is reviewing the latest update for your shipment and will get back to you shortly.`
      );
  }
}
