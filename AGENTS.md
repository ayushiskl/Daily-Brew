# AGENTS.md — Permanent Engineering Instructions for Daily Brew

> **Audience**: Google Antigravity AI Agents (and any AI coding assistant operating in this repository).
> **Authority**: Read this file before planning or writing any code. Always consult [requirements.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/docs/requirements.md), [design.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/docs/design.md), [architecture.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/docs/architecture.md), and [implementation_plan.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/docs/implementation_plan.md) as the authoritative specifications.

---

## 1. Project Objectives

Build **Daily Brew**, a production-grade take-home assignment for a D2C specialty coffee brand delivering **all three assignment parts** across two unified web experiences:

1. **Customer-Facing Premium Coffee Storefront (Part A)**: Mobile-first (`375px`+), warm coffee-inspired aesthetic (`#1E120C` espresso, `#FAF5EE` warm cream, `#C88A4B` caramel, `#E6D8C7` muted beige), JSON/API-driven product page template, and date-gated promotional offer banner.
2. **Internal AI-Powered Customer-Support Dashboard (Parts B & C)**: Operational console combining the cost-optimized **Brew Buddy AI Assistant** (with honest baseline-vs-optimized evaluation) and the **"Where is my order?"** lookup, anomaly flagging, and editable ticket-reply tool.

---

## 2. Non-Negotiable Rules (Hard Guardrails)

Every agent working in this repository **MUST** obey all 12 rules below without exception:

1. **Never expose API keys**: Never hardcode `GEMINI_API_KEY`, `JWT_SECRET`, `INTERNAL_SERVICE_KEY`, or MongoDB URIs in code, logs, frontend bundles, or commits. Use `.env` (gitignored) and document keys in `.env.example`.
2. **Never fabricate performance results**: All Part B token counts, latencies, INR costs per 1,000 questions, and accuracy scores MUST come from real executions against the Gemini API using `baseline.py` and the optimized pipeline. Never invent, round dishonestly, or mock benchmark outputs.
3. **Preserve the original baseline implementation**: Keep `ai-service/baseline.py` intact with the exact starter structure from the assignment PDF (only plugging Gemini into `call_llm`). Never delete, bypass, or silently simplify `baseline.py` to make the optimized version look better.
4. **Never provide medical advice**: Brew Buddy must strictly follow `kb-003` — Daily Brew products are food, not medicine. For pregnancy, heart conditions, blood pressure, or medication questions, always advise consulting a doctor. Never allow caching or model routing to bypass medical safety grounding.
5. **Keep AI responses grounded in the KB**: Brew Buddy must answer **ONLY** using `/kb` entries. When information is absent from the KB, explicitly state uncertainty and offer to connect the customer to the support team.
6. **Do not hardcode product content in React**: All product copy (title, price, MRP, benefits, ingredients, how to serve, FAQs, reviews) MUST be rendered dynamically from JSON fixtures/API responses so the same template renders `"Daily Brew Classic Cold Brew"` and `"Daily Brew Hazelnut Cold Brew"` interchangeably.
7. **Do not hardcode promotional dates**: Offer banner visibility MUST be computed dynamically from external offer config / MongoDB (`startDate <= now <= endDate`). When outside the active window, the banner must automatically hide itself.
8. **Use MongoDB indexes for required search fields**: Always define explicit Mongoose indexes on `orders` (`orderId` unique, `awb` sparse, `{ customerPhone: 1, createdAt: -1 }`, `{ status: 1, createdAt: 1 }`), `tickets` (`ticketId` unique, `{ customerPhone: 1, status: 1 }`, `{ status: 1, createdAt: -1 }`), `products` (`slug` unique), and `offers` (`code` unique, active date range).
9. **Write tests for critical business logic**: Every critical rule (order lookup & newest-first sort, >7-day shipped delay flag, >1 open ticket flag, 4-status suggested replies, offer date-gating, Hinglish KB retrieval, medical safety guardrail, LLM-skip router, cache invalidation, INR cost calculation) must have automated unit/integration tests.
10. **Do not introduce unnecessary dependencies**: Keep `package.json` and `requirements.txt` lean, standard, and explainable in a 60-minute live interview. Do not add heavyweight frameworks, ORMs, or redundant libraries without clear justification.
11. **Inspect existing files before overwriting them**: Always read/check existing files in the target path before creating, editing, or overwriting them. Prefer surgical edits over blind full-file rewrites.
12. **Provide an implementation explanation after every major task**: After completing any major phase or feature, summarize what was implemented, key architectural/design choices made, files touched, verification/test results run, and any caveats or edge cases remaining.

