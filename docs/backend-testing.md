# Daily Brew — Senior Backend QA Testing Report (`docs/backend-testing.md`)

> **Reviewed Scope**: Node.js + Express Primary API (`server/`), MongoDB + Mongoose Schemas/Indexes, and Python + FastAPI AI Microservice (`ai-service/`) across **Parts A, B, and C**.  
> **Test Execution Date**: 2026-12-11  
> **Policy**: Every result reported below comes directly from actual executed automated test suites and live database/HTTP probes — zero fabricated numbers.

---

## 1. Issues Discovered & Fixed During Backend QA

| # | Severity | Component | Defect Found | Fix Implemented | Verification |
|---|---|---|---|---|---|
| 1 | Medium | `server/src/utils/offerDateUtils.js` | `getOfferLifecycleStatus()` did not check `endMs < startMs` before `nowMs < startMs`, causing an inverted date range (`endDate < startDate`) to report `"scheduled"` instead of `"invalid"`. | Added explicit `if (endMs < startMs) return "invalid";` guard before date-window comparisons. | Verified in `server/src/qa_backend.test.js` (`marks inverted offer date range as invalid and inactive`). |
| 2 | Medium | `server/src/routes/orderRoutes.js` + `AdminOrdersPage.jsx` | `GET /api/orders/search?phone=abcdefghij` passed `min(7)` string validation without checking digit count; meanwhile typing 2–6 digits in Phone mode fired premature `400 VALIDATION_ERROR` responses. | Added `.refine((v) => v.replace(/\D/g, "").length >= 10)` to `orderRoutes.js` and synchronized `AdminOrdersPage.jsx` debounced search threshold with inline hint text. | Verified `400 VALIDATION_ERROR` on non-numeric phone in `qa_backend.test.js`. |
| 3 | Low | `ai-service/app/rules.py` | Personal tracking patterns matched `"track my order"` and `"order status"`, but missed `"track my shipment"` and `"status of my parcel"`, unnecessarily routing them to the LLM. | Expanded regex to cover `(order\|shipment\|package\|parcel\|delivery)` while preserving policy exclusions (`cancel my order`, `refund policy`, `how many days does shipping take`). | Verified in `ai-service/tests/test_qa_backend.py`. |

---

## 2. Actual Executed Test Results

### 2.1 Node.js + Express + MongoDB Test Suite (`npm --prefix server test`)

**Command**: `npm --prefix server test` (`node --test`)  
**Result**: **9/9 suites passed · 28/28 tests passed · 0 failed** (duration: `2108.3 ms`)

| Suite | Tests | Status | Verified Coverage |
|---|---:|---|---|
| Express server health & error envelope (`app.test.js`) | 2 | **PASS** | `GET /api/health` (`200 OK`), unknown route `404 ROUTE_NOT_FOUND` envelope |
| Part A — Timezone-safe offer date-gating (`partA.test.js`) | 6 | **PASS** | Before start, exact IST↔UTC start boundary, during window, exact end boundary, after end, disabled offer (`isActive: false`) |
| Part A — Product JSON loading & dynamic updates (`partA.test.js`) | 1 | **PASS** | Live JSON file edits immediately reflect on next `getProductBySlug()` call without server restart |
| Part A — Express Products & Offers HTTP APIs (`partA.test.js`) | 4 | **PASS** | Classic Cold Brew (`₹540`/`₹600`, 3 benefits, ingredients, serving, 4 FAQs, reviews), Hazelnut Cold Brew separate JSON, `404 PRODUCT_NOT_FOUND`, `/api/offers/active` date gating |
| Part C — CSV Parsing & Invalid/Duplicate Handling (`partC.test.js`) | 2 | **PASS** | Quoted CSV messages with commas, empty `packed` courier/AWB (`,,`), duplicate `order_id` skipping, invalid row resilience |
| Part C — Delay (`>7d`) & Repeat Ticket (`>1`) Rules (`partC.test.js`) | 3 | **PASS** | Exact `6d 23h 59m 59s` (`false`), exact `7.0d` (`false`), `7d + 1s` (`true`); never flags `delivered`/`packed`/`returned`; repeat ticket strictly `> 1`; `+91` phone normalization |
| Part C — Suggested Reply Generator (`partC.test.js`) | 3 | **PASS** | `packed` (missing courier/AWB with zero `"null"`/`"undefined"`), `shipped` recent vs `>7d` delayed escalation, `delivered`, `returned`, missing-order fallback |
| Part C — MongoDB Indexes, Search & Ticket APIs (`partC.test.js`) | 3 | **PASS** | Verified all 10 indexes across `customers`, `orders`, `supporttickets`; duplicate `orderId` rejected with `E11000`; Phone/Order ID/AWB searches return ALL customer orders newest first; `T501`/`T502`/no-order `9876999999` enrichment; editable reply persistence |
| Backend QA — Edge cases (`qa_backend.test.js`) | 4 | **PASS** | Inverted offer range marked `invalid`, non-numeric phone `400 VALIDATION_ERROR`, `/api/dashboard/overview` real MongoDB counts (`1000` orders summing across 4 statuses), `/api/ai/evaluation` real persisted rows (`15`) + clean `503 AI_SERVICE_UNAVAILABLE` when FastAPI is offline |

