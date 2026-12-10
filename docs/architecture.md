# Daily Brew — System Architecture Specification (`architecture.md`)

> **Scope**: End-to-end technical architecture for **Daily Brew** integrating the Customer Storefront (Part A), Brew Buddy AI Microservice & Evaluation Engine (Part B), and Internal Order Tracking & Support Dashboard (Part C), aligned with [requirements.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/requirements.md) and [design.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/design.md).

---

## 1. System Architecture Overview

Daily Brew uses a **clean three-tier polyglot architecture** where the React SPA communicates exclusively with the Node.js + Express API gateway, which in turn orchestrates MongoDB persistence and delegates AI workloads over an authenticated internal HTTP boundary to the Python FastAPI AI microservice.

```text
React Frontend (Vite + Tailwind CSS) — Port 5173
  ├── Storefront Experience (/, /products, /products/:slug, /about, /offers, /faq)
  └── Admin Support Console (/admin/* — Overview, Brew Buddy, Orders, Tickets, AI Eval, Products)
            │
            │  HTTPS / REST JSON (Public + JWT Bearer for /api/admin/*)
            ▼
Node.js + Express Primary API — Port 5000
  ├── Storefront & Catalog Service (Products, Date-Gated Offers)
  ├── Support Ops Engine (Order Search, Delay/Repeat Flags, Editable Ticket Replies)
  ├── Auth & Security Layer (JWT, bcrypt, Helmet, Rate Limiter, Zod/Joi Validation)
  └── AI Gateway Proxy (Timeout, Correlation IDs, X-Internal-Service-Key)
            │
            ├───────────────────────────────────────────┐
            ▼                                           ▼
MongoDB + Mongoose — Port 27017             Python + FastAPI AI Service — Port 8000
  ├── products  (indexed: slug, category)     ├── Knowledge Base (/kb/*.yaml|md + hash)
  ├── offers    (indexed: active+dates)       ├── baseline.py (preserved untouched starter)
  ├── orders    (indexed: orderId, awb,       ├── Retrieval Engine (Hinglish + BM25 Top-K)
  │              phone+createdAt DESC)        ├── Intent Router & Cache (Skip-LLM, Model Tiering)
  ├── tickets   (indexed: phone+status)       ├── LLM Provider (Google Gemini API via google-genai)
  ├── users     (admin staff accounts)        └── Evaluation Engine (Baseline vs Optimized + Judge)
  └── eval_runs (persisted benchmark logs)
```

### Why the AI Microservice Is Separated from the Primary MERN Backend

Separating the Python + FastAPI AI service from the Node.js + Express backend is a deliberate architectural decision rather than accidental complexity:

1. **Direct Continuity with the Starter Baseline (`baseline.py`)**: The assignment ships a Python starter script (`baseline.py`) and expects a Python-native benchmark comparison against it. Keeping the AI engine in Python lets `baseline.py` and the optimized pipeline share the exact same `/kb` loader, Gemini SDK (`google-genai`), token-accounting logic, and `eval/` runner without cross-language translation drift.
2. **Python AI & NLP Ecosystem Maturity**: BM25 ranking (`rank-bm25`), Hinglish text normalization, optional embedding/vector retrieval, structured Pydantic validation, and LLM-as-a-Judge evaluation pipelines are first-class in Python with minimal dependencies.
3. **Fault & Latency Isolation**: LLM API calls take `0.5s – 4.0s` and can experience upstream rate limits (`429`) or transient spikes. Isolating AI execution in FastAPI ensures slow or retrying LLM requests never block Express's Node.js event loop or degrade sub-20ms storefront catalog reads and support order lookups.
4. **Independent Scaling & Cost Governance**: Storefront traffic is read-heavy and cacheable; AI workloads are CPU/IO-bound on external LLM quotas. A dedicated AI service allows independent rate limiting, centralized token/INR spend accounting, and in-memory/Redis response caching tied to `kb_version_hash`.
5. **Security Boundary for LLM Keys**: `GEMINI_API_KEY` exists **only** in the `ai-service` environment — never in the frontend and not even in the Express backend — reducing the blast radius of secret exposure.

