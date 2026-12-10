import { describe, expect, it } from "vitest";
import { getActiveOffer, isOfferActive } from "./offerDateUtils";

describe("offerDateUtils — timezone-safe Part A offer gating", () => {
  const brew15 = {
    offerId: "offer-winter-brew15",
    title: "Flat 15% OFF with code BREW15",
    description: "15% off cold brew packs",
    promoCode: "BREW15",
    startDate: "2026-12-01T00:00:00+05:30", // 2026-11-30T18:30:00Z
    endDate: "2026-12-31T23:59:59+05:30", // 2026-12-31T18:29:59Z
    isActive: true,
    priority: 10,
  };

  it("returns false before start date", () => {
    expect(isOfferActive(brew15, "2026-11-30T18:29:59Z")).toBe(false);
  });

  it("returns true on exact start date", () => {
    expect(isOfferActive(brew15, "2026-11-30T18:30:00Z")).toBe(true);
    expect(isOfferActive(brew15, "2026-12-01T00:00:00+05:30")).toBe(true);
  });

  it("returns true during the active offer window", () => {
    expect(isOfferActive(brew15, "2026-12-15T12:00:00+05:30")).toBe(true);
  });

  it("returns true on exact end date", () => {
    expect(isOfferActive(brew15, "2026-12-31T18:29:59Z")).toBe(true);
    expect(isOfferActive(brew15, "2026-12-31T23:59:59+05:30")).toBe(true);
  });

  it("returns false after end date", () => {
    expect(isOfferActive(brew15, "2026-12-31T18:30:00Z")).toBe(false);
  });

  it("returns false for disabled offers even during valid dates", () => {
    const disabled = { ...brew15, isActive: false };
    expect(isOfferActive(disabled, "2026-12-15T12:00:00+05:30")).toBe(false);
    expect(getActiveOffer([disabled], "2026-12-15T12:00:00+05:30")).toBeNull();
  });
});
