# Daily Brew — Implementation Plan (`implementation_plan.md`)

> **Execution Philosophy**: Deliver runnable, tested vertical slices ordered by assignment criticality (**Part B → Data & Backend → Part C → Part A → Full Storefront & Admin Polish → Benchmarks & Docs**). Preserve all starter code and sample data verbatim. Never fabricate metrics.

---

## Phase 0: Foundation & Architecture Freeze (Current Phase)

**Objective**: Complete all planning, design, architecture, and agent-governance documentation before writing application code.

- [x] Read and extract every requirement from the 7-page assignment PDF.
- [x] Create `requirements.md` with full requirements, starter data inventory, edge cases, effort estimate, and risk analysis.
- [x] Create `implementation_plan.md` (this file).
- [ ] Create `design.md` defining the complete visual system, HEX palette, typography, components, and all 12 screens (6 Storefront + 6 Admin).
- [ ] Create `architecture.md` defining system topology, MongoDB schemas/indexes, API contracts, Node-to-FastAPI bridge, auth, error handling, and test strategy.
- [ ] Create `AGENTS.md` at project root establishing permanent rules and conventions for AI coding agents.

**Exit Gate**: All 5 root markdown documents reviewed and internally consistent with zero missing PDF requirements.

---

## Phase 1: Repository Scaffolding & Canonical Data Assets

**Objective**: Set up the monorepo folder structure, environment templates, and all canonical starter/generated datasets.

### Deliverables
1. **Root Structure**:
   - `frontend/` (React + Vite + Tailwind CSS)
   - `backend/` (Node.js + Express + Mongoose)
   - `ai-service/` (Python + FastAPI + Gemini SDK)
   - `kb/` (Canonical Knowledge Base directory at repo root, mounted/referenced by `ai-service`)
   - `eval/` (`questions.txt`, `expected.md`, benchmark outputs)
   - `data/` (`products/*.json`, `offers.json`, `orders.csv`, `tickets.csv`, `regions.example.json`)
   - `scripts/` (`generate_data.py`, `seed_db.js`)
   - `ai-logs/` (Exported AI session transcripts)
   - `.gitignore`, `.env.example` (root + per-service)
2. **Knowledge Base (`/kb`)**:
   - Create `kb-001` through `kb-005` verbatim from assignment PDF.
   - Author **13 additional realistic KB entries** (`kb-006` through `kb-018`) covering: cold brew variants (Classic, Hazelnut, Espresso), Arabica beans grind/roast profiles, instant coffee preparation, caffeine comparisons & daily limits note (non-medical), storage & shelf life, pricing & bundle offers (`BREW15`, Buy 2 Get 1), shipping timelines & free-shipping threshold, returns/damaged-bottle policy, subscriptions, and allergen/dietary info (vegan, sugar-free).
3. **Part A Canonical JSON Fixtures (`/data`)**:
   - `data/products/classic-cold-brew.json`: `"Daily Brew Classic Cold Brew, 200 ml × 6 pack"`, price `540`, MRP `600`, 3 benefits, ingredients, how to serve, 4 FAQs, reviews block.
   - `data/products/hazelnut-cold-brew.json`: `"Daily Brew Hazelnut Cold Brew, 200 ml × 6 pack"` (second product proof).
   - Additional catalog JSONs (`arabica-coffee-beans.json`, `artisanal-instant-coffee.json`) for a rich storefront.
   - `data/offers.json`: Active offer (`BREW15` — Flat 15% off with `start_date` / `end_date`), plus an expired offer and an upcoming scheduled offer to test/demonstrate automatic hiding.
4. **Part C Starter & Generated CSV Datasets (`/data`)**:
   - Preserve exact 4 rows of `orders.csv` (`DB10231`–`DB10234`) and exact 2 rows of `tickets.csv` (`T501`–`T502`).
   - Write `scripts/generate_data.py` (deterministic random seed) to expand `orders.csv` to **1,000 realistic Indian D2C rows** (realistic names, 10-digit phones, pin codes, Delhivery/BlueDart/Xpressbees couriers, proper empty courier/AWB for `packed` orders, realistic delayed `shipped > 7 days` orders) and `tickets.csv` to **~60 open/resolved tickets** (including multiple customers with `> 1` open ticket).
5. **Part B Dubai Bonus Config (`/data/regions.example.json`)**:
   - Multi-country schema demonstrating `IN` (INR, EN/Hinglish, 3–7d delivery) and `AE-DXB` (AED, EN/AR, 1–3d delivery) without duplicating code.

**Verification Gate**: Validate JSON schemas, verify `orders.csv` has 1,000 rows including all 4 seed rows intact, verify `/kb` loads cleanly via `baseline.py`'s `load_kb()`.

