# Daily Brew — End-to-End Integration Testing Report (`docs/integration-testing.md`)

> **Architecture Verified**:
> ```text
> React Frontend (Vite :5173)
>       │  REST JSON over HTTP
>       ▼
> Express Backend (Node :5000)
>       ├── MongoDB (daily_brew :27017) — 272 customers, 1,000 orders, 60 tickets, 4 products, 4 offers
>       └── Python FastAPI AI Microservice (:8000) — 18 KB entries, BM25 + Rules + Baseline + Benchmark
>                 └── Google Gemini Provider (google-genai SDK, configured via ai-service/.env)
> ```
> **Execution Date**: 2026-12-11  
> **Verification Method**: Live headless Chrome browser executing real user clicks/navigation against all 3 running services simultaneously, complemented by automated HTTP/DB integration suites.

---

## 1. End-to-End Integration Checklist (All 9 Required Checks)

| # | Integration Requirement | Status | Observed Live Evidence |
|---|---|---|---|
| 1 | **Products load from the backend** | **PASS** | Navigating to `/products/classic-cold-brew` hydrated `Daily Brew Classic Cold Brew`, `₹540`, `₹600` (`10% OFF`) from `GET /api/products/classic-cold-brew`; clicking the Hazelnut switcher loaded `Daily Brew Hazelnut Cold Brew`, `₹570` from `GET /api/products/hazelnut-cold-brew` via the same component. |
| 2 | **Offers display only within valid dates** | **PASS** | `GET /api/offers/active` returned `BREW15` (`Flat 15% OFF with code BREW15`) inside `2026-12-01..2026-12-31+05:30` (`offerVisible: true` in Chrome), and returned `offer: null` before start (`2026-11-30T18:29:59Z`) and after all active campaigns (`2027-01-16T00:00:00Z`). |
| 3 | **Brew Buddy answers through the AI service (React → Express → FastAPI)** | **PASS** | Clicking `"Where is my order DB10231?"` in `/admin/assistant` invoked `POST /api/ai/chat` on Express → proxied to `POST /api/v1/chat` on FastAPI (`200 OK` in `20.3ms`) → returned deterministic handover (`noLlmBadge: true`, `hasEscalated: true`, `hasHandoverCopy: true`) with zero API keys exposed to the browser. |
| 4 | **Retrieved KB references are correct** | **PASS** | Order-status chat returned `kb-004` (`hasKb004: true`) and loaded all 18 validated entries through `GET /api/ai/knowledge-base` (`200 OK`) for both `/faq` and `/admin/assistant` KB snippet inspection. Automated retriever tests verified English + Hinglish recall (`kb-001`, `kb-002`, `kb-003`, `kb-005`, `kb-006`, `kb-009`). |
| 5 | **AI measurements are displayed accurately** | **PASS** | `/admin/evaluation` fetched real persisted results via `GET /api/ai/evaluation` (`perQuestion: 15`, `hasAvoidedCalls: true` showing `3 / 15` avoided, `hasPendingHumanReview: true`, `hasTransparencyNote: true` honestly flagging missing live `GEMINI_API_KEY` rather than inventing placeholder token/cost metrics). |
| 6 | **Orders can be searched (Phone, Order ID, AWB)** | **PASS** | Opening `/admin/orders?q=DL883201` (AWB search) resolved customer `Asha R` (`matchedViaAwb: true`) and rendered **both** of her orders in exact newest-first table order: row 1 = `DB10233` (`firstRowIsDB10233: true`), row 2 = `DB10231` (`secondRowIsDB10231: true`). Phone and Order ID searches also passed full API integration tests. |
| 7 | **Support tickets display the latest order** | **PASS** | Opening `/admin/tickets?ticketId=T501` displayed `Asha R`, her latest order `DB10233` (`hasLatestOrderDB10233: true`, status `packed`), a pre-filled 428-character editable suggested reply (`suggestedReplyLength: 428`), and the explicit `Internal Simulation Notice` disclaimer (`hasSimulationNotice: true`). |
| 8 | **Delayed shipment flags work (`> 7 days` shipped, not delivered)** | **PASS** | Live MongoDB overview returned `69` delayed shipments (`68` synthetic + starter `DB10231`); both `/admin/orders?q=DL883201` (`hasDelayedBadge: true`) and `/admin/tickets?ticketId=T501` (`hasDelayedWarning: true`) highlighted the delayed shipment warning dynamically using current date calculations. |
| 9 | **Multiple open ticket flags work (`> 1` open ticket)** | **PASS** | Live MongoDB overview flagged `10` customers with `> 1` open ticket; `/admin/tickets?ticketId=T501` displayed the red `Multiple Open Tickets Warning` banner (`hasMultipleTicketWarning: true`) for Asha R (`T501` + `T601`). |

---

## 2. Integration Errors Fixed

1. **Cross-Origin Localhost vs `127.0.0.1` Block**: Fixed `CORS_ORIGIN` default in Express (`http://localhost:5173,http://127.0.0.1:5173`) so browser requests from Vite succeed regardless of whether opened via `localhost` or `127.0.0.1`.
2. **Express Rate-Limiter Contention**: Tuned general dev API rate limit (`600/min`) separately from `POST /api/ai/chat` (`30/min`) so rapid multi-tab Admin browsing never triggers false `429` failures.
3. **LLM Provider Integration Note**: The Express → FastAPI → `google-genai` pipeline is wired end to end with timeout handling, retry backoff, and structured error envelopes. Live Gemini completions and full 15-question provider token/cost measurements activate immediately once a valid `GEMINI_API_KEY` is added to `ai-service/.env` and `benchmark.py` (or `POST /api/ai/evaluate`) is executed.

---

## 3. Consolidated Automated Test Totals Across the Entire Repository

| Layer | Command | Suites / Files | Passed | Failed |
|---|---|---|---:|---:|
| **Express + MongoDB Backend** | `npm --prefix server test` | 9 suites | **28** | **0** |
| **Python FastAPI AI Service** | `pytest -c ai-service/pytest.ini ai-service/tests` | 6 files | **23** | **0** |
| **React Frontend (Vitest + RTL)** | `npm --prefix client test` | 4 files | **17** | **0** |
| **Live Headless Chrome QA (`375px`/`768px`/`1440px`)** | `browser_qa.mjs` (39 checks + 5 E2E flows) | 39 checks + 5 flows | **44** | **0** |
| **Total Verified Automated Checks** | — | — | **112** | **0** |