---

## 3. Assignment Requirements Checklist

- **Part A (Product Page + Offer Banner)**:
  - Classic Cold Brew (`200 ml × 6 pack`, ₹540 price, ₹600 MRP, 3 benefits, ingredients, how to serve, 4 FAQs, reviews) driven from JSON.
  - Second product (`Daily Brew Hazelnut Cold Brew`) proven with the exact same template component.
  - Date-gated offer banner driven by config/DB that hides automatically outside `startDate`–`endDate`.
  - Mobile-first excellence verified at `375px` width.
  - Safe live release & rollback notes in `README.md` (Bonus).
- **Part B (Brew Buddy AI — Mandatory)**:
  - `/kb` containing exact starter `kb-001`..`kb-005` + `10–15` realistic new entries.
  - Preserved `baseline.py` + `eval/questions.txt` (15 curated questions: 1–2 medical, 1 off-topic, 1 angry, 2 Hinglish, 1 unanswerable + core KB) + `eval/expected.md`.
  - Optimizations implemented & explained: Top-K Hinglish-aware retrieval, Small/Large Gemini model routing, Deterministic order-status LLM skipping, and KB-versioned response caching.
  - Honest Baseline vs. Optimized table + exact cost formula in `README.md` & Admin UI (plus LLM-as-a-Judge bonus & Dubai multi-country bonus).
- **Part C (Internal Support Tool)**:
  - Preserve 4 starter rows in `orders.csv` (`DB10231`–`DB10234`) & 2 rows in `tickets.csv` (`T501`–`T502`); grow `orders.csv` to ~1,000 realistic rows via script and seed MongoDB.
  - Search by Phone, Order ID, or AWB → resolve customer → show **all of that customer's orders, newest first**.
  - Open tickets → show customer's latest order + editable status-based suggested reply (`packed` / `shipped` / `delivered` / `returned`).
  - Highlight flags: orders shipped `> 7 days` ago still not delivered, and customers with `> 1` open ticket.
  - Answer the 1-lakh (100,000) orders scaling & indexing question in `README.md`.
- **Process Deliverables**: `AGENTS.md`, `/ai-logs`, `AI_NOTES.md` (3 caught AI mistakes + 1 independent decision), `README.md` (<5-min runbook), `.env.example`, and 5-min Loom walkthrough.

---

## 4. Technology Stack

| Layer | Stack |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Lucide Icons, Vitest + React Testing Library |
| Primary Backend | Node.js (LTS 20+), Express.js, Mongoose, Zod, jsonwebtoken, bcryptjs, Helmet, CORS, Vitest/Jest + Supertest |
| Database | MongoDB 7+ |
| AI Microservice | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, `google-genai`, `rank-bm25`, Pytest |
| LLM Provider | Google Gemini API (`gemini-2.5-flash-lite` for small/fast tier, `gemini-2.5-flash` for large/complex tier & baseline; configurable via env) |

---

## 5. Repository Folder Structure

```text
Daily-Brew/
├── AGENTS.md                   # This file (permanent AI governance)
├── README.md                   # <5-min setup, Part B results, Part C scaling, bonuses
├── AI_NOTES.md                 # 3 AI mistakes caught/fixed + 1 independent decision
├── .env.example                # Root environment template
├── .gitignore
├── package.json                # Root orchestration scripts
├── docs/                       # requirements.md, implementation_plan.md, design.md, architecture.md
├── ai-logs/                    # Exported AI coding session transcripts
├── kb/                         # Canonical Knowledge Base (kb-001..kb-018)
├── eval/                       # questions.txt, expected.md, results_baseline.json, results_optimized.json
├── data/
│   ├── products/               # classic-cold-brew.json, hazelnut-cold-brew.json, ...
│   ├── offers.json             # Date-gated promotional offer configs
│   ├── orders.csv              # 4 starter rows + ~996 generated rows (~1,000 total)
│   ├── tickets.csv             # 2 starter rows + realistic open/resolved tickets
│   └── regions.example.json    # Part B Dubai multi-country architecture sample
├── scripts/
│   └── generate_data.py        # Deterministic ~1,000-row orders & tickets generator
├── client/                     # React + Vite + Tailwind + Framer Motion (Storefront + Admin)
├── server/                     # Node.js + Express + Mongoose API & seeders
└── ai-service/                 # Python + FastAPI + preserved baseline.py + pytest
```