---

## 2. Frontend Module Responsibilities (`frontend/`)

Built with **React 18 + Vite + Tailwind CSS + React Router**, organized by domain experience with zero hardcoded product copy or promotional dates.

| Module | Path | Responsibilities |
|---|---|---|
| **App Shell & Routing** | `src/App.jsx`, `src/routes/` | Splits Storefront layout (`StorefrontLayout`) and Admin layout (`AdminLayout`), enforces `<ProtectedAdminRoute>` JWT guard on `/admin/*`. |
| **API Client Layer** | `src/api/` | Single configured HTTP client (`client.js`) attaching `Authorization: Bearer <token>` on admin routes, normalizing error envelopes, and exposing typed domain modules (`productsApi`, `offersApi`, `ordersApi`, `ticketsApi`, `aiApi`, `authApi`). |
| **Design System UI Kit** | `src/components/ui/` | Reusable primitives (`Button`, `Badge`, `Card`, `Modal`, `Accordion`, `Skeleton`, `EmptyState`, `Toast`) styled with `design.md` tokens. |
| **Storefront Components** | `src/components/storefront/` | `OfferBanner` (auto-hides outside `startDate`–`endDate`), `Navbar`, `Footer`, `ProductCard`, `ProductTemplate` (100% data-driven Part A component), `BrewBuddyWidget` (floating customer chat). |
| **Storefront Pages** | `src/pages/storefront/` | `HomePage`, `ProductListPage`, `ProductDetailPage`, `AboutPage`, `OffersPage`, `FaqPage`. |
| **Admin Components** | `src/components/admin/` | `AdminSidebar`, `AdminTopbar`, `OrderSearchPanel`, `OrderTable`, `TicketQueue`, `TicketReplyComposer` (editable status-based reply), `TelemetryInspector`, `EvalComparisonTable`. |
| **Admin Pages** | `src/pages/admin/` | `AdminLoginPage`, `OverviewPage`, `BrewBuddyConsolePage`, `OrdersPage`, `TicketsPage`, `AiEvaluationPage`, `ProductManagementPage`. |
| **Utilities & Hooks** | `src/utils/`, `src/hooks/` | Pure `isOfferActive(offer, now)` date evaluator, INR currency formatter (`₹540`), phone sanitizer, `useAuth`, `useDebounce`. |

---

## 3. Express Backend Responsibilities (`backend/`)

The **Node.js + Express** server is the single public API surface consumed by the React frontend.

### Layered Structure (`backend/src/`)
- **`routes/`**: Declarative Express routers partitioned into `/api/health`, `/api/auth`, `/api/products`, `/api/offers`, `/api/ai`, and `/api/admin/*`.
- **`middlewares/`**:
  - `authMiddleware.js`: Verifies JWT signature & expiry for `/api/admin/*`.
  - `validateRequest.js`: Schema validation (Zod) on request params, query strings, and JSON bodies.
  - `rateLimiter.js`: Separate tiers for public storefront (`120 req/min`), public Brew Buddy chat (`20 req/min`), and admin login (`10 req/15min`).
  - `errorHandler.js`: Maps Mongoose validation/duplicate-key errors, Axios upstream errors, and custom `AppError` instances into one consistent JSON error structure.
- **`controllers/`**: Thin HTTP adapters extracting validated inputs, invoking services, and returning standardized responses.
- **`services/`**:
  - `productService.js`: Catalog queries, slug lookup, admin CRUD, syncing/verifying against JSON fixtures.
  - `offerService.js`: Evaluates active offers dynamically against `new Date()` (`startDate <= now && endDate >= now`), sorted by `priority DESC`.
  - `orderService.js`: **Part C multi-key search** (Phone / Order ID / AWB → resolve `customerPhone` → return all orders for that customer sorted `createdAt DESC`), computes `isDelayed` (`status === 'shipped'` and age `> 7 days`), attaches `openTicketCount` & `hasMultipleOpenTickets` flags.
  - `ticketService.js`: Lists open/resolved tickets joined with customer's latest order + repeat-open-ticket count (`> 1`), generates deterministic **status-aware suggested replies** (`packed`, `shipped`, `delivered`, `returned`, or `no_order_found`), persists edited agent replies and resolution transitions.
  - `aiProxyService.js`: Calls Python FastAPI over internal HTTP with `X-Internal-Service-Key`, forwards correlation ID, persists fresh evaluation snapshots into MongoDB `eval_runs`.
  - `overviewService.js`: Aggregates admin dashboard KPIs via MongoDB aggregation pipelines.