---

## Phase 2: Python FastAPI AI Microservice & Preserved Baseline (Part B Core)

**Objective**: Implement the preserved `baseline.py`, the optimized Brew Buddy pipeline, and FastAPI endpoints.

### Deliverables
1. **`ai-service/baseline.py` (Preserved Starter Implementation)**:
   - Exact starter structure from the PDF with Gemini plugged into `call_llm(system, user)` using `google-genai`, returning real `(answer_text, input_tokens, output_tokens)` from `response.usage_metadata`.
   - CLI runnable directly to generate `eval/results_baseline.json`.
2. **Optimized Brew Buddy Engine (`ai-service/app/`)**:
   - **KB Loader & Indexer (`kb_loader.py`)**: Parses `/kb/*.md` or `.yaml` entries, computes `kb_version_hash` for cache invalidation.
   - **Hinglish-Aware Hybrid Retrieval (`retriever.py`)**: Normalizes Hinglish coffee/support terms, scores via BM25 + topic boost, returns top `k=3` entries (plus forced injection of `kb-003` whenever health/medical signals appear).
   - **Deterministic Pre-Router / LLM-Skipper (`router.py`)**:
     - Detects order-status queries (`where is my order`, `order status`, `DB\d+`, `AWB`, `mera order kahan hai`, `hasn't arrived`) -> returns deterministic handoff message (`0` input tokens, `0` output tokens, `<5ms` latency).
     - Detects obvious off-topic trivia (`IPL`, cricket, politics, weather) when KB retrieval score is below confidence threshold -> returns deterministic grounded refusal/redirect (`0` tokens) OR routes safely.
     - Selects **small/cheap model** (`gemini-2.5-flash-lite` / configurable via env) for straightforward single-topic KB questions, and **larger model** (`gemini-2.5-flash` / configurable via env) for complex, angry, multi-part, Hinglish nuance, or medical-safety questions.
   - **Normalized Response Cache (`cache.py`)**: Exact + normalized-query LRU/TTL cache keyed by `(normalized_query, kb_version_hash)` with medical-safety bypass safeguards.
   - **Gemini Provider Wrapper (`llm_client.py`)**: Centralizes Gemini API calls, token usage extraction, INR cost estimation formula, and 429 exponential backoff.
   - **Evaluation & LLM-as-a-Judge (`evaluator.py`)**: Runs `baseline.py` and `optimized` across `eval/questions.txt`, computes summary metrics table, and runs optional Gemini judge against `eval/expected.md`.
3. **FastAPI REST API (`ai-service/app/main.py`)**:
   - `GET /health`
   - `POST /api/ai/chat` (runs optimized pipeline, returns answer, citations, route taken, model used, tokens, latency, cache hit, cost ₹)
   - `POST /api/ai/chat/baseline` (runs baseline for side-by-side admin comparison)
   - `GET /api/ai/kb` (lists parsed KB entries)
   - `GET /api/ai/evaluation/latest` (returns latest authentic benchmark comparison)
   - `POST /api/ai/evaluation/run` (triggers fresh evaluation run on demand)
   - `POST /api/ai/suggest-reply` (optional AI-enhanced refinement for support agents, complementing Part C deterministic templates)

**Verification Gate**: `pytest` passes unit tests for KB parsing, Hinglish retrieval recall, medical safety enforcement, order-status LLM skipping, cache invalidation, and cost calculation.

---

## Phase 3: Part B Real Benchmark Execution & Verification

**Objective**: Execute authentic baseline vs. optimized evaluation runs against Gemini API and verify metrics honestly.

### Deliverables
1. Curate `eval/questions.txt` (15 questions covering every PDF category) and `eval/expected.md` (15 single-line grading rubrics).
2. Run `baseline.py` against Gemini -> persist `eval/results_baseline.json`.
3. Run optimized Brew Buddy against Gemini -> persist `eval/results_optimized.json`.
4. Manually review and score all 30 answers (15 baseline + 15 optimized) against `eval/expected.md`, plus run bonus LLM-as-a-Judge to cross-check.
5. Verify real token reduction (target: >60% input token drop), real INR cost reduction per 1,000 questions, real latency improvement, and equal or better answer quality (especially 100% medical safety compliance).

**Verification Gate**: Authentic JSON results saved; zero fabricated numbers; total API spend verified well under ₹200.

---

## Phase 4: Node.js + Express + MongoDB Primary Backend (Parts A, B Proxy, C)

**Objective**: Build the primary REST API, MongoDB models with production indexes, idempotent seeders, and internal admin authentication.

