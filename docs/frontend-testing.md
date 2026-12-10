# Daily Brew — Senior Frontend QA Testing Report (`docs/frontend-testing.md`)

> **Reviewed Scope**: Complete React + Vite + Tailwind CSS application (`client/`) across all **6 Storefront screens** and **6 Internal Admin Dashboard screens**.  
> **Browser Verification Engine**: Headless Google Chrome (`--headless=new` via Chrome DevTools Protocol) + Vitest + React Testing Library (`jsdom`).  
> **Viewports Verified**: `375×812` (Mobile), `768×1024` (Tablet), `1440×900` (Desktop).  
> **Test Execution Date**: 2026-12-11

---

## 1. Real UI / Integration Issues Caught & Fixed During Browser QA

| # | Severity | Viewport / Route | Defect Discovered in Live Chrome | Fix Implemented | Re-Test Result |
|---|---|---|---|---|---|
| 1 | **Critical** | All routes (`127.0.0.1:5173`) | Express defaulted `CORS_ORIGIN` solely to `http://localhost:5173`, blocking XHR/fetch requests when opened via Vite's `http://127.0.0.1:5173` host (`Coffee Blend Not Found`, empty tickets/eval). | Updated `CORS_ORIGIN` default in `server/src/config/env.js`, `server/.env.example`, and `.env.example` to `"http://localhost:5173,http://127.0.0.1:5173"`. | **PASS** — 0 API/CORS failures across all 39 checks. |
| 2 | **High** | Rapid multi-route admin navigation | Global `apiLimiter` capped all API calls at `120 req/min`, causing `429` rejections during rapid multi-screen QA browsing. | Separated general dev API limit (`600 req/min` dev / `200 req/min` prod) while keeping strict `30 req/min` limit on `POST /api/ai/chat` in `server/src/app.js`. | **PASS** — 0 `429` errors across full 39-check sweep. |
| 3 | **Medium (A11y)** | `375px` `/admin/assistant` | Submit button hid `"Send"` text (`hidden sm:inline`) without an `aria-label`, resulting in `unlabeledButtons: 1` for screen readers on mobile. | Added `aria-label="Send message"` on the submit button in `client/src/pages/admin/AdminAssistantPage.jsx`. | **PASS** — `unlabeledButtons: 0` across all 39 checks. |
| 4 | **Medium (UX)** | `/admin/orders` (Phone mode) | Switching to Phone mode and typing 2–6 digits fired debounced `GET /api/orders/search?phone=...` requests rejected with `400 VALIDATION_ERROR`. | Added search-mode-aware threshold (`phone >= 10 digits`, `awb >= 3`, `orderId/q >= 2`) and helpful inline hint in `AdminOrdersPage.jsx`. | **PASS** — clean UX with zero premature error flashes. |
| 5 | **Low (Image Hydration)** | All image routes (`CoffeeImage.jsx`) | Cached local images that already completed (`img.complete === true`) before React attached `onLoad` could momentarily remain hidden after `src` swap. | Added `useRef` check (`imgRef.current.complete && imgRef.current.naturalWidth > 0`) in `client/src/components/ui/CoffeeImage.jsx`. | **PASS** — `0` broken images across all 39 checks. |

---

## 2. Live Headless Chrome Matrix (`375px` · `768px` · `1440px`)

Executed against the live running stack (`Vite :5173` + `Express :5000` + `MongoDB :27017` + `FastAPI :8000`):

- **Total Viewport × Route Checks**: **39** (13 routes × 3 viewports)
- **Total Issues Remaining**: **0**
  - Horizontal Layout Overflow (`scrollWidth > innerWidth`): **0 / 39**
  - Broken Images (`naturalWidth === 0`): **0 / 39**
  - Browser Console Errors / Uncaught Exceptions: **0 / 39**
  - Failed API Responses (`HTTP >= 400`): **0 / 39**
  - Images Missing `alt` Attribute: **0 / 39**
  - Buttons Missing Accessible Label: **0 / 39**
  - Pages Missing `<h1>` Landmark: **0 / 39**

| Route | `375px` Mobile | `768px` Tablet | `1440px` Desktop | Verified Highlights |
|---|---|---|---|---|
| `/` (Homepage) | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Hero `"YOUR DAILY RITUAL, BREWED BETTER."`, local photography, live products & active `BREW15` banner |
| `/products` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Live category filter pills, product cards, add-to-bag state |
| `/products/classic-cold-brew` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `₹540` / `₹600` (`10% OFF`), 3 benefits, ingredients, serving steps, 4 FAQs, reviews, sticky mobile CTA |
| `/products/hazelnut-cold-brew` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Same reusable `ProductDetails` component rendering `₹570` / `₹630` from separate JSON |
| `/offers` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Date-gated active `BREW15` offer + copyable code |
| `/about` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Editorial roastery photography, craft chapters, transparency section |
| `/faq` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Live 18-entry KB fetched via Express → FastAPI with search & topic filters |
| `/admin/dashboard` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Real MongoDB KPIs (`1,000` orders, `69` delayed, `45` open tickets, `10` repeat-ticket customers) |
| `/admin/assistant` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Chat history, `No LLM Call` badge, KB snippets, latency, tokens, escalation badge |
| `/admin/orders` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Phone/Order ID/AWB search, newest-first order history, delayed badges, pagination |
| `/admin/tickets` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Open queue, repeat & delayed warnings, latest order card, editable reply, copy & simulated log notice |
| `/admin/evaluation` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Authentic comparison table, charts, 15-row expandable audit, honest missing-key disclosure |
| `/admin/products` | `0px` overflow · 0 errors | `0px` overflow · 0 errors | `0px` overflow · 0 errors | Live JSON catalog + offer lifecycle status badges |

---

## 3. Automated Client Unit/Component Tests & Build

- **Command**: `npm --prefix client test` (Vitest v2.1.9 + React Testing Library + `jsdom`)
  - **Result**: **4/4 test files passed · 17/17 tests passed · 0 warnings** (`8.89s`)
  - `src/utils/offerDateUtils.test.js` (6/6): Before start, on start, during, on end, after end, disabled offer.
  - `src/components/storefront/OfferBanner.test.jsx` (6/6): DOM visibility/auto-hide across all 6 date/status scenarios.
  - `src/components/storefront/ProductDetails.test.jsx` (3/3): Classic Cold Brew JSON, Hazelnut Cold Brew JSON via same component, live modified JSON update.
  - `src/pages/admin/AdminPages.test.jsx` (2/2): Open ticket warnings + editable reply + internal simulation notice; Brew Buddy `No LLM Call` badge + escalation indicator.
- **Production Build (`npm --prefix client run build`)**: Built cleanly in `8.66s` (`dist/assets/index-*.js`, `dist/assets/index-*.css`, and all 7 bundled local `.jpg` coffee assets).