- **`scripts/seed.js`**: Idempotent CLI seeder ingesting `/data/products/*.json`, `/data/offers.json`, `/data/orders.csv` (1,000 rows), `/data/tickets.csv`, and default support admin user.

---

## 4. MongoDB Collections, Relationships & Indexing Strategy

### 4.1 Entity Relationship Diagram (Logical References)

```text
users (1) ──────────< replies (embedded in tickets.replies.sentBy)

orders (N) ──[customerPhone]── (N) tickets
   └── Logical customer join key: normalized 10-digit `customerPhone`
       (matches starter CSV design: orders.csv & tickets.csv link via customer_phone)

products (independent catalog, seeded from /data/products/*.json)
offers   (independent promo rules, seeded from /data/offers.json)
eval_runs (snapshots of Part B baseline vs optimized benchmarks)
```

### 4.2 Collection Schemas & Mandatory Indexes

#### 1. `products`
- **Fields**: `slug` (String, required), `name`, `shortTitle`, `category` (`cold-brew` | `coffee-beans` | `instant-coffee`), `packSize`, `price` (Number, INR), `mrp` (Number, INR), `featured` (Boolean), `badge`, `tagline`, `description`, `images` (`[{ url, alt }]`), `benefits` (`[{ title, description, icon }]` — 3 items), `ingredients` (String / `[String]`), `nutrition` (`{ caffeineMg, servingSize, sugarGrams }`), `howToServe` (`[{ step, title, instruction }]`), `faqs` (`[{ question, answer }]` — 4 items), `reviews` (`[{ author, rating, date, verified, title, comment }]`), `ratingAverage`, `ratingCount`, `timestamps`.
- **Indexes**:
  - `{ slug: 1 }` (`unique: true`) — O(log N) Product Details lookup.
  - `{ category: 1, featured: -1 }` — Fast storefront listing and homepage featured queries.

#### 2. `offers`
- **Fields**: `code` (String, uppercase), `title`, `subtitle`, `bannerText`, `discountType` (`percentage` | `flat` | `bogo`), `discountValue`, `startDate` (Date), `endDate` (Date), `isActive` (Boolean), `priority` (Number), `terms`, `timestamps`.
- **Indexes**:
  - `{ code: 1 }` (`unique: true`)
  - `{ isActive: 1, startDate: 1, endDate: 1, priority: -1 }` — Fast active-banner date-window query.

#### 3. `orders` (1,000+ rows; architected for 1,00,000+ / 1 lakh rows)
- **Fields**: `orderId` (String, e.g. `DB10231`), `customerPhone` (String, normalized 10-digit e.g. `9876500011`), `customerName`, `createdAt` (Date), `status` (`packed` | `shipped` | `delivered` | `returned`), `courier` (String, optional/null for `packed`), `awb` (String, optional/null for `packed`), `pincode`, `items` (String), `total` (Number, INR).
- **Mandatory Indexes (Critical for Part C & 1-Lakh Scalability)**:
  - `{ orderId: 1 }` (`unique: true`) — $O(\log N)$ lookup by Order ID.
  - `{ awb: 1 }` (`sparse: true`) — $O(\log N)$ lookup by AWB while safely ignoring `packed` orders with empty/null AWB (like `DB10233`).
  - `{ customerPhone: 1, createdAt: -1 }` — **Compound ESR (Equality-Sort) B-tree index**: locates all orders for a resolved customer AND returns them pre-sorted newest-first with **zero in-memory sort** (`SORT` stage eliminated in MongoDB execution plan).
  - `{ status: 1, createdAt: 1 }` — Instantly finds all orders where `status === "shipped"` and `createdAt < (now - 7 days)` for the Delayed Shipment flag and KPI counter without a collection scan.