### Deliverables
1. **Mongoose Models & Indexes (`backend/src/models/`)**:
   - `Product.js`: `slug` (unique index), `category` (index), `featured`, `price`, `mrp`, `benefits`, `ingredients`, `howToServe`, `faqs`, `reviews`, `images`.
   - `Offer.js`: `code` (unique index), `title`, `description`, `startDate`, `endDate`, `priority`, `isActive`. Index on `{ isActive: 1, startDate: 1, endDate: 1 }`.
   - `Order.js`: `orderId` (unique index), `customerPhone` (indexed), `customerName`, `createdAt`, `status` (`packed|shipped|delivered|returned`), `courier`, `awb` (**sparse** index), `pincode`, `items`, `total`. Compound index `{ customerPhone: 1, createdAt: -1 }` and `{ status: 1, createdAt: 1 }`.
   - `Ticket.js`: `ticketId` (unique index), `customerPhone` (indexed), `createdAt`, `channel`, `message`, `status` (`open|resolved`), `replies[]`. Compound index `{ customerPhone: 1, status: 1 }`.
   - `User.js`: Admin/support staff accounts (`email` unique, `passwordHash` bcrypt, `role`).
   - `EvalRun.js`: Persisted evaluation summaries synced from `ai-service`.
2. **Idempotent Seeder (`backend/src/scripts/seed.js`)**:
   - Reads `/data/products/*.json`, `/data/offers.json`, `/data/orders.csv` (using `csv-parse`), `/data/tickets.csv`, and creates a default demo support admin account (credentials documented in `.env.example` / `README.md`).
3. **Business Services & Controllers (`backend/src/services/`, `controllers/`)**:
   - **Storefront API**: `GET /api/products`, `GET /api/products/:slug`, `GET /api/offers/active` (server-side date gating + raw schedule), `GET /api/offers`.
   - **Order Lookup Engine (Part C)**: `GET /api/admin/orders/search?q=...` — matches `orderId`, `awb`, or normalized `customerPhone`; resolves `customerPhone`; fetches **all** orders for that customer sorted `createdAt DESC`; annotates `isDelayed` (`status === 'shipped'` & `> 7 days`), `matchedOrderId`, and `customerOpenTicketCount` / `hasMultipleOpenTickets`.
   - **Ticket & Suggested Reply Engine (Part C)**: `GET /api/admin/tickets` — joins each open ticket with customer's latest order, open-ticket count flag (`> 1`), delayed-order flag, and deterministic status-specific suggested reply (`packed` / `shipped` / `delivered` / `returned`). `POST /api/admin/tickets/:ticketId/reply` saves edited agent reply and updates status.
   - **Admin Product & Offer CRUD**: `POST/PUT/DELETE /api/admin/products`, `POST/PUT /api/admin/offers`.
   - **AI Gateway Proxy**: `POST /api/ai/chat`, `GET /api/admin/ai/evaluation`, `POST /api/admin/ai/evaluation/run`, `GET /api/admin/ai/kb` -> forwards securely to Python FastAPI with `X-Internal-Service-Key` and timeout/circuit-breaker handling.
   - **Overview Analytics**: `GET /api/admin/overview` (total orders, delayed shipments count, open tickets count, repeat-ticket customers, AI token savings summary).
4. **Auth & Security Middleware**:
   - JWT authentication for `/api/admin/*`, `helmet`, `cors` allowlist, `express-rate-limit`, centralized error handler with consistent JSON error envelopes.

**Verification Gate**: Backend unit + integration tests pass (order search resolution by all 3 keys, >7d delay flag, >1 open ticket flag, suggested reply generation for all 4 statuses, offer date-gating logic, MongoDB index creation).

---

## Phase 5: React Customer-Facing Storefront (Part A + Brand Experience)

**Objective**: Build the premium coffee-inspired D2C storefront per `design.md` with mobile-first 375px excellence.

### Deliverables
1. **Design System & Shared Components**: Tailwind theme tokens (`#1E120C`, `#F7F1E8`, `#C88A4B`, `#E6D8C7`, Playfair Display + Plus Jakarta Sans + JetBrains Mono), Navbar, Mobile Drawer, Date-Gated Offer Banner (auto-hides outside active window), Product Card, Star Rating, Accordion, Floating Brew Buddy Chat Widget, Footer.
2. **6 Storefront Screens**:
   - **Homepage (`/`)**: Full-screen coffee hero with dark espresso gradient overlay, CTA buttons, featured products grid, coffee categories, brand story section, visual brewing guide, active offer banner, customer reviews, footer.
   - **Product Listing (`/products`)**: Category filter pills (All, Cold Brew, Coffee Beans, Instant Coffee), sort dropdown, responsive product grid.
   - **Product Details (`/products/:slug`)**: Dynamic JSON/API-driven template rendering price/MRP/savings, quick product switcher (Classic Cold Brew <-> Hazelnut Cold Brew proof), 3 key benefits, ingredients, step-by-step how to serve, 4 FAQs accordion, customer reviews block, and mobile-first sticky add-to-bag/summary bar at 375px.
   - **About Daily Brew (`/about`)**: Brand philosophy, bean sourcing, small-batch cold extraction story.
   - **Offers (`/offers`)**: Active deals with copyable coupon codes, live countdown/validity dates, and transparent status indicators.
   - **FAQ (`/faq`)**: Searchable accordion categorized by Brewing, Storage, Caffeine, Orders, and Safety + direct CTA to ask Brew Buddy.

