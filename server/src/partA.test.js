import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import app from "./app.js";
import { getProductBySlug } from "./services/productService.js";
import {
  getActiveOffer,
  getOfferLifecycleStatus,
  isOfferActive,
} from "./utils/offerDateUtils.js";

function startEphemeralServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

describe("Part A — Timezone-safe offer date-gating logic", () => {
  const offer = {
    offerId: "offer-winter-brew15",
    title: "Flat 15% OFF with code BREW15",
    description: "Save 15% on cold brew packs",
    promoCode: "BREW15",
    startDate: "2026-12-01T00:00:00+05:30", // 2026-11-30T18:30:00Z
    endDate: "2026-12-31T23:59:59+05:30", // 2026-12-31T18:29:59Z
    isActive: true,
    priority: 10,
  };

  it("hides offer before start date (timezone-safe UTC vs +05:30)", () => {
    const beforeStart = "2026-11-30T18:29:59Z";
    assert.equal(isOfferActive(offer, beforeStart), false);
    assert.equal(getOfferLifecycleStatus(offer, beforeStart), "scheduled");
  });

  it("displays offer on exact start date boundary", () => {
    const onStartUtc = "2026-11-30T18:30:00Z";
    assert.equal(isOfferActive(offer, onStartUtc), true);
    assert.equal(getOfferLifecycleStatus(offer, onStartUtc), "active");
  });

  it("displays offer during the active period", () => {
    const during = "2026-12-15T10:00:00+05:30";
    assert.equal(isOfferActive(offer, during), true);
    assert.equal(getActiveOffer([offer], during)?.promoCode, "BREW15");
  });

  it("displays offer on exact end date boundary", () => {
    const onEndUtc = "2026-12-31T18:29:59Z";
    assert.equal(isOfferActive(offer, onEndUtc), true);
    assert.equal(getOfferLifecycleStatus(offer, onEndUtc), "active");
  });

  it("hides offer immediately after end date", () => {
    const afterEndUtc = "2026-12-31T18:30:00Z";
    assert.equal(isOfferActive(offer, afterEndUtc), false);
    assert.equal(getOfferLifecycleStatus(offer, afterEndUtc), "expired");
  });

  it("hides disabled offers even inside valid date window", () => {
    const disabledOffer = { ...offer, isActive: false };
    const during = "2026-12-15T10:00:00+05:30";
    assert.equal(isOfferActive(disabledOffer, during), false);
    assert.equal(getOfferLifecycleStatus(disabledOffer, during), "disabled");
    assert.equal(getActiveOffer([disabledOffer], during), null);
  });
});

describe("Part A — Product JSON loading & dynamic updates", () => {
  it("reflects edits to product JSON files automatically without code changes", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "daily-brew-prod-"));
    try {
      const samplePath = path.join(tmpDir, "test-brew.json");
      const baseProduct = {
        productId: "prod-temp-1",
        name: "Daily Brew Mocha Cold Brew",
        packSize: "200 ml × 6 pack",
        slug: "mocha-cold-brew",
        category: "Cold Brew",
        categorySlug: "cold-brew",
        description: "Rich dark cocoa cold brew.",
        images: [{ imageKey: "classicColdBrew", alt: "Mocha cold brew" }],
        price: 560,
        mrp: 620,
        discount: 10,
        benefits: [{ title: "Smooth", description: "16h cold steep" }],
        ingredients: { summary: "Water, Arabica, Cocoa" },
        howToServe: [{ step: "01", title: "Chill", instruction: "Pour over ice" }],
        faqs: [{ question: "Sugar?", answer: "Zero added sugar." }],
        rating: { average: 4.8, count: 12 },
        reviews: [],
      };

      await fs.writeFile(samplePath, JSON.stringify(baseProduct), "utf-8");
      const firstRead = await getProductBySlug("mocha-cold-brew", tmpDir);
      assert.equal(firstRead.price, 560);

      // Update JSON on disk and confirm immediate live reflection
      baseProduct.price = 520;
      baseProduct.name = "Daily Brew Dark Mocha Cold Brew";
      await fs.writeFile(samplePath, JSON.stringify(baseProduct), "utf-8");

      const secondRead = await getProductBySlug("mocha-cold-brew", tmpDir);
      assert.equal(secondRead.price, 520);
      assert.equal(secondRead.name, "Daily Brew Dark Mocha Cold Brew");
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("Part A — Express Products & Offers HTTP APIs", () => {
  it("serves Classic Cold Brew from JSON with exact Part A requirements", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(
        `http://127.0.0.1:${port}/api/products/classic-cold-brew`
      );
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.name, "Daily Brew Classic Cold Brew");
      assert.equal(body.data.packSize, "200 ml × 6 pack");
      assert.equal(body.data.price, 540);
      assert.equal(body.data.mrp, 600);
      assert.equal(body.data.discount, 10);
      assert.equal(body.data.benefits.length, 3);
      assert.ok(body.data.ingredients.summary.length > 0);
      assert.ok(body.data.howToServe.length >= 3);
      assert.equal(body.data.faqs.length, 4);
      assert.ok(body.data.reviews.length >= 3);
    } finally {
      server.close();
    }
  });

  it("serves Hazelnut Cold Brew from a separate JSON file by slug", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(
        `http://127.0.0.1:${port}/api/products/hazelnut-cold-brew`
      );
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.productId, "prod-hazelnut-cold-brew");
      assert.equal(body.data.name, "Daily Brew Hazelnut Cold Brew");
      assert.equal(body.data.benefits.length, 3);
      assert.equal(body.data.faqs.length, 4);
      assert.ok(body.data.reviews.length >= 3);
    } finally {
      server.close();
    }
  });

  it("returns 404 PRODUCT_NOT_FOUND for unknown slug", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const res = await fetch(
        `http://127.0.0.1:${port}/api/products/unknown-blend`
      );
      const body = await res.json();
      assert.equal(res.status, 404);
      assert.equal(body.success, false);
      assert.equal(body.error.code, "PRODUCT_NOT_FOUND");
    } finally {
      server.close();
    }
  });

  it("gates /api/offers/active dynamically by startDate and endDate", async () => {
    const server = await startEphemeralServer();
    const { port } = server.address();
    try {
      const duringRes = await fetch(
        `http://127.0.0.1:${port}/api/offers/active?asOf=2026-12-10T10:00:00Z`
      );
      const duringBody = await duringRes.json();
      assert.equal(duringRes.status, 200);
      assert.equal(duringBody.data.offer.promoCode, "BREW15");

      const beforeRes = await fetch(
        `http://127.0.0.1:${port}/api/offers/active?asOf=2026-11-30T18:29:59Z`
      );
      const beforeBody = await beforeRes.json();
      assert.equal(beforeRes.status, 200);
      assert.equal(beforeBody.data.offer, null);

      const nextCampaignRes = await fetch(
        `http://127.0.0.1:${port}/api/offers/active?asOf=2026-12-31T18:30:00Z`
      );
      const nextCampaignBody = await nextCampaignRes.json();
      assert.equal(nextCampaignRes.status, 200);
      assert.equal(nextCampaignBody.data.offer.promoCode, "BREW2027");

      const afterAllRes = await fetch(
        `http://127.0.0.1:${port}/api/offers/active?asOf=2027-01-16T00:00:00Z`
      );
      const afterAllBody = await afterAllRes.json();
      assert.equal(afterAllRes.status, 200);
      assert.equal(afterAllBody.data.offer, null);
    } finally {
      server.close();
    }
  });
});