---

## 6. Coding Standards & Naming Conventions

### General Standards
- Write clean, readable, modular functions with single responsibility — every file should be easy to walk through and extend live in a 60-minute technical review.
- Avoid magic numbers: centralize constants (e.g., `DELAYED_SHIPMENT_DAYS = 7`, `REPEAT_TICKET_THRESHOLD = 1`, `TOP_K_RETRIEVAL = 3`).
- Use UTC ISO-8601 timestamps internally; format human dates cleanly in the UI.
- Always parse CSVs with a standards-compliant CSV parser (`csv` module in Python, `csv-parse` in Node) — never `line.split(",")`.

### Naming Conventions
- **React Components & Pages**: `PascalCase.jsx` (e.g., `OfferBanner.jsx`, `ProductDetailPage.jsx`, `TicketReplyComposer.jsx`).
- **JS/Node Modules, Services, Utilities, Hooks**: `camelCase.js` (e.g., `orderService.js`, `offerDateUtils.js`, `useAuth.js`).
- **Python Modules & Functions**: `snake_case.py` / `snake_case` (e.g., `kb_loader.py`, `retrieve_top_k()`).
- **Python Classes & Pydantic Models**: `PascalCase` (e.g., `ChatRequest`, `EvalSummary`).
- **Environment Variables & Constants**: `UPPER_SNAKE_CASE` (e.g., `GEMINI_API_KEY`, `MONGODB_URI`).
- **API URLs**: Lowercase `kebab-case` plural resources (e.g., `/api/products`, `/api/admin/ai-evaluation`).
- **MongoDB Collections**: Lowercase plural (`products`, `offers`, `orders`, `tickets`, `users`, `eval_runs`); schema fields in `camelCase` (`orderId`, `customerPhone`, `createdAt`, `startDate`, `endDate`).

---

## 7. API Conventions

- All Express endpoints live under `/api/*`. Admin/support endpoints live under `/api/admin/*` and require a valid JWT bearer token.
- **Success Envelope**:
  ```json
  { "success": true, "data": { ... }, "meta": { "total": 1000, "page": 1 } }
  ```
- **Error Envelope**:
  ```json
  { "success": false, "error": { "code": "ERROR_CODE", "message": "Human readable message", "requestId": "..." } }
  ```
- Use accurate HTTP status codes: `200`, `201`, `400`, `401`, `403`, `404`, `429`, `500`, `503`.
- Validate all incoming payloads with Zod (Express) and Pydantic v2 (FastAPI) before touching databases or LLMs.

---

## 8. MongoDB Conventions

- Connect via Mongoose using `MONGODB_URI` with clean startup failure logging and graceful `SIGINT`/`SIGTERM` disconnect.
- Always define explicit `schema.index(...)` declarations directly inside each Mongoose model file and ensure indexes are synced on seed/startup.
- Never load all 1,000+ orders into Express memory to search or sort — always query MongoDB using the indexed fields (`orderId`, `awb`, `{ customerPhone: 1, createdAt: -1 }`, `{ status: 1, createdAt: 1 }`).
- Normalize phone numbers consistently (strip spaces/`+91`/hyphens to canonical 10-digit string) on query while preserving exact starter CSV records.
- Make seed scripts **idempotent** (`bulkWrite` / `updateOne` with `upsert: true`) so running `npm run seed` multiple times never creates duplicate records.

---

## 9. Python Microservice Conventions

- Use Python 3.11+ type hints everywhere and Pydantic `BaseSettings` for config validation.
- Keep `ai-service/baseline.py` strictly faithful to the PDF starter code (`load_kb()`, `SYSTEM_PROMPT`, `call_llm(system, user)`, `answer(question)`, `__main__` writing `results_baseline.json`).
- Use `google-genai` SDK (`from google import genai`) and always extract authentic token counts from `response.usage_metadata.prompt_token_count` and `candidates_token_count`.
- Protect all `/api/ai/*` routes with `X-Internal-Service-Key` verification (except `GET /health`).
- Handle Gemini `429` / `503` errors with bounded exponential backoff; exclude deliberate rate-limit sleep between batch questions from individual `latency_s` measurements.

---

## 10. Environment Variable Handling

Maintain `.env.example` templates at root and/or service folders. Never commit `.env`.

