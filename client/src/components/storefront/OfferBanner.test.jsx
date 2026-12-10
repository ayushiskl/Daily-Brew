import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OfferBanner } from "./OfferBanner";

const CONFIG_OFFERS = [
  {
    offerId: "offer-winter-brew15",
    title: "Flat 15% OFF with code BREW15",
    description: "Save 15% on cold brew packs",
    promoCode: "BREW15",
    startDate: "2026-12-01T00:00:00+05:30", // 2026-11-30T18:30:00Z
    endDate: "2026-12-31T23:59:59+05:30", // 2026-12-31T18:29:59Z
    isActive: true,
    priority: 10,
  },
];

describe("OfferBanner component — Part A date-gating scenarios", () => {
  it("hides completely before start date", () => {
    const { container } = render(
      <OfferBanner offers={CONFIG_OFFERS} now="2026-11-30T18:29:59Z" />
    );
    expect(container.firstChild).toBeNull();
  });

  it("displays on exact start date (timezone-safe UTC === IST start)", () => {
    render(<OfferBanner offers={CONFIG_OFFERS} now="2026-11-30T18:30:00Z" />);
    expect(screen.getByTestId("offer-banner")).toBeInTheDocument();
    expect(screen.getByText(/Flat 15% OFF with code BREW15/i)).toBeInTheDocument();
    expect(screen.getByText("BREW15")).toBeInTheDocument();
  });

  it("displays during the offer window", () => {
    render(<OfferBanner offers={CONFIG_OFFERS} now="2026-12-15T09:00:00+05:30" />);
    expect(screen.getByTestId("offer-banner")).toBeInTheDocument();
  });

  it("displays on exact end date boundary", () => {
    render(<OfferBanner offers={CONFIG_OFFERS} now="2026-12-31T18:29:59Z" />);
    expect(screen.getByTestId("offer-banner")).toBeInTheDocument();
  });

  it("disappears automatically after end date", () => {
    const { container } = render(
      <OfferBanner offers={CONFIG_OFFERS} now="2026-12-31T18:30:00Z" />
    );
    expect(container.firstChild).toBeNull();
  });

  it("hides disabled offers even during valid start/end dates", () => {
    const disabledOffers = [{ ...CONFIG_OFFERS[0], isActive: false }];
    const { container } = render(
      <OfferBanner offers={disabledOffers} now="2026-12-15T09:00:00+05:30" />
    );
    expect(container.firstChild).toBeNull();
  });
});
