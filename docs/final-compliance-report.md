# Daily Brew — Final Assignment Compliance Report (`docs/final-compliance-report.md`)

> **Audit Basis**: Original *Tech Intern: Take-home Assignment* PDF (7 pages).  
> **Audit Date**: 2026-12-11  
> **Strict Honesty Rule**: Incomplete or user-pending deliverables are explicitly marked **`INCOMPLETE`** or **`PARTIAL`** — never marked complete prematurely.

---

## 1. Requirement-by-Requirement Audit Table

### Process & Submission Deliverables

| Requirement | Assignment Part | Implementation File | Verification Method | Status | Evidence |
|---|---|---|---|---|---|
| `AGENTS.md` (or `CLAUDE.md`) at repo root with structure, conventions, commands, guardrails | Process (Mandatory) | `AGENTS.md` | File inspection & rule enforcement check | **COMPLETE** | Present at project root with 12 guardrails, stack, structure, conventions, and run commands. |
| `/ai-logs` folder with real exported AI transcripts | Process (Mandatory) | `ai-logs/antigravity-session-2026-12-10.jsonl`, `ai-logs/session-summary.md` | Raw JSONL export + secret scan | **COMPLETE** | Genuine 608-event Antigravity transcript exported verbatim; `SECRET_SCAN_MATCHES: 0`. |
| `AI_NOTES.md` with 3 real AI mistakes caught/fixed + 1 personal decision against AI | Process (Mandatory) | `AI_NOTES.md` | Transcript cross-check | **PARTIAL** | All **3 genuine AI mistakes** are complete with log evidence; **Section 2 (1 personal decision & "why")** intentionally awaits user confirmation so rationale is not invented. |
| `README.md` (<5 min setup, results, scaling, next week) | Process (Mandatory) | `README.md` | Content & command walkthrough audit | **PARTIAL** | All 19 sections, <5 min setup, live screenshots, 1-lakh scaling, Dubai & safe-release bonuses complete; Part B table awaits live `GEMINI_API_KEY` numbers + human grades. |
| Keep API keys out of repo + `.env.example` | Process (Mandatory) | `.env.example`, `client/.env.example`, `server/.env.example`, `ai-service/.env.example`, `.gitignore` | Automated secret regex scan | **COMPLETE** | `SECRET_SCAN_MATCHES: 0`; `.env` gitignored everywhere. |
| 5-minute Loom / screen recording walkthrough (demo, Part B table, 1 caught AI mistake) | Submission (Mandatory) | N/A (external video link) | User action required | **INCOMPLETE** | Requires user to record 5-min video after running live Gemini benchmark. |
| Public or shared GitHub repo push | Submission (Mandatory) | Git remote `origin` (`https://github.com/ayushiskl/Daily-Brew.git`) | User action required | **INCOMPLETE** | Local workspace ready; user requested no AI commits/pushes (`403` earlier due to Windows Git credential account `amnskl` vs `ayushiskl`). |

---

### Part A — Product Page Template & Offer Banner

| Requirement | Assignment Part | Implementation File | Verification Method | Status | Evidence |
|---|---|---|---|---|---|
| Product 1: `"Daily Brew Classic Cold Brew, 200 ml × 6 pack"`, ₹540 price, ₹600 MRP | Part A | `data/products/classic-cold-brew.json` | `server/src/partA.test.js`, `ProductDetails.test.jsx`, headless Chrome | **COMPLETE** | Verified `price: 540`, `mrp: 600`, `discount: 10%` in JSON, API, Vitest, and Chrome screenshot `02-product-classic-375.png`. |
| 3 benefits, ingredients, how to serve, 4 FAQs, reviews block | Part A | `data/products/classic-cold-brew.json`, `client/src/components/storefront/ProductDetails.jsx` | Vitest DOM counts + Express API test | **COMPLETE** | Automated assertions verify `benefits.length === 3`, `ingredients`, `howToServe`, `faqs.length === 4`, and verified `reviews[]`. |
| JSON-driven (zero hardcoding) + second product (`Hazelnut Cold Brew`) rendered by same template | Part A | `data/products/hazelnut-cold-brew.json`, `server/src/services/productService.js`, `client/src/components/storefront/ProductDetails.jsx` | Vitest multi-JSON test + live temp-JSON mutation test + Chrome switcher | **COMPLETE** | Both products render via identical `ProductDetails.jsx`; live JSON edit test confirms immediate API updates. |
| Config-driven offer banner (`offers.json`) that hides automatically outside `startDate`–`endDate` | Part A | `data/offers.json`, `server/src/utils/offerDateUtils.js`, `client/src/components/storefront/OfferBanner.jsx` | 12 unit/DOM tests (before/on start, during, on/after end, disabled, inverted range) | **COMPLETE** | Timezone-safe UTC epoch gating verified across all 6 boundary cases on both Server and Client; zero hardcoded dates in React. |
| Mobile-first layout at `375px` width | Part A | `client/src/components/storefront/ProductDetails.jsx`, `client/src/index.css` | Live headless Chrome at `375×812` + screenshot `02-product-classic-375.png` | **COMPLETE** | `scrollWidth === innerWidth` (`0px` horizontal overflow), `0` console errors, sticky mobile Add-to-Cart bar verified. |
| Bonus: Safe live release notes (preview, testing, rollback) | Part A (Bonus) | `README.md` (Section 3) | Documentation check | **COMPLETE** | Staging preview, automated + 375px QA, config flag rollout, and <60s rollback steps documented. |