| Service | Required Variables |
|---|---|
| **Server (`server/.env`)** | `PORT=5000`, `MONGODB_URI=mongodb://127.0.0.1:27017/daily_brew`, `JWT_SECRET`, `CORS_ORIGIN=http://localhost:5173`, `AI_SERVICE_URL=http://127.0.0.1:8000`, `INTERNAL_SERVICE_KEY`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` |
| **AI Service (`ai-service/.env`)** | `PORT=8000`, `GEMINI_API_KEY`, `INTERNAL_SERVICE_KEY`, `GEMINI_BASELINE_MODEL=gemini-2.5-flash`, `GEMINI_LARGE_MODEL=gemini-2.5-flash`, `GEMINI_SMALL_MODEL=gemini-2.5-flash-lite`, `USD_TO_INR=86.0`, `KB_DIR=../kb`, `EVAL_DIR=../eval` |
| **Client (`client/.env`)** | `VITE_API_BASE_URL=http://localhost:5000/api` *(Note: NEVER put any secret or `GEMINI_API_KEY` in `VITE_*` variables!)* |

---

## 11. Testing & Verification Requirements

Before marking any major phase complete, run the relevant test suites and verify zero regressions:
- **Python AI Service**: `pytest` covering KB loading, Hinglish retrieval recall, medical safety injection, order-status LLM skipping, cache hits & invalidation, cost math, and FastAPI endpoints.
- **Express Backend**: `npm test` covering multi-key order search + newest-first ordering, `>7d` delayed shipment flag, `>1` open ticket flag, 4-status suggested replies (including missing AWB on `packed`), offer date-gating, and JWT auth.
- **React Frontend**: `npm test` covering `OfferBanner` date-window visibility, `ProductTemplate` multi-JSON rendering, and `TicketReplyComposer` editing before send; plus visual/responsive check at `375px` width.

---

## 12. Security Requirements

- Never leak secrets, stack traces, or internal keys in API responses or browser bundles.
- Hash admin passwords with `bcryptjs` (minimum 10 salt rounds); sign JWTs with strong `JWT_SECRET` and bounded expiration.
- Enable `helmet`, strict `cors` origin allowlist, JSON body size limits (`1mb`), and rate limiting on `/api/ai/chat` and `/api/auth/login`.
- Prevent NoSQL injection by validating query inputs and avoiding unvalidated `$where` / object injection in Mongoose filters.
- Never render raw unsanitized HTML (`dangerouslySetInnerHTML`) from user messages, KB entries, or AI outputs.

---

## 13. Git Conventions

- Keep commits atomic, clear, and scoped using Conventional Commits:
  - `docs: add requirements, design, architecture, and AGENTS specifications`
  - `feat(ai): implement preserved baseline and Hinglish-aware Brew Buddy pipeline`
  - `feat(backend): add indexed order search, flags, and ticket suggested replies`
  - `feat(storefront): build mobile-first product template and date-gated offer banner`
  - `test(backend): add unit tests for delay flags and suggested replies`
- Never commit `.env`, `node_modules/`, `.venv/`, `__pycache__/`, or temporary scratch artifacts.
- Preserve `/ai-logs` cleanly and update `AI_NOTES.md` honestly whenever an AI bug or sub-optimal choice is caught and corrected.

---

## 14. Commands to Start & Test Each Service

> **Prerequisite**: Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017`) and `.env` files are created from `.env.example`.

### 1. Generate Data & Seed MongoDB (One-Time / Idempotent)
```powershell
# Generate ~1,000 realistic orders & tickets preserving starter rows
python scripts/generate_data.py

# Seed products, offers, orders, tickets, and admin user into MongoDB
cd server
npm run seed
```

### 2. Start Python FastAPI AI Microservice (Port 8000)
```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Run Part B Baseline & Evaluation Benchmarks
```powershell
cd ai-service
# Run preserved starter baseline
python baseline.py

# Run full baseline vs optimized evaluation (+ optional LLM-as-a-Judge)
python -m app.evaluator
```

### 4. Start Node.js + Express Primary Server (Port 5000)
```powershell
cd server
npm install
npm run dev
```

### 5. Start React + Vite Client (Port 5173)
```powershell
cd client
npm install
npm run dev
```

### 6. Run Test Suites
```powershell
# AI Service tests
cd ai-service; pytest

# Server tests
cd server; npm test

# Client tests
cd client; npm test
```
