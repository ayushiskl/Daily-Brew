# Daily Brew — D2C Specialty Coffee Storefront & AI-Powered Support Platform

> **Tech Intern Take-Home Assignment — Complete Full-Stack Implementation (Parts A, B, and C)**  
> A premium D2C specialty coffee storefront paired with an internal AI-powered customer-support operations console built with **React + Vite + Tailwind CSS**, **Node.js + Express**, **MongoDB + Mongoose**, and a standalone **Python + FastAPI + Google Gemini** AI microservice.

---

## Quick Navigation for Reviewers

- [1. Project Overview](#1-project-overview) · [2. Problem Statement](#2-problem-statement) · [3. All Three Assignment Parts](#3-all-three-assignment-parts)
- [4. Key Features](#4-key-features) · [5. Technology Stack](#5-technology-stack) · [6. Architecture Diagram](#6-architecture-diagram) · [7. Folder Structure](#7-folder-structure)
- [8. Under-5-Minute Installation](#8-installation-instructions-under-5-minutes) · [9. Environment Setup](#9-environment-setup) · [10. Start All Three Services](#10-commands-to-start-all-three-services)
- [11. API Endpoint Documentation](#11-api-endpoint-documentation) · [12. Database Initialization](#12-database-initialization)
- [13. AI Baseline vs. Optimized Comparison](#13-ai-baseline-versus-optimized-comparison) · [14. Actual Measured Results](#14-actual-measured-results)
- [15. Live Application Screenshots](#15-screenshots) · [16. Testing Instructions](#16-testing-instructions)
- [17. AI Development Methodology](#17-ai-development-methodology) · [18. Known Limitations](#18-known-limitations) · [19. Future Improvements](#19-future-improvements-what-id-do-next-with-another-week)

---

## 1. Project Overview

**Daily Brew** is a fictional Indian D2C specialty coffee brand selling ready-to-drink cold brew packs, single-estate Chikmagalur Arabica coffee beans, and artisanal instant coffee. This repository implements **all three parts of the take-home assignment** across two connected web experiences:

1. **Customer-Facing Storefront (`/`)**: Warm coffee-inspired commerce experience (`#1E120C` espresso, `#FAF5EE` warm cream, `#C88A4B` caramel, `#E6D8C7` muted beige) featuring JSON-driven product pages, a date-gated promotional offer banner, brand story, interactive brewing ritual, and live KB-powered FAQs.
2. **Internal AI-Powered Support Console (`/admin/dashboard`)**: Operational dashboard combining **Brew Buddy AI** (with preserved baseline vs. optimized benchmarking) and the **"Where is my order?"** indexed search, anomaly flagging, and editable ticket-reply tool across 1,000 MongoDB orders.

---

## 2. Problem Statement

Growing D2C brands face three connected engineering challenges addressed directly by this project:

- **Storefront Maintainability (Part A)**: Hardcoding product copy and promo banner dates in frontend templates causes slow launches and expired promotions staying live. Product content must be JSON/API-driven, offers must hide automatically outside configured dates, and layouts must work seamlessly at `375px` mobile width.
- **AI Support Cost & Safety (Part B)**: Naive RAG assistants paste the entire knowledge base into every prompt on a large model, inflating token spend and latency while risking medical-safety or grounding failures on Hinglish, angry, or out-of-KB queries.
- **Support Team Efficiency at Scale (Part C)**: Support teams waste hours manually cross-referencing phones, order IDs, AWBs, delayed shipments (`>7 days`), and repeat tickets (`>1 open`) across spreadsheets that break down at 1 lakh (100,000) orders.

---

## 3. All Three Assignment Parts

### Part A — JSON-Driven Product Page Template & Date-Gated Offer Banner
- Canonical JSON products in `data/products/` (`classic-cold-brew.json` at **₹540 / ₹600 MRP**, `hazelnut-cold-brew.json` at **₹570 / ₹630 MRP**, plus Arabica beans and artisanal instant coffee) exposed via Express (`GET /api/products`, `GET /api/products/:slug`).
- Single reusable `ProductDetails.jsx` template renders all products dynamically with zero hardcoded product copy — editing a JSON file immediately updates rendered content.
- Configurable `data/offers.json` (`"Flat 15% OFF with code BREW15"`) evaluated timezone-safely (`Date.parse` UTC epoch comparison) so `OfferBanner.jsx` automatically disappears before `startDate`, after `endDate`, or when `isActive: false`.
- **Bonus — Safe Live Release & Rollback Plan**:
  1. **Preview**: Deploy storefront changes and updated `data/offers.json` / `data/products/*.json` to a staging preview URL (`vite build` + staging API) verified with Zod schema validation.
  2. **Automated & Mobile QA**: Run `npm --prefix client test` (OfferBanner 6-case boundary suite + multi-JSON ProductDetails tests), `npm --prefix server test`, and headless Chrome `375px` overflow + console checks.
  3. **Canary / Config Rollout**: Because offer visibility is config-driven (no frontend redeploy needed), schedule `startDate`/`endDate` ahead of time or toggle `isActive` behind a feature flag.
  4. **Fast Rollback / Undo**: Set `isActive: false` in `offers.json` (immediate hide), or revert the deployment release / commit tag (`git revert` / one-click platform rollback) within under 60 seconds.

### Part B — Brew Buddy AI Assistant & Honest Benchmark (Mandatory)
- **Knowledge Base (`ai-service/kb/`)**: Preserves exact starter entries `kb-001`–`kb-005` verbatim + 13 realistic entries (`kb-006`–`kb-018`) covering brewing, storage, caffeine, products, ingredients, offers, orders, delivery, returns, health-safety, and general support — validated via Pydantic with unsupported-medical-claim rejection.
- **Preserved Starter Baseline (`ai-service/baseline.py`)**: Retains the exact PDF starter structure (`load_kb()`, `SYSTEM_PROMPT`, `call_llm()`, `answer()`), sending the whole KB on every call without optimization.
- **Optimized Pipeline (`ai-service/optimized.py`)**: Separate module implementing Hinglish-aware normalization + Okapi BM25 top 2–3 retrieval (`app/retriever.py`), cleanly decoupled 7-category rules engine (`app/rules.py` — pregnancy, heart condition, medication, order-status zero-LLM skip, angry customer, off-topic skip, unknown/insufficient-KB guard), and small/large Gemini model routing.
- **Evaluation Harness (`ai-service/benchmark.py`)**: Runs the exact 15 curated questions (`ai-service/eval/questions.txt` + `eval/expected.md`) against both baseline and optimized, generating `results/baseline.json`, `results/optimized.json`, `results/comparison.json`, and `results/human_scorecard.md`.
- **Bonus — Dubai Multi-Country Expansion (Zero Copy-Paste)**:
  - Keep core coffee knowledge (`brewing`, `storage`, `caffeine`, `health-safety`) tagged `region: "GLOBAL"`, and add region-specific overrides (`region: "IN"` vs `region: "AE-DXB"`) for `orders`, `delivery`, `offers`, and `products` (AED pricing, 1–3 day UAE courier SLAs).
  - Store currency, shipping fees, support hours, and supported languages (`["en", "ar"]`) in a regional config file (`regions.json`), pass `region` and `locale` in `POST /api/v1/chat`, filter BM25 candidates by `entry.region in ("GLOBAL", req.region)`, and instruct the LLM to reply in the customer's language (English or Arabic) strictly grounded in those filtered entries.

### Part C — "Where Is My Order?" Internal Support Tool
- **Dataset (`scripts/generate_data.py`)**: Preserves starter `orders.csv` (`DB10231`–`DB10234`) and `tickets.csv` (`T501`–`T502`) verbatim and deterministically grows them to **1,000 orders** (`DB20001`–`DB20996` marked `isSynthetic: true`) and **60 tickets** (`T601`–`T658`), seeded idempotently into MongoDB (`Customer`, `Order`, `SupportTicket`).
- **Multi-Key Indexed Search**: Look up by Phone, Order ID, or AWB → resolves customer → returns **all of that customer's orders sorted newest first**.
- **Open Tickets & Editable Suggested Replies**: Joins every open ticket with customer details and latest order, generates editable replies tailored to `packed` / `shipped` (normal & `>7d` delayed) / `delivered` / `returned` / missing-order, includes one-click Copy Reply, and explicitly labels internal reply logging as a simulated internal action.
- **Dynamic Operational Flags**: Highlights orders shipped `> 7 days` ago still not delivered (live `new Date()` math, zero hardcoded dates) and customers with `> 1` open ticket.
- **1-Lakh (100,000) Orders Scaling Answer**: Yes — search stays fast ($O(\log N + k)$) via MongoDB B-tree indexes: `orderId` (unique), `awb` (sparse, skipping empty `packed` AWBs), `{ customerPhone: 1, createdAt: -1 }` (ESR compound index eliminating blocking sorts), `{ status: 1, createdAt: 1 }` (delayed shipment range scan), `{ createdAt: -1 }` (newest-first pagination), and `{ customerPhone: 1, status: 1 }` on `supporttickets`. Full `explain("executionStats")` proof and keyset pagination analysis are in [docs/order-scalability.md](docs/order-scalability.md).

---

## 4. Key Features

- **Storefront (6 Pages)**: Homepage (`/`), Product Listing (`/products`), Reusable Product Details (`/products/:slug`), Active Offers (`/offers`), About (`/about`), Live KB FAQ (`/faq`), plus interactive Brew Bag drawer and 7 bespoke local coffee photographs.
- **Internal Support Dashboard (6 Pages)**: Operations Overview (`/admin/dashboard`), Brew Buddy AI Console (`/admin/assistant` with `No LLM Call` & escalation indicators), Order Management (`/admin/orders` with debounced multi-key search), Support Tickets (`/admin/tickets`), AI Evaluation Dashboard (`/admin/evaluation`), and Products & Offers Manager (`/admin/products`).
- **Strict Security & Grounding**: Browser talks exclusively to Node Express; `GEMINI_API_KEY` stays strictly inside Python `ai-service`; FastAPI enforces constant-time `X-Internal-Service-Key` validation on `/api/v1/*`; medical safety guardrail (`kb-003`) prevents medical advice.

---

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend (`client/`)** | React 18, Vite 6, Tailwind CSS 3, React Router 7, Axios, Framer Motion, Lucide React, Vitest + React Testing Library |
| **Primary Backend (`server/`)** | Node.js 22 (ESM), Express 4, MongoDB + Mongoose 8, Zod, `csv-parse`, Helmet, CORS, `express-rate-limit`, `node:test` |
| **AI Microservice (`ai-service/`)** | Python 3.12, FastAPI, Uvicorn, Pydantic v2 (`pydantic-settings`), PyYAML, `google-genai`, Pytest |
| **Database** | MongoDB (local `mongodb://127.0.0.1:27017/daily_brew` with explicit B-tree indexes) |

---

## 6. Architecture Diagram

```text
React Frontend (Vite :5173) — Storefront (6 pages) + Admin Ops Console (6 pages)
        │
        │  HTTP / REST JSON (Browser talks ONLY to Node Express)
        ▼
Node.js + Express API (:5000) — Helmet, CORS, Rate Limiting, Zod Validation
        │
        ├──── MongoDB (:27017 / daily_brew)
        │       ├── products, offers (synced from data/*.json)
        │       ├── customers (unique phone index)
        │       ├── orders (unique orderId, sparse awb, phone+createdAt DESC, status+createdAt)
        │       └── supporttickets (unique ticketId, phone+status, status+createdAt DESC)
        │
        └──── Python FastAPI AI Service (:8000, X-Internal-Service-Key)
                ├── Knowledge Base (ai-service/kb/ — 18 validated YAML entries)
                ├── baseline.py (preserved untouched whole-KB baseline)
                ├── Hinglish-Aware BM25 Retriever (Top 2–3 entries)
                ├── Separate 7-Category Rules Engine (Safety, Skip-LLM, Off-Topic, Unknown)
                ├── Reusable Gemini Provider (google-genai SDK, timeout + backoff)
                └── benchmark.py (15-question comparison + human scorecard)
```

*(Detailed system design in [docs/architecture.md](docs/architecture.md) and UI specification in [docs/design.md](docs/design.md).)*

---

## 7. Folder Structure

```text
Daily-Brew/
├── AGENTS.md                   # Permanent AI engineering governance & guardrails
├── AI_NOTES.md                 # 3 real caught AI mistakes + independent decision
├── README.md                   # This file
├── .env.example                # Root environment reference
├── package.json                # Root orchestration scripts
├── ai-logs/                    # Genuine exported Antigravity session transcript (.jsonl + summary)
├── docs/                       # requirements, design, architecture, QA & compliance reports, screenshots/
├── data/
│   ├── products/               # classic-cold-brew.json, hazelnut-cold-brew.json, beans, instant
│   ├── offers.json             # Date-gated promotional offer rules
│   ├── orders.csv              # 4 starter rows + 996 synthetic rows (1,000 total)
│   ├── tickets.csv             # 2 starter rows + 58 synthetic rows (60 total)
│   └── dataset_manifest.json   # Starter vs. synthetic ID ranges
├── scripts/
│   └── generate_data.py        # Deterministic 1,000-order & 60-ticket generator
├── client/                     # React + Vite + Tailwind storefront & admin UI
├── server/                     # Node.js + Express + Mongoose primary API & seeders
└── ai-service/                 # Python + FastAPI + baseline.py + optimized.py + benchmark.py + kb/ + eval/ + results/
```

---

## 8. Installation Instructions (Under 5 Minutes)

**Prerequisites**: Node.js 20+, Python 3.11+, and MongoDB running locally on `127.0.0.1:27017`.

```powershell
# 1. Install server & client Node dependencies
cd server; npm install; cd ..
cd client; npm install; cd ..

# 2. Set up Python virtual environment and install AI service dependencies
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
```

---

## 9. Environment Setup

Create `.env` files from the provided `.env.example` templates (never commit `.env`):

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
Copy-Item ai-service\.env.example ai-service\.env
```

- **`server/.env`**: Uses `PORT=5000`, `MONGODB_URI=mongodb://127.0.0.1:27017/daily_brew`, `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173`, `AI_SERVICE_URL=http://127.0.0.1:8000`, `INTERNAL_SERVICE_KEY=dev-internal-key`.
- **`client/.env`**: Uses `VITE_API_BASE_URL=http://localhost:5000/api` (never put secrets in `VITE_*`).
- **`ai-service/.env`**: Set `GEMINI_API_KEY=<your-gemini-api-key>` to enable live Gemini completions and full 15-question token/cost benchmarks (deterministic rules & health/KB endpoints work even before adding a key).

---

## 10. Commands to Start All Three Services

Run in three terminals from the project root:

```powershell
# Terminal 1 — Python FastAPI AI Microservice (Port 8000, Swagger docs at /docs)
cd ai-service
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Terminal 2 — Node.js + Express Primary API (Port 5000)
cd server
npm run dev

# Terminal 3 — React + Vite Client (Port 5173)
cd client
npm run dev
```

Open **Storefront** at `http://localhost:5173` and **Internal Support Dashboard** at `http://localhost:5173/admin/dashboard`.

---

## 11. API Endpoint Documentation

### Express Primary API (`http://127.0.0.1:5000/api`)

| Method & Path | Description |
|---|---|
| `GET /api/health` | Express + MongoDB liveness & status |
| `GET /api/products` | List JSON-driven products (`?category=`, `?featured=true`) |
| `GET /api/products/:slug` | Fetch single product by slug (`classic-cold-brew`, `hazelnut-cold-brew`) |
| `GET /api/offers/active` | Active timezone-safe offer (`?asOf=ISO` supported for QA) |
| `GET /api/offers` | All offers with computed runtime status (`active`/`scheduled`/`expired`/`disabled`) |
| `GET /api/orders/search` | Search by `?phone=`, `?orderId=`, `?awb=`, or `?q=` → returns customer + ALL orders newest first |
| `GET /api/orders` | Paginated orders (`?status=`, `?delayedOnly=true`, `?page=`, `?limit=`) |
| `GET /api/orders/flagged/delayed` | Orders with `status="shipped"` created `> 7 days` ago |
| `GET /api/tickets` | Enriched tickets (`?status=open\|resolved\|all`, `?flaggedOnly=true`) with latest order, flags & editable suggested reply |
| `GET /api/tickets/:ticketId` | Single ticket detail with full order history & flags |
| `POST /api/tickets/:ticketId/reply` | Log edited simulated internal reply (`{ replyText, sentBy, resolve }`) |
| `GET /api/dashboard/overview` | Live MongoDB KPIs + order breakdown + flagged tickets + AI summary |
| `POST /api/ai/chat` | Proxy to FastAPI `/api/v1/chat` (`{ question, mode }`) |
| `GET /api/ai/knowledge-base` | Proxy to FastAPI `/api/v1/knowledge-base` |
| `GET /api/ai/evaluation` / `POST /api/ai/evaluate` | Fetch persisted benchmark report / trigger live evaluation |

### Standalone Python FastAPI Service (`http://127.0.0.1:8000`)
- `GET /health` · `POST /api/v1/chat` · `POST /api/v1/evaluate` · `GET /api/v1/metrics` · `GET /api/v1/knowledge-base` (Interactive Swagger UI at `http://127.0.0.1:8000/docs`; full spec in [docs/ai-service-api.md](docs/ai-service-api.md)).

---

## 12. Database Initialization

```powershell
# (Optional) Regenerate deterministic 1,000 orders & 60 tickets preserving starter rows
python scripts/generate_data.py

# Idempotently seed Products, Offers, Customers, Orders, Tickets & sync all MongoDB indexes
cd server
npm run seed

# (Optional) Inspect actual MongoDB explain("executionStats") query plans
node src/scripts/explainQueries.js
```

---

## 13. AI Baseline Versus Optimized Comparison

- **Baseline (`ai-service/baseline.py`)**: Pastes all 18 KB entries into every prompt and calls `gemini-2.5-flash` on all 15 questions.
- **Optimized (`ai-service/optimized.py`)**:
  1. **Skip-LLM Rules (`app/rules.py`)**: Deterministically handles personal order-status handovers, off-topic trivia, and out-of-KB location queries with `0` tokens and `< 5 ms` latency while excluding general shipping/return/cancellation policies from false positives.
  2. **Hinglish-Aware BM25 Top-K (`app/retriever.py`)**: Normalizes Hinglish phrases (e.g. `"kitne din chalega"`, `"ghar pe kaise banaye"`) and passes only the top 2–3 relevant KB chunks (~75–85% smaller context than pasting all 18 entries).
  3. **Model Routing**: Uses `gemini-2.5-flash-lite` (`$0.10/$0.40` per 1M) for routine single-topic KB lookups and `gemini-2.5-flash` (`$0.30/$2.50` per 1M) for medical safety (`kb-003` forced), angry customers, and Hinglish nuance.

**Cost Formula (Configurable in `ai-service/.env`)**:
```text
Cost per 1,000 questions (₹) = (1000 / N) * SUM_i [
    (input_tokens_i / 1,000,000) * input_usd_per_1m(model_i)
  + (output_tokens_i / 1,000,000) * output_usd_per_1m(model_i)
] * USD_TO_INR
```

---

## 14. Actual Measured Results

> **Strict Honesty Disclosure**: No benchmark numbers have been invented. Because `GEMINI_API_KEY` is not committed or configured in this environment yet, `benchmark.py` honestly reports `null` for provider-dependent token/cost/latency metrics while recording verified deterministic skip counts. To populate live Gemini numbers, add `GEMINI_API_KEY` to `ai-service/.env`, run `.\.venv\Scripts\python.exe benchmark.py` inside `ai-service/`, and manually score answers in `ai-service/results/human_scorecard.md`.

| Version | Avg Input Tokens | Avg Output Tokens | Est. Cost / 1,000 Qs (₹) | Avg Latency (s) | LLM Calls (of 15) | Good Answers (out of 15) |
|---|---:|---:|---:|---:|---:|---|
| **Baseline** (`baseline.py`) | `Unavailable (missing GEMINI_API_KEY)` | `Unavailable` | `Unavailable` | `Unavailable` | **15** | `PENDING HUMAN REVIEW` |
| **Optimized** (`optimized.py`) | `Unavailable (12/15 missing key; 3 skipped = 0 tok)` | `Unavailable` | `Unavailable` | `Unavailable` | **12** (**3 avoided**) | `PENDING HUMAN REVIEW` |

**Verified MongoDB Index Performance (`explain("executionStats")` on 1,000 seeded orders)**:
- `orderId` lookup (`DB10231`): `IXSCAN(orderId_1)` · `1` key / `1` doc examined · `0 ms`
- `awb` lookup (`DL883201`): `IXSCAN(awb_1)` · `1` key / `1` doc examined · `0 ms`
- Customer history sorted newest-first (`9876500011`): `IXSCAN(customerPhone_1_createdAt_-1)` · **no blocking `SORT`** · `2` keys / `2` docs · `0 ms`
- Delayed shipments (`shipped` & `> 7d`): `IXSCAN(status_1_createdAt_1)` · `69` keys / `69` docs · `0 ms`

---

## 15. Screenshots

All screenshots below were captured live from the running React + Express + MongoDB + FastAPI stack via headless Chrome:

| Storefront Homepage (`1440px`) | Classic Cold Brew Mobile (`375px`) |
|---|---|
| ![Daily Brew Homepage](docs/screenshots/01-storefront-home-1440.png) | ![Classic Cold Brew 375px](docs/screenshots/02-product-classic-375.png) |

| Internal Support Dashboard (`1440px`) | Order Search by AWB `DL883201` (`1440px`) |
|---|---|
| ![Admin Dashboard](docs/screenshots/03-admin-dashboard-1440.png) | ![Order Search](docs/screenshots/04-admin-orders-search-1440.png) |

| Support Tickets & Editable Suggested Reply (`1440px`) | AI Evaluation Dashboard (`1440px`) |
|---|---|
| ![Support Tickets](docs/screenshots/05-admin-tickets-1440.png) | ![AI Evaluation](docs/screenshots/06-admin-evaluation-1440.png) |

---

## 16. Testing Instructions

```powershell
# 1. Express + MongoDB Backend Tests (28/28 passing)
npm --prefix server test

# 2. Python FastAPI AI Microservice Tests (24/24 passing)
.\ai-service\.venv\Scripts\pytest.exe -c ai-service\pytest.ini ai-service\tests -v

# 3. React Client Unit & Component Tests (17/17 passing) + Production Build
npm --prefix client test
npm --prefix client run build
```

Full QA reports: [docs/part-a-testing.md](docs/part-a-testing.md) · [docs/backend-testing.md](docs/backend-testing.md) · [docs/frontend-testing.md](docs/frontend-testing.md) · [docs/integration-testing.md](docs/integration-testing.md) · [docs/final-compliance-report.md](docs/final-compliance-report.md).

---

## 17. AI Development Methodology

Built with **Google Antigravity** using a documentation-first, verification-driven loop:
1. Extracted PDF requirements into `docs/requirements.md`, `docs/design.md`, `docs/architecture.md`, `docs/implementation_plan.md`, and permanent guardrails in `AGENTS.md` prior to coding.
2. Implemented vertical slices incrementally with automated tests and live headless Chrome verification (`375px`, `768px`, `1440px`) catching real CORS, rate-limit, accessibility, and partial-benchmark issues.
3. Exported genuine raw session logs to [ai-logs/antigravity-session-2026-12-10.jsonl](ai-logs/antigravity-session-2026-12-10.jsonl) and documented real mistakes caught in [AI_NOTES.md](AI_NOTES.md).

---

## 18. Known Limitations

- **Live Gemini Run Pending Key**: `ai-service/.env` requires a real `GEMINI_API_KEY` to populate live token/cost/latency metrics for the 12 LLM-routed evaluation questions and manually complete `results/human_scorecard.md`.
- **Simulated Internal Support Replies**: Logging a reply on `/admin/tickets` persists to MongoDB internally only and does not connect to external WhatsApp Business or SMTP email gateways.
- **Admin Authentication**: To keep reviewer walkthroughs frictionless under 5 minutes, `/admin/*` endpoints currently run open locally; JWT RBAC (`bcryptjs` + bearer tokens) is architected in `docs/architecture.md` for production hardening.
- **No Response Caching Store Yet**: Deterministic rule skipping and top-K retrieval are active; Redis/LRU response caching keyed by `kb_version_hash` is next on the roadmap.

---

## 19. Future Improvements (What I'd Do Next With Another Week)

1. **Live Gemini Benchmark + Optional LLM-as-a-Judge**: Execute `benchmark.py` with a funded Gemini key, complete human grading in `human_scorecard.md`, and add an opt-in Gemini rubric judge alongside human scores.
2. **Semantic Response Cache + Hybrid Embeddings**: Add KB-versioned normalized response caching (`(norm_query, kb_version_hash)`) and multilingual embeddings for richer Hinglish/Arabic recall.
3. **JWT Admin Auth & Live Product/Offer Admin Editor**: Protect `/api/admin/*` with JWT + `bcryptjs` roles and enable direct CRUD editing of products and offer schedules from `/admin/products`.
4. **Keyset Pagination & Partial Delayed-Shipment Index**: Upgrade `GET /api/orders` to cursor pagination and convert `{ status: 1, createdAt: 1 }` to a partial index (`status: "shipped"`) for multi-lakh scale.
5. **Real WhatsApp/Email Webhook Integration**: Connect `POST /api/tickets/:id/reply` to an outbound messaging provider with delivery receipts and customer-facing Brew Buddy chat widget on the storefront.