---

### Part B — Brew Buddy AI Assistant (Mandatory)

| Requirement | Assignment Part | Implementation File | Verification Method | Status | Evidence |
|---|---|---|---|---|---|
| `/kb` with exact 5 starter entries (`kb-001`–`kb-005`) + 10–15 realistic new entries | Part B (Mandatory) | `ai-service/kb/kb-001.yaml` .. `kb-018.yaml`, `ai-service/app/kb_loader.py` | `ai-service/tests/test_kb_loader.py` | **COMPLETE** | 18 validated YAML entries (5 verbatim starter + 13 new across all 11 topics); unsupported medical claims rejected by validator. |
| Preserve original starter `baseline.py` (whole KB every time, real provider usage) | Part B (Mandatory) | `ai-service/baseline.py` | `test_baseline_sends_entire_kb_on_every_query` | **COMPLETE** | Exact PDF starter structure preserved; verified `kb-001` through `kb-018` sent in every baseline prompt. |
| 15 evaluation questions (`eval/questions.txt`: 1–2 medical, 1 off-topic, 1 angry, 2 Hinglish, 1 unanswerable) + `eval/expected.md` | Part B (Mandatory) | `ai-service/eval/questions.txt`, `ai-service/eval/expected.md` | Line count & category audit | **COMPLETE** | Exact 15 questions (Q9–Q10 medical, Q11 off-topic, Q12 angry+order, Q13–Q14 Hinglish, Q15 Goa café unknown + 8 core KB) and 15 single-line criteria. |
| Cost optimization (retrieval + model routing + skip LLM on order status) separate from baseline | Part B (Mandatory) | `ai-service/optimized.py`, `ai-service/app/retriever.py`, `ai-service/app/rules.py` | `pytest` (`24/24` passed) + live Express → FastAPI Chrome chat test | **COMPLETE** | Hinglish BM25 top 2–3 retrieval, 7-category rules engine, small/large model routing, and `0`-token deterministic order-status handover verified. |
| Run both baseline & optimized against live LLM provider on all 15 questions + measured table + human grades | Part B (Mandatory) | `ai-service/benchmark.py`, `ai-service/results/comparison.json`, `ai-service/results/human_scorecard.md` | Executed `python benchmark.py` | **INCOMPLETE** | Harness, cost formula, and scorecard are built and verified (`3` deterministic skips measured), **but** `GEMINI_API_KEY` is not yet configured in `ai-service/.env`, so 15 baseline + 12 optimized LLM calls have `provider_unavailable` and manual `Good answers (out of 15)` review is pending. |
| Bonus: Dubai multi-country setup without copy-pasting | Part B (Bonus) | `README.md` (Section 3), `docs/architecture.md` (Section 5) | Documentation audit | **COMPLETE** | `GLOBAL` vs region-layered (`IN`, `AE-DXB`) KB filtering + regional config (`AED`, UAE SLAs, EN/AR) documented. |

---

### Part C — "Where Is My Order?" Internal Support Tool