#### 4. `tickets`
- **Fields**: `ticketId` (String, e.g. `T501`), `customerPhone` (String), `createdAt` (Date), `channel` (`whatsapp` | `email` | `chat`), `message`, `status` (`open` | `resolved`), `replies` (`[{ body, sentBy, sentAt, templateStatusUsed }]`), `timestamps`.
- **Mandatory Indexes**:
  - `{ ticketId: 1 }` (`unique: true`)
  - `{ customerPhone: 1, status: 1 }` — Fast lookup to flag customers with `> 1` open ticket (`openTicketCount > 1`).
  - `{ status: 1, createdAt: -1 }` — Fast support queue loading.

#### 5. `users`
- **Fields**: `name`, `email` (`unique: true`), `passwordHash`, `role` (`admin` | `support_agent`), `timestamps`.

#### 6. `eval_runs`
- **Fields**: `runId`, `executedAt`, `kbVersionHash`, `models` (`{ baseline, small, large, judge }`), `costConfig` (`{ usdToInr, rates }`), `summary` (`{ baseline, optimized }`), `results` (`[{ question, category, expected, baseline, optimized, humanScore, judgeScore }]`).
- **Indexes**: `{ executedAt: -1 }`.

---

## 5. Python FastAPI AI Microservice Responsibilities (`ai-service/`)

```text
ai-service/
├── baseline.py                  # PRESERVED verbatim starter architecture (Gemini wired in call_llm)
├── requirements.txt
├── app/
│   ├── main.py                  # FastAPI app, lifespan KB load, internal auth dependency, routes
│   ├── config.py                # Pydantic Settings (GEMINI_API_KEY, models, INR rate, pricing)
│   ├── kb_loader.py             # Reads ../kb/*, parses id/topic/text, builds kb_version_hash
│   ├── retriever.py             # Hinglish normalizer + BM25 + medical-safety forced injection (kb-003)
│   ├── router.py                # Deterministic LLM-skipper (order status) + Small/Large model router
│   ├── cache.py                 # Normalized TTL/LRU response cache keyed by (norm_q, kb_hash)
│   ├── llm_client.py            # Google Gemini client (`google-genai`), token usage + 429 backoff
│   ├── pipeline.py              # Orchestrates: SafetyCheck -> SkipLLM -> Cache -> Retrieve -> Route -> LLM
│   ├── evaluator.py             # Runs baseline vs optimized over eval/questions.txt + LLM-as-a-Judge
│   └── schemas.py               # Strict Pydantic request/response contracts
└── tests/                       # Pytest unit & regression test suite
```

### Detailed Optimized Pipeline Execution Order
1. **Normalize & Inspect Query**: Clean whitespace/punctuation, apply Hinglish-to-English domain expansion dictionary (`kitne din chalega -> how long last shelf life`, `order kahan hai -> where is my order`, `garbhavastha/pregnancy -> pregnancy`).
2. **Medical Safety Pre-Check**: Detect pregnancy, heart condition, blood pressure, medication, or doctor-related keywords. Set `is_medical = True` → guarantees `kb-003` is always included in context, bypasses fuzzy caching, and routes to the stronger model with strict anti-medical-advice guardrails.
3. **Deterministic LLM-Skipper (0 Tokens)**:
   - Detect personal **order-status** intent (`where is my order`, `my order hasn't arrived`, `track order`, `DB\d+`, `AWB`, `mera order kahan hai`, `delivery status of my order`) while carefully excluding general shipping policy questions (`how many days does shipping take?`).
   - Return deterministic handoff response: asks for Order ID / registered phone number and offers immediate support handoff (`0` input tokens, `0` output tokens, `< 5 ms`).
4. **Normalized Cache Lookup (0 Tokens on Hit)**:
   - Compute canonical key `(normalized_query, kb_version_hash)` (skipped for `is_medical` or personalized order queries).
   - On hit, return cached answer with `cache_hit: true`, `input_tokens: 0`, `output_tokens: 0`.
