/**
 * Timezone-safe offer date evaluation utilities.
 * Converts all ISO-8601 inputs (UTC or offset-qualified like +05:30)
 * to epoch milliseconds before comparing.
 */
function toEpochMs(value) {
  if (value instanceof Date) {
    return value.getTime();
  }
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    return Date.parse(value);
  }
  return Number.NaN;
}

export function isOfferActive(offer, now = new Date()) {
  if (!offer || offer.isActive !== true) {
    return false;
  }
  const startMs = toEpochMs(offer.startDate);
  const endMs = toEpochMs(offer.endDate);
  const nowMs = toEpochMs(now);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || Number.isNaN(nowMs)) {
    return false;
  }
  if (endMs < startMs) {
    return false;
  }

  return nowMs >= startMs && nowMs <= endMs;
}

export function getOfferLifecycleStatus(offer, now = new Date()) {
  if (!offer || offer.isActive !== true) {
    return "disabled";
  }
  const startMs = toEpochMs(offer.startDate);
  const endMs = toEpochMs(offer.endDate);
  const nowMs = toEpochMs(now);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || Number.isNaN(nowMs)) {
    return "invalid";
  }
  if (endMs < startMs) {
    return "invalid";
  }
  if (nowMs < startMs) {
    return "scheduled";
  }
  if (nowMs > endMs) {
    return "expired";
  }
  return "active";
}

export function getActiveOffers(offers = [], now = new Date()) {
  if (!Array.isArray(offers)) return [];
  return offers
    .filter((offer) => isOfferActive(offer, now))
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

export function getActiveOffer(offers = [], now = new Date()) {
  const active = getActiveOffers(offers, now);
  return active[0] || null;
}