| Requirement | Assignment Part | Implementation File | Verification Method | Status | Evidence |
|---|---|---|---|---|---|
| Preserve starter `orders.csv` (4 rows) & `tickets.csv` (2 rows) and grow `orders.csv` to ~1,000 rows via script | Part C | `scripts/generate_data.py`, `data/orders.csv`, `data/tickets.csv`, `data/dataset_manifest.json` | Generator output + `npm run seed` | **COMPLETE** | Exact 4 starter orders (`DB10231`–`DB10234`) & 2 starter tickets (`T501`–`T502`) preserved verbatim; 1,000 orders & 60 tickets seeded into MongoDB with `isSynthetic` flags. |
| Search by phone, order ID, or AWB → show ALL customer orders newest first | Part C | `server/src/services/orderService.js`, `server/src/routes/orderRoutes.js`, `client/src/pages/admin/AdminOrdersPage.jsx` | `partC.test.js` + live Chrome E2E (`?q=DL883201`) + screenshot `04-admin-orders-search-1440.png` | **COMPLETE** | All 3 search methods resolve `Asha R` and return `DB10233` (row 1) before `DB10231` (row 2) using indexed `{ customerPhone: 1, createdAt: -1 }`. |
| Open tickets → customer's latest order + editable status-based suggested reply (`packed`/`shipped`/`delivered`/`returned`) | Part C | `server/src/utils/supportRules.js`, `server/src/services/ticketService.js`, `client/src/pages/admin/AdminTicketsPage.jsx` | `partC.test.js` + `AdminPages.test.jsx` + live Chrome (`?ticketId=T501`) + screenshot `05-admin-tickets-1440.png` | **COMPLETE** | All 4 statuses + delayed shipped + missing order/AWB/courier handled; editable textarea, Copy Reply, and explicit simulated internal log verified. |
| Flags: orders shipped `> 7 days` ago still not delivered & customers with `> 1` open ticket | Part C | `server/src/utils/supportRules.js`, `server/src/services/orderService.js`, `server/src/services/ticketService.js` | Exact boundary unit tests (`6d23h`, `7.0d`, `7d+1s`) + live MongoDB (`69` delayed, `10` repeat) | **COMPLETE** | Live current-date calculations (zero hardcoded dates) verified in API and highlighted in Admin Dashboard, Orders, and Tickets UIs. |
| README 1-lakh (100,000) orders scaling & indexing answer | Part C | `README.md` (Section 3 & 14), `docs/order-scalability.md`, `server/src/scripts/explainQueries.js` | Live MongoDB `explain("executionStats")` on 1,000 orders | **COMPLETE** | Verified `IXSCAN`, `hasBlockingSort: false`, and `0 ms` on all 5 core queries; analytical 1-lakh B-tree, pagination, and partial-index strategy documented honestly. |

---

## 2. Exact Remaining Action Items Before Final Submission

Only **3 user-owned items** remain before submitting the take-home assignment:

1. **Run Live Gemini Benchmark & Complete Human Grading (Part B Step 5)**:
   - Copy `ai-service/.env.example` → `ai-service/.env` and set your real `GEMINI_API_KEY`.
   - Run `cd ai-service; .\.venv\Scripts\python.exe benchmark.py` to populate authentic Gemini token counts, latency, and INR cost per 1,000 questions into `results/baseline.json`, `results/optimized.json`, `results/comparison.json`, and `results/human_scorecard.md`.
   - Grade the 15 baseline + 15 optimized answers manually in `human_scorecard.md` and copy the resulting final table into `README.md` Section 14.
2. **Finalize Your Personal Decision in `AI_NOTES.md` Section 2**:
   - Confirm Candidate A (manual Git workflow), Candidate B (all-3-parts `client`/`server` scope), or another personal decision and add your 2–3 sentence rationale.
3. **Commit, Push to GitHub & Record 5-Minute Loom Walkthrough**:
   - Commit the verified workspace cleanly and push to `https://github.com/ayushiskl/Daily-Brew.git` (after authenticating Git as `ayushiskl` or adding `amnskl` as collaborator).
   - Record a ≤5-minute Loom demonstrating Storefront (Part A), Brew Buddy + Results Table (Part B), Support Orders & Tickets (Part C), and 1 caught AI mistake from `AI_NOTES.md`.