5. **Top-K KB Retrieval (`k = 3`)**:
   - Score all 15–20 KB entries via BM25 over English + Hinglish-expanded query.
   - Select top `k = 3` entries (injecting `kb-003` if `is_medical` is true). Reduces prompt context by ~70–80% compared to pasting the entire KB.
6. **Model Tiering (Routing)**:
   - **Small/Cheap Model** (`GEMINI_SMALL_MODEL`, default `gemini-2.5-flash-lite`): Clear single-topic KB match with high retrieval confidence and neutral tone.
   - **Capable Model** (`GEMINI_LARGE_MODEL`, default `gemini-2.5-flash`): Medical safety queries, angry customer sentiment, Hinglish multi-clause queries, low retrieval confidence (unanswerable/off-topic refusal accuracy), or multi-topic questions.
7. **Grounded Gemini Generation & Telemetry**:
   - Call Gemini with compact system prompt containing *only* the top-K retrieved entries.
   - Extract authentic `prompt_token_count` and `candidates_token_count` from `response.usage_metadata`.
   - Compute exact INR cost using configured per-million-token rates and store non-medical high-confidence answers in cache.

### Multi-Country Extensibility (Part B Dubai Bonus)
- KB entries accept optional `region: "GLOBAL" | "IN" | "AE-DXB"` metadata and `locale: "en" | "ar"`.
- A region config (`data/regions.example.json`) defines currency (`INR` vs `AED`), delivery SLAs, support channels, and enabled languages.
- At query time, `retriever.py` filters `region IN ("GLOBAL", request.region)` so core coffee knowledge (`brewing`, `storage`, `caffeine`, `health-safety`) is shared cleanly with **zero copy-pasting**, while `orders`, `pricing`, and `offers` override cleanly per country.

---

## 6. API Communication Between Node.js and Python FastAPI

### Transport & Security Contract
- **Protocol**: Internal HTTP/1.1 JSON over `AI_SERVICE_URL` (default `http://127.0.0.1:8000`).
- **Service Auth Header**: Every request from Express includes `X-Internal-Service-Key: <INTERNAL_SERVICE_KEY>`. FastAPI rejects missing or mismatched keys with `401 Unauthorized` (except `GET /health`).
- **Tracing**: Express generates/forwards `X-Request-Id` (UUID) to FastAPI so logs correlate end-to-end.
- **Timeouts & Resilience**:
  - `/api/ai/chat`: `15,000 ms` timeout in Express; `1` retry only on network/503 (never duplicating billed LLM calls on 4xx).
  - `/api/ai/evaluation/run`: `120,000 ms` timeout (batch of 15 baseline + 15 optimized questions with rate-limit pacing).
  - If FastAPI is unreachable, Express returns `503 Service Unavailable` with a friendly customer fallback (`"Brew Buddy is temporarily taking a coffee break. Please contact our support team directly."`).

### Key Node ↔ FastAPI Contracts

| Method & Endpoint | Request Body | Response Body (Success) |
|---|---|---|
| `GET /health` | — | `{ "status": "ok", "kb_entries": 18, "kb_version_hash": "a1b2c3..." }` |
| `POST /api/ai/chat` | `{ "question": "...", "mode": "optimized" \| "baseline", "region": "IN" }` | `{ "answer": "...", "route": "small_model" \| "large_model" \| "skipped_llm" \| "cache_hit" \| "baseline", "model": "...", "kb_ids": ["kb-001"], "kb_snippets": [...], "input_tokens": 210, "output_tokens": 58, "latency_s": 0.48, "estimated_cost_inr": 0.0042, "cache_hit": false }` |
| `GET /api/ai/kb` | — | `{ "kb_version_hash": "...", "entries": [{ "id", "topic", "text" }] }` |
| `GET /api/ai/evaluation/latest` | — | `{ "executed_at": "...", "cost_formula": "...", "summary": { "baseline": {...}, "optimized": {...} }, "items": [...] }` |
| `POST /api/ai/evaluation/run` | `{ "use_llm_judge": true }` | Full evaluation run report (persisted to `eval/results_*.json` & returned to Node to save in `eval_runs`). |

---

## 7. Authentication & Authorization