---

### 2.2 Python FastAPI AI Microservice Test Suite (`pytest`)

**Command**: `.\ai-service\.venv\Scripts\pytest.exe -c ai-service\pytest.ini ai-service\tests -v`  
**Result**: **23/23 tests passed · 0 failed** (duration: `1.34 s`)

| Test Module | Tests | Status | Verified Coverage |
|---|---:|---|---|
| `test_kb_loader.py` | 3 | **PASS** | Loads all 18 YAML entries, preserves exact 5 starter entries (`kb-001`–`kb-005`), covers all 11 topics, rejects unsupported medical claims & duplicate IDs |
| `test_retriever.py` | 3 | **PASS** | Hinglish normalization (`kitne din chalega`, `ghar pe kaise banaye`), BM25 top-K recall on English & Hinglish, never passes full 18-entry KB |
| `test_rules.py` | 6 | **PASS** | Pregnancy/heart/medication rules, order-status LLM skip with zero false positives on policy queries, angry customer de-escalation, off-topic redirect, unknown/out-of-KB guard (Goa café & nonsense), post-LLM medical safety enforcement |
| `test_optimized_and_benchmark.py` | 4 | **PASS** | Baseline sends entire KB (`kb-001`..`kb-018`); optimized sends only top 2–3 entries and skips LLM on order status (`0` tokens); benchmark honestly reports missing provider measurements (`null`) & `pending_human_review`; computes accurate >50% token & cost reduction with usage-returning provider |
| `test_qa_backend.py` | 2 | **PASS** | Exact INR cost formula (`$0.30/$2.50` & `$0.10/$0.40` × `₹86` = `₹47.30` / `₹12.04`, `None` on missing usage), expanded shipment/parcel tracking patterns & cancellation/refund policy exclusions |
| `test_api_v1.py` & `test_health.py` | 5 | **PASS** | `GET /health` (zero secret leakage), `GET /api/v1/knowledge-base`, `POST /api/v1/chat` (`llm_called=false` on order status & off-topic, `422` validation envelope), `GET /api/v1/metrics` |

---

### 2.3 Honest Status of Live Gemini Token Usage

- **Current Environment**: `ai-service/.env` does **not** currently have a real `GEMINI_API_KEY` configured.
- **Measured Behavior**: Running `python benchmark.py` confirmed:
  - Baseline: `15/15` LLM calls attempted → `missing_measurements_count: 15`, `avg_input_tokens: null`, `cost_per_1000_questions_inr: null`.
  - Optimized: `3/15` questions (`Q11` off-topic, `Q12` angry order status, `Q15` unknown Goa café) answered deterministically with `llm_called: false`, `input_tokens: 0`, `output_tokens: 0`; remaining `12/15` honestly reported `provider_unavailable` with `null` aggregate averages (zero fabricated numbers).
- **Action to Populate Live Gemini Benchmarks**: Copy `ai-service/.env.example` to `ai-service/.env`, set a real `GEMINI_API_KEY`, run `python benchmark.py` inside `ai-service/`, and manually grade the 15 baseline + 15 optimized responses in `ai-service/results/human_scorecard.md`.