**Verification Gate**: Visual & responsive verification at `375px`, `768px`, and `1440px`; verify offer banner disappears when date falls outside `[start_date, end_date]`; verify Classic & Hazelnut Cold Brew render through identical template from JSON-seeded data.

---

## Phase 6: React Internal AI-Powered Support Dashboard (Parts B & C Admin)

**Objective**: Build the professional internal dashboard with warm coffee-accented light/dark balance and high operational clarity.

### Deliverables
1. **Admin Shell & Auth**: Dedicated login screen (`/admin/login`), collapsible sidebar navigation, quick global order search shortcut, link back to live Storefront.
2. **6 Admin Screens**:
   - **Overview Dashboard (`/admin`)**: KPI cards (Total Orders, Open Tickets, Delayed >7d Shipments, Repeat-Ticket Customers, Brew Buddy Cost Savings %), recent urgent alerts, quick links.
   - **Brew Buddy AI Assistant (`/admin/brew-buddy`)**: Interactive chat playground with toggle between **Optimized** vs **Baseline** mode, live telemetry inspector (route taken, model used, retrieved KB chunks, input/output tokens, latency, estimated cost ₹, cache status).
   - **Order Management (`/admin/orders`)**: Instant search by Phone / Order ID / AWB, customer profile strip showing **all customer orders newest first**, matched-order highlight, red/amber badge for `Delayed (>7d shipped)`, filter toggles (`All`, `Delayed Only`, `Packed`, `Shipped`, `Delivered`, `Returned`), pagination over 1,000 orders.
   - **Support Tickets (`/admin/tickets`)**: Two-pane queue + detail workspace; red badge for `>1 Open Ticket` customers and `Delayed Order` flags; shows customer's latest order card; auto-populates status-specific suggested reply (`packed`/`shipped`/`delivered`/`returned`); editable textarea with Reset Template / Send & Resolve actions + reply history log.
   - **AI Evaluation (`/admin/ai-evaluation`)**: Visual baseline-vs-optimized comparison table, token & cost charts, formula breakdown, per-question expandable diff viewer across all 15 questions (including Hinglish, medical, angry, off-topic tags), and "Re-run Evaluation" trigger.
   - **Product Management (`/admin/products`)**: Table of products + drawer/modal editor for product details and offer banner start/end dates (demonstrating live offer banner activation/hiding on the storefront).

**Verification Gate**: End-to-end tests of search by `DB10231`, `DL883201`, and `9876500011` returning Asha R's full order history newest first; editing and sending replies on `T501` and `T502`; inspecting real Part B metrics in AI Evaluation screen.

---

## Phase 7: Testing, Documentation & Final Submission Packaging

**Objective**: Ensure every requirement, test suite, and submission artifact is rock-solid.

### Deliverables
1. **Automated Test Suites**:
   - `ai-service`: `pytest` (KB loading, Hinglish retrieval, medical safety guardrail, LLM skip router, cache invalidation, cost formula).
   - `backend`: `vitest` / `jest` + `supertest` (order search & newest-first sort, delay >7d flag, >1 open ticket flag, suggested replies for all 4 statuses, offer date-gating, auth middleware).
   - `frontend`: `vitest` + React Testing Library (OfferBanner date visibility logic, ProductDetail template rendering two JSON fixtures, TicketReplyEditor editing flow).
2. **Submission Documentation**:
   - `README.md`: <5-minute quickstart, architecture overview, authentic Part B benchmark table + cost formula, Part B Dubai multi-country design, Part A safe live release guide, Part C 1-lakh order indexing analysis, and "Next Week Roadmap".
   - `AI_NOTES.md`: Honest documentation of 3 real AI mistakes caught/fixed during implementation + 1 independent architectural decision made against AI's suggestion.
   - `/ai-logs`: Exported AI transcripts.
3. **Final Verification Checklist**:
   - Fresh clone test (run from `.env.example` in under 5 minutes).
   - Secret scan (`git diff` / `grep` confirming zero API keys committed).
   - Record 5-minute Loom walkthrough covering app demo, Part B results table, and 1 caught AI mistake.
