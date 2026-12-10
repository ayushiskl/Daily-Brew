import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import classicColdBrew from "../../../../data/products/classic-cold-brew.json";
import hazelnutColdBrew from "../../../../data/products/hazelnut-cold-brew.json";
import { ProductDetails } from "./ProductDetails";

const ACTIVE_OFFERS = [
  {
    offerId: "offer-winter-brew15",
    title: "Flat 15% OFF with code BREW15",
    description: "Save 15% on cold brew packs",
    promoCode: "BREW15",
    startDate: "2026-12-01T00:00:00+05:30",
    endDate: "2026-12-31T23:59:59+05:30",
    isActive: true,
    priority: 10,
  },
];

describe("ProductDetails reusable template — Part A JSON-driven proof", () => {
  it("renders Daily Brew Classic Cold Brew from classic-cold-brew.json with all required sections", () => {
    const onAddToCart = vi.fn();

    render(
      <MemoryRouter>
        <ProductDetails
          product={classicColdBrew}
          switcherProducts={[classicColdBrew, hazelnutColdBrew]}
          offersOverride={ACTIVE_OFFERS}
          offerNow="2026-12-10T10:00:00Z"
          onAddToCart={onAddToCart}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Daily Brew Classic Cold Brew" })
    ).toBeInTheDocument();
    expect(screen.getAllByText("200 ml × 6 pack").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId("product-price")).toHaveTextContent("₹540");
    expect(screen.getByTestId("product-mrp")).toHaveTextContent("₹600");
    expect(screen.getByTestId("product-discount")).toHaveTextContent("10% OFF");

    // 3 benefits
    const benefitsSection = screen.getByTestId("product-benefits");
    expect(within(benefitsSection).getAllByRole("article")).toHaveLength(3);

    // Ingredients & Serving instructions
    expect(screen.getByTestId("product-ingredients")).toHaveTextContent(
      /Single-Estate Roasted Arabica/i
    );
    expect(screen.getByTestId("product-how-to-serve")).toHaveTextContent(
      /Pour Over Crystal Ice/i
    );

    // 4 FAQs
    const faqSection = screen.getByTestId("product-faqs");
    expect(within(faqSection).getAllByRole("button")).toHaveLength(4);

    // Reviews
    const reviewsSection = screen.getByTestId("product-reviews");
    expect(within(reviewsSection).getAllByRole("article").length).toBeGreaterThanOrEqual(3);

    // Add to Cart interaction with quantity increment
    fireEvent.click(screen.getByLabelText("Increase quantity"));
    expect(screen.getByTestId("selected-quantity")).toHaveTextContent("2");
    fireEvent.click(screen.getByTestId("add-to-cart-button"));
    expect(onAddToCart).toHaveBeenCalledWith(classicColdBrew, 2);
  });

  it("renders Daily Brew Hazelnut Cold Brew through the exact same ProductDetails component", () => {
    render(
      <MemoryRouter>
        <ProductDetails
          product={hazelnutColdBrew}
          switcherProducts={[classicColdBrew, hazelnutColdBrew]}
          offersOverride={ACTIVE_OFFERS}
          offerNow="2026-12-10T10:00:00Z"
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Daily Brew Hazelnut Cold Brew" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("product-price")).toHaveTextContent("₹570");
    expect(screen.getByTestId("product-mrp")).toHaveTextContent("₹630");
    expect(screen.getByTestId("product-ingredients")).toHaveTextContent(
      /Natural Roasted Hazelnut Extract/i
    );
    expect(within(screen.getByTestId("product-benefits")).getAllByRole("article")).toHaveLength(3);
    expect(within(screen.getByTestId("product-faqs")).getAllByRole("button")).toHaveLength(4);
  });

  it("automatically reflects modified JSON content without changing React code", () => {
    const updatedProduct = {
      ...classicColdBrew,
      name: "Daily Brew Classic Cold Brew Reserve",
      price: 499,
    };

    render(
      <MemoryRouter>
        <ProductDetails
          product={updatedProduct}
          offersOverride={[]}
          offerNow="2026-12-10T10:00:00Z"
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Daily Brew Classic Cold Brew Reserve",
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId("product-price")).toHaveTextContent("₹499");
    expect(screen.queryByTestId("offer-banner-inline")).not.toBeInTheDocument();
  });
});