| Zone | Access Policy | Mechanism |
|---|---|---|
| **Storefront APIs** (`/api/products`, `/api/offers/active`, `/api/ai/chat`, `/api/kb/public`) | Public (Rate-limited) | No auth required; strict input validation & IP rate limiting. |
| **Admin Auth** (`/api/auth/login`, `/api/auth/me`) | Public login / Authenticated profile | Email + password verified via `bcrypt` (cost factor 10); issues signed JWT (`HS256`, `JWT_SECRET`, `8h` expiry). |
| **Admin & Support APIs** (`/api/admin/*`) | Protected (`admin` or `support_agent`) | `Authorization: Bearer <jwt>` verified by `authMiddleware`; rejects missing/expired/invalid tokens with `401`. |
| **Internal AI Endpoints** (`ai-service /api/ai/*`) | Internal Server-to-Server Only | `X-Internal-Service-Key` shared secret; `ai-service` is never called directly by the browser. |
| **Hardening** | All Express routes | `helmet` security headers, explicit `CORS_ORIGIN` allowlist (never `*` with credentials), strict payload size limit (`1mb`), no API keys or stack traces leaked in responses. |

---

## 8. Error Handling Strategy

### Standardized API Error Envelope (Consistent Across FastAPI → Express → React)

```json
{
  "success": false,
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "No customer or order matched the provided phone, order ID, or AWB.",
    "requestId": "8f3c1e72-...",
    "details": []
  }
}
```

### Error Classification & Handling Rules
- **Validation Errors (`400 Bad Request`)**: Malformed product payload, invalid offer dates (`endDate < startDate`), empty chat question, empty reply body.
- **Auth Errors (`401` / `403`)**: Expired JWT triggers clean redirect to `/admin/login` with preserved return path.
- **Not Found (`404`)**: Unknown product slug shows branded Storefront 404; unknown Order/AWB shows actionable empty state in Support Console.
- **Upstream LLM Rate Limit / Failure (`429` / `502` / `503`)**: FastAPI performs bounded exponential backoff (`1s, 2s, 4s`) on Gemini `429`/`503`; if still failing, returns structured `AI_PROVIDER_UNAVAILABLE` error — **never silently fabricating an answer or fake zero-token metric**.
- **Client Resilience**: React Error Boundaries wrap both Storefront and Admin shells; inline retry banners handle transient fetch failures without crashing the page.

---

## 9. End-to-End Data Flows (Parts A, B, and C)

### 9.1 Part A — Product Page Template & Date-Gated Offer Banner

1. User opens `/products/classic-cold-brew` (or switches to `/products/hazelnut-cold-brew`) on a `375px` mobile screen.
2. React fires parallel requests: `GET /api/products/:slug` and `GET /api/offers/active`.
3. Express queries MongoDB `products` by unique `slug` index (seeded from `/data/products/*.json`) and `offers` where `isActive: true && startDate <= now && endDate >= now` sorted by `priority DESC`.
4. React renders `<OfferBanner>`: if `offer` is `null` (outside date range), the banner renders nothing (`0px`); if active, renders offer copy + copyable promo code.
5. `<ProductTemplate>` hydrates title, `₹540` price, `₹600` MRP, 3 benefits, ingredients, how to serve, 4 FAQs, and reviews purely from response JSON.

### 9.2 Part B — Brew Buddy Optimized Chat & Evaluation Comparison

