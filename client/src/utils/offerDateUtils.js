/**
 * Timezone-safe offer date evaluation utilities.
 * All ISO-8601 dates (UTC or offset-qualified) are normalized to UTC epoch ms.
 */
function toEpochMs(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  if (typeof value === "string") return Date.parse(value);
  return Number.NaN;
}

export function isOfferActive(offer, now = new Date()) {
  if (!offer || offer.isActive !== true) return false;

  const startMs = toEpochMs(offer.startDate);
  const endMs = toEpochMs(offer.endDate);
  const nowMs = toEpochMs(now);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || Number.isNaN(nowMs)) {
    return false;
  }
  if (endMs < startMs) return false;

  return nowMs >= startMs && nowMs <= endMs;
}

export function getActiveOffer(offers = [], now = new Date()) {
  if (!Array.isArray(offers) || offers.length === 0) return null;
  const active = offers
    .filter((offer) => isOfferActive(offer, now))
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  return active[0] || null;
}

export function formatOfferDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
