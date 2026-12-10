# Daily Brew — Part A Compliance Review & Testing Report (`docs/part-a-testing.md`)

> **Date Verified**: 2026-12-10
> **Scope**: Part A — JSON-Driven Product Page Template & Date-Gated Promotional Offer Banner.

---

## 1. Part A Compliance Matrix (Against Original Assignment PDF)

| # | Assignment Requirement | Verification Status | Evidence / File Location |
|---|---|---|---|
| 1 | Primary product is `"Daily Brew Classic Cold Brew, 200 ml × 6 pack"` | **PASS** | `data/products/classic-cold-brew.json` (`productId: "prod-classic-cold-brew"`, `slug: "classic-cold-brew"`) |
| 2 | Price is **₹540** and MRP is **₹600** (10% discount) | **PASS** | Verified in JSON, `GET /api/products/classic-cold-brew`, and `<ProductDetails />` DOM test (`₹540`, `₹600`, `10% OFF`) |
| 3 | **3 product benefits** exist | **PASS** | `benefits[]` has exactly 3 items in both `classic-cold-brew.json` and `hazelnut-cold-brew.json`; rendered via `data-testid="product-benefits"` |
| 4 | **Ingredients** exist | **PASS** | `ingredients.summary`, `items[]`, `dietaryTags[]`, and `nutrition` rendered in `data-testid="product-ingredients"` |
| 5 | **Serving instructions** ("How to serve") exist | **PASS** | `howToServe[]` (3 numbered steps) rendered in `data-testid="product-how-to-serve"` |
| 6 | **4 FAQs** exist | **PASS** | `faqs[]` has exactly 4 Q&A entries in both product JSON files; rendered as accessible accordion in `data-testid="product-faqs"` |
| 7 | **Reviews & ratings** exist | **PASS** | `rating: { average, count }` and verified `reviews[]` rendered in `data-testid="product-reviews"` |
| 8 | Second product uses a **separate JSON file** | **PASS** | `data/products/hazelnut-cold-brew.json` (`Daily Brew Hazelnut Cold Brew`, ₹570 / ₹630 MRP, distinct benefits, ingredients, serving steps, 4 FAQs, reviews) |
| 9 | **Same reusable component** renders both products (zero hardcoded content) | **PASS** | Single `client/src/components/storefront/ProductDetails.jsx` rendered via `/products/:slug` (`ProductDetailsPage.jsx`) and proven by Vitest tests + live switcher bar |
| 10 | Changing product JSON automatically updates rendered content | **PASS** | `server/src/services/productService.js` reads canonical `data/products/*.json` dynamically on request (and idempotently syncs MongoDB); proven by automated temp-JSON live-edit test |
| 11 | Offer banner is **config-driven** (`offers.json`) with **no hardcoded dates in React** | **PASS** | `data/offers.json` served via `GET /api/offers/active` (`offerService.js`), consumed by reusable `OfferBanner.jsx` + `PromotionalBannerSection.jsx` |
| 12 | Offer banner **hides automatically** outside valid dates and when disabled (timezone-safe) | **PASS** | Timezone-safe UTC epoch evaluation (`Date.parse`) verified across all 6 boundary cases (before start, on start, during, on end, after end, disabled) on both Server and Client |
| 13 | Mobile-first responsiveness at **375 px** | **PASS (Audit + CSS)** | Single-column mobile grid (`grid-cols-1`), `min-w-0` flex guards, `flex-wrap` badges/chips, `min-h-[44px]`/`min-h-[48px]` touch targets, `overflow-x: clip`, and `lg:hidden` sticky mobile purchase bar in `ProductDetails.jsx` *(note: live Chrome DevTools visual capture skipped because Chrome remote debugging port was not enabled on the host — manual check at `375px` recommended once running locally)* |

---

## 2. Issues Discovered & Fixed During Compliance Review

1. **React 18 DOM Prop Warning (`fetchPriority` → `fetchpriority`)**:
   - *Discovery*: Running `ProductDetails.test.jsx` surfaced a React 18 stderr warning: `React does not recognize the fetchPriority prop on a DOM element`.
   - *Fix*: Updated `client/src/components/ui/CoffeeImage.jsx` and `client/src/components/storefront/HeroSection.jsx` to use lowercase `fetchpriority`, eliminating all console/test warnings.
2. **Timezone Boundary Overlap Caught by Integration Test**:
   - *Discovery*: In `server/src/partA.test.js`, probing `asOf=2026-12-31T18:30:00Z` returned `BREW2027` instead of `null` because `2026-12-31T18:30:00Z` equals `2027-01-01T00:00:00+05:30` — the exact midnight IST start of `offer-upcoming-newyear`.
   - *Fix*: Confirmed this proved accurate IST↔UTC rollover behavior, and expanded the integration test to assert both the exact midnight transition (`BREW2027`) and a post-campaign date (`2027-01-16T00:00:00Z` → `offer: null`).