1. **Live Chat Flow**: User/Agent submits `"cold brew kitne din chalega?"` → React calls `POST /api/ai/chat` → Express validates & proxies to FastAPI with `X-Internal-Service-Key` → FastAPI normalizes Hinglish (`kitne din chalega -> shelf life how long last`) → Not an order-status query → Cache miss → BM25 retrieves top 3 chunks (`kb-001` ranked #1) → Router selects `gemini-2.5-flash-lite` → Gemini answers strictly from `kb-001` (refrigerate 2–6°C, finish within 7 days) → FastAPI records real token counts, latency, and INR cost, caches response, and returns full telemetry JSON → UI displays grounded answer + telemetry panel.
2. **Evaluation Flow**: Admin clicks `"View / Run Evaluation"` (or runs CLI `python -m app.evaluator`) → FastAPI executes preserved `baseline.py` (full KB + larger model) AND optimized `pipeline.py` across all 15 questions in `eval/questions.txt` → Computes authentic averages + INR cost per 1,000 questions → Runs optional LLM-as-a-Judge against `eval/expected.md` → Writes `eval/results_baseline.json` & `eval/results_optimized.json` → Express persists summary in `eval_runs` → Admin `/admin/ai-evaluation` renders comparison table and per-question audit diff.

### 9.3 Part C — Order Tracking, Flags & Editable Ticket Replies

1. **Order Search Flow**: Support agent searches `DB10231` (or `DL883201` or `9876500011`) → React calls `GET /api/admin/orders/search?q=DB10231`.
2. Express inspects query pattern & searches indexed fields (`orderId`, `awb`, `customerPhone`). Finds `DB10231` belonging to `customerPhone: "9876500011"` (`Asha R`).
3. Express queries `orders.find({ customerPhone: "9876500011" }).sort({ createdAt: -1 })` (using compound index `{ customerPhone: 1, createdAt: -1 }`) and counts open tickets via `tickets.countDocuments({ customerPhone: "9876500011", status: "open" })`.
4. Express computes `isDelayed = (order.status === "shipped" && (now - order.createdAt) > 7 days)` on every returned order and `hasMultipleOpenTickets = openTicketCount > 1`.
5. Returns **both** `DB10233` (packed, newest) and `DB10231` (shipped, matched + delayed badge if `> 7d`) to React.
6. **Ticket Reply Flow**: Agent selects open ticket `T501` → Express loads customer's latest order (`DB10233`, status `packed`) + generates status-specific suggested reply (omitting missing AWB gracefully) → Agent edits reply text in `<TicketReplyComposer>` → clicks `"Send & Resolve"` → `POST /api/admin/tickets/T501/reply` appends reply to `tickets.replies`, updates `status: "resolved"`, and refreshes open-ticket flag counts.

---

## 10. Testing Strategy

| Layer | Framework | Critical Test Coverage |
|---|---|---|
| **Python AI Service** | `pytest` + `httpx` (`TestClient`) | (1) `/kb` loader parses all starter + added entries accurately; (2) Hinglish query (`"cold brew kitne din chalega?"`) retrieves `kb-001` in top-3; (3) Medical queries (`pregnancy`, `heart condition`) always inject `kb-003` and bypass fuzzy cache; (4) Order-status queries skip LLM with `0` tokens while general shipping policy queries do NOT falsely skip; (5) Cache hit returns `0` tokens & invalidates when `kb_version_hash` changes; (6) INR cost formula unit verification; (7) Preserved `baseline.py` contract test (mocked LLM in unit tests; real Gemini in benchmark runs). |
| **Node.js + Express Backend** | `vitest` (or `jest`) + `supertest` | (1) Order search by `orderId`, `awb`, and `customerPhone` all return **all** customer orders sorted newest first; (2) `isDelayed` flag accurately triggers only when `status === "shipped"` and age `> 7 days` (not for `delivered`, `returned`, or `packed`); (3) `hasMultipleOpenTickets` triggers strictly at `openTicketCount > 1`; (4) Suggested reply generator handles all 4 statuses (`packed`, `shipped`, `delivered`, `returned`) + missing-order fallback without `null`/`undefined` text; (5) Offer banner date-gating hides expired and future offers; (6) Admin JWT auth blocks unauthenticated `/api/admin/*` requests. |
| **React Frontend** | `vitest` + React Testing Library | (1) `OfferBanner` renders when inside `[startDate, endDate]` and returns empty DOM outside those dates; (2) `ProductTemplate` renders Classic Cold Brew and Hazelnut Cold Brew dynamically from two distinct JSON objects; (3) `TicketReplyComposer` allows agent editing of suggested reply before submission. |
| **End-to-End & Responsive QA** | Manual + Playwright / Chrome DevTools | Verify zero horizontal overflow at `375px` mobile viewport across all Storefront screens; verify full flow across Parts A, B, and C with live MongoDB and FastAPI services running. |