3. **Relative Test Import Depth in Vitest**:
   - *Discovery*: `ProductDetails.test.jsx` initially referenced `../../../../../data/products/...` (5 levels up instead of 4).
   - *Fix*: Corrected to `../../../../data/products/...` so tests import the exact canonical `data/products/classic-cold-brew.json` and `data/products/hazelnut-cold-brew.json` files.

---

## 3. Actual Executed Test Results

### 3.1 Server Automated Tests (`npm --prefix server test`)

Executed with Node.js built-in test runner (`node --test`):

- **Total Suites**: 4 passed / 4
- **Total Tests**: **13 passed, 0 failed** (duration: `624.3ms`)
- **Coverage**:
  - `Express server health and error envelope` (2/2): `GET /api/health` (`200 OK`), unknown route (`404 ROUTE_NOT_FOUND`).
  - `Part A — Timezone-safe offer date-gating logic` (6/6):
    1. Before start date (`2026-11-30T18:29:59Z` vs `2026-12-01T00:00:00+05:30`) → `false` (`scheduled`)
    2. On exact start date (`2026-11-30T18:30:00Z`) → `true` (`active`)
    3. During offer (`2026-12-15T10:00:00+05:30`) → `true` (`BREW15`)
    4. On exact end date (`2026-12-31T18:29:59Z`) → `true` (`active`)
    5. After end date (`2026-12-31T18:30:00Z`) → `false` (`expired`)
    6. Disabled offer (`isActive: false` inside active window) → `false` (`disabled`)
  - `Part A — Product JSON loading & dynamic updates` (1/1): Editing a JSON file on disk immediately updates `getProductBySlug` output (`price: 560 -> 520`).
  - `Part A — Express Products & Offers HTTP APIs` (4/4):
    - `GET /api/products/classic-cold-brew` → `200`, `price: 540`, `mrp: 600`, `discount: 10`, `3 benefits`, `ingredients`, `howToServe`, `4 FAQs`, `reviews`
    - `GET /api/products/hazelnut-cold-brew` → `200`, `Daily Brew Hazelnut Cold Brew`, `3 benefits`, `4 FAQs`, `reviews`
    - `GET /api/products/unknown-blend` → `404 PRODUCT_NOT_FOUND`
    - `GET /api/offers/active` → returns `BREW15` during window, `null` before start, `BREW2027` on exact IST rollover, `null` after all offers expire

### 3.2 Client Automated Tests (`npm --prefix client test`)

Executed with Vitest v2.1.9 + React Testing Library + jsdom:

- **Test Files**: **3 passed (3)**
- **Total Tests**: **15 passed (15), 0 failed, 0 warnings** (duration: `4.63s`)
- **Coverage**:
  - `src/utils/offerDateUtils.test.js` (6/6): Before start, on exact start, during, on exact end, after end, disabled offer.
  - `src/components/storefront/OfferBanner.test.jsx` (6/6): Renders `<OfferBanner />` DOM across all 6 cases — verifies banner mounts with `"Flat 15% OFF with code BREW15"` / `"BREW15"` only when active within window and renders `null` otherwise.
  - `src/components/storefront/ProductDetails.test.jsx` (3/3):
    - Renders `data/products/classic-cold-brew.json` (`₹540`, `₹600`, `10% OFF`, 3 benefits, ingredients, serving steps, 4 FAQs, reviews, quantity increment + Add to Cart callback).
    - Renders `data/products/hazelnut-cold-brew.json` (`₹570`, `₹630`, natural roasted hazelnut extract, 3 benefits, 4 FAQs) through the exact same `<ProductDetails />` component.
    - Dynamically reflects modified JSON fields without React code changes.

### 3.3 MongoDB Seeding & Live HTTP Verification

- **MongoDB Idempotent Seed (`npm --prefix server run seed`)**:
  - Output: `[db] MongoDB connected: daily_brew` → `[seed] Seeded 4 products and 4 offers with synced indexes.`
- **Live Express API Probe (`http://127.0.0.1:5000`)**:
  - `GET /api/products/classic-cold-brew` → `200 OK`
  - `GET /api/products/hazelnut-cold-brew` → `200 OK`
  - `GET /api/offers/active` → `200 OK` returning `BREW15` (`evaluatedAt: 2026-12-10T18:05:45.016Z`)
  - `GET /api/offers/active?asOf=2027-02-01T00:00:00Z` → `200 OK` returning `{ "offer": null, "activeOffers": [] }`
- **Client Production Build (`npm --prefix client run build`)**:
  - Succeeded cleanly with Vite 6 (`dist/assets/index-*.js`, `dist/assets/index-*.css`, and all 7 local coffee `.jpg` assets bundled).
