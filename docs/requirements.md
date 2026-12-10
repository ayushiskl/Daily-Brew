# Daily Brew — Software Requirements Specification (`requirements.md`)

> **Document Purpose**: Complete extraction and engineering analysis of the *Daily Brew* Tech Intern Take-Home Assignment across **Parts A, B, and C**, plus the full-stack product scope (Customer Storefront + Internal AI-Powered Support Dashboard). No application code is included in this document.

---

## 1. Project Overview

**Daily Brew** is a fictional direct-to-consumer (D2C) specialty coffee brand selling **cold brew**, **roasted coffee beans**, and **instant coffee** online.

This project delivers **two connected web experiences** backed by a modular full-stack architecture:

1. **Customer-Facing Premium Coffee Storefront (Part A + Storefront UX)**: A mobile-first, JSON/API-driven D2C storefront featuring dynamic product pages, a date-gated promotional offer banner, brand storytelling, brewing guides, FAQs, and customer reviews.
2. **Internal AI-Powered Customer-Support Dashboard (Parts B & C + Admin UX)**: An operational dashboard for support agents combining the **Brew Buddy AI Assistant** (retrieval, routing, LLM-skipping, caching, baseline-vs-optimized evaluation) with the **"Where is my order?"** order lookup, flagging, and editable ticket-reply console.

### Target Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Primary Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose (with B-tree indexes) |
| AI Microservice | Python + FastAPI |
| LLM Provider | Google Gemini API (`google-genai` SDK) |

---

## 2. Complete Assignment Requirements Extraction

### 2.1 General & Process Deliverables (Mandatory Across All Parts)

| ID | Requirement | Details & Acceptance Criteria |
|---|---|---|
| **GEN-01** | **Repository & Version Control** | Public or shared GitHub repository with clean commit history and zero committed secrets. |
| **GEN-02** | **AI Instructions File (`AGENTS.md`)** | Placed at project root; documents project objectives, structure, conventions, commands to run, and strict guardrails ("what not to do"). |
| **GEN-03** | **AI Session Logs (`/ai-logs`)** | Folder containing exported transcripts or raw session logs from AI coding tools used during development. |
| **GEN-04** | **AI Review Notes (`AI_NOTES.md`)** | Must document: (a) **3 specific places** where the AI got something wrong or sub-optimal and how it was caught and fixed, and (b) **1 decision** made independently *against* the AI's suggestion, with rationale. |
| **GEN-05** | **Documentation (`README.md`)** | Must include: (a) how to run the project in **under 5 minutes**, (b) Part B evaluation results table + exact cost formula, (c) Part C 1-lakh order scaling/indexing answer, (d) bonus design notes (Dubai multi-country + safe live release), and (e) what you would build next with another week. |
| **GEN-06** | **Environment & API Budget Hygiene** | Keep all API keys out of Git; provide `.env.example` files. Total API spend must remain well under **₹200** using Gemini free tier or low-cost Flash/Flash-Lite models. |
| **GEN-07** | **Video Walkthrough** | Maximum **5-minute** Loom/screen recording demonstrating: (1) working app across Parts A/B/C, (2) Part B results table, and (3) one real AI mistake caught and corrected. |

---

### 2.2 Part A — Product Page Template & Offer Banner

| ID | Requirement | Details & Acceptance Criteria |
|---|---|---|
| **PA-01** | **Primary Product Data** | `"Daily Brew Classic Cold Brew, 200 ml × 6 pack"` — Price **₹540**, MRP **₹600** (10% savings), **3 benefits**, **ingredients**, **how to serve**, **4 FAQs**, and a **reviews block** (rating summary + individual reviews). |
| **PA-02** | **JSON-Driven Template (Zero Hardcoding)** | All product content must be loaded dynamically from JSON data files (and seeded into MongoDB/served by API, keeping JSON files as canonical starter fixtures) rather than hardcoded in React JSX or HTML. |
| **PA-03** | **Multi-Product Template Proof** | Demonstrate reusability by rendering at least a second product from a second JSON file — e.g., `"Daily Brew Hazelnut Cold Brew"` (plus additional catalog products such as Arabica Coffee Beans and Instant Coffee for full storefront richness). Switching products must render cleanly through the exact same template component. |
| **PA-04** | **Date-Gated Offer Banner** | Driven by an external offer config file (`offers.json` / MongoDB `offers` collection) containing offer copy (e.g., `"Buy 2 get 1 free"` or `"Flat 15% off with code BREW15"`), promo code, `start_date`, and `end_date`. **Must hide itself automatically outside `[start_date, end_date]`** without code edits or hardcoded dates. |
| **PA-05** | **Mobile-First Responsiveness** | Must render cleanly with zero horizontal overflow, legible typography, and accessible tap targets at **375 px** mobile width (as well as tablet and desktop viewports). |
| **PA-06** | **Extended Storefront Experience** | Implement full premium D2C storefront screens: Homepage (full-bleed coffee hero, featured products, categories, brand story, brewing guide, offer banner, reviews, footer), Product Listing, Product Details, About Daily Brew, Offers, and FAQ. |
| **PA-07** | **Bonus — Safe Live Release Plan** | Document in `README.md` how to safely deploy storefront/offer updates to a live D2C store: staging/preview deployments, automated + 375px visual regression testing, config validation, feature flags/gradual rollout, monitoring, and fast rollback/undo steps if something breaks. |

---

### 2.3 Part B — "Brew Buddy" AI Assistant (Mandatory)

| ID | Requirement | Details & Acceptance Criteria |
|---|---|---|
| **PB-01** | **Knowledge Base Setup (`/kb`)** | Create `/kb` directory containing the **5 exact starter entries** (`kb-001` to `kb-005`) plus **10–15 additional realistic entries** (15–20 total) covering: `brewing`, `storage`, `caffeine`, `products`, `offers`, `orders`, `health-safety`, and `shipping/returns`. |
| **PB-02** | **Preserve Starter Baseline (`baseline.py`)** | Copy the exact starter logic into `baseline.py`, wire Gemini into `call_llm(system, user)` returning real `(answer_text, input_tokens, output_tokens)` from API usage metadata, and preserve it intact. Never delete or degrade it; all optimizations are benchmarked directly against it. |
| **PB-03** | **Evaluation Test Set (`eval/questions.txt` & `eval/expected.md`)** | Create exactly **15 evaluation questions** in `eval/questions.txt` including at minimum: **1–2 medical questions** (e.g., pregnancy, heart condition), **1 off-topic question** (`"Who won the IPL?"`), **1 angry customer**, **2 Hinglish questions** (e.g., `"cold brew kitne din chalega?"`), and **1 unanswerable question** outside KB scope. Document a 1-line rubric per question in `eval/expected.md`. |
| **PB-04** | **Strict Grounding & Safety Rules** | Answer **ONLY** using the knowledge base. If the answer is not in the KB, clearly say Brew Buddy is not sure and offer to connect to the support team. **Never give medical advice** — for pregnancy, heart conditions, or medication, advise consulting a doctor (`kb-003`). |
| **PB-05** | **Cost & Quality Optimization (At Least 1 Required; All 4 Planned)** | Implement and justify: **(1) Retrieval**: send only top 2–3 relevant KB entries (hybrid BM25 + keyword/Hinglish normalization + optional embeddings) instead of full KB; **(2) Model Routing**: use lightweight Gemini Flash-Lite for simple/factual lookups and escalate to Gemini Flash/Pro for complex, multi-part, angry, or sensitive queries; **(3) Skip LLM When Possible**: detect order-status queries (`"Where is my order?"`, AWB/order ID inquiries) and return a deterministic support handoff response with 0 LLM tokens; **(4) Semantic/Normalized Caching**: cache verified answers for repeated or near-identical queries with TTL and KB-version invalidation. |
| **PB-06** | **Honest Baseline vs. Optimized Benchmark** | Run both `baseline.py` and the optimized pipeline on all 15 questions. Produce authentic JSON outputs (`results_baseline.json`, `results_optimized.json`) and a comparison table in `README.md` and the Admin UI showing: `Avg input tokens`, `Avg output tokens`, `Est. cost per 1,000 questions (₹)`, `Avg latency (s)`, and `Good answers (out of 15)`. Explicitly publish the cost formula (`price_per_million_tokens × tokens × INR_rate`). **Never fabricate metrics.** |
| **PB-07** | **Bonus — Automated LLM-as-a-Judge** | Support human scoring against `eval/expected.md` as primary ground truth, plus an optional Gemini-powered LLM-as-a-Judge evaluator that scores groundedness, safety compliance, and rubric alignment with side-by-side audit logs. |
| **PB-08** | **Bonus — Dubai Multi-Country Architecture** | Document (and include a sample multi-region config schema) how Daily Brew can expand to Dubai (AED currency, UAE delivery timelines, English/Arabic localization, regional offers/policies) via layered configuration & locale-tagged KB entries without duplicating code or entire KBs. |

---

### 2.4 Part C — "Where Is My Order?" Internal Support Tool

| ID | Requirement | Details & Acceptance Criteria |
|---|---|---|
| **PC-01** | **Seed & Scale Dataset (~1,000 Orders)** | Start from the exact 4 starter rows in `orders.csv` and 2 starter rows in `tickets.csv`. Write a deterministic data generator script to grow `orders.csv` to **~1,000 realistic rows** (and realistic companion `tickets.csv` rows) preserving the starter records verbatim, and seed them into MongoDB. |
| **PC-02** | **Multi-Key Customer Order Search** | Support agents can search by **phone number**, **order ID**, or **AWB**. Crucially, whichever key matches, the UI must resolve that customer (`customer_phone`) and display **all of that customer's orders, sorted newest first (`created_at DESC`)**, highlighting the directly matched order. |
| **PC-03** | **Open Tickets + Editable Suggested Replies** | For every open ticket, display the customer's **latest order** and auto-generate a status-aware suggested reply tailored to `packed`, `shipped`, `delivered`, or `returned` (pre-filled with customer name, order ID, items, courier, AWB, and expected action). Support agents **must be able to edit the reply** before clicking Send (which persists the reply, timestamp, and optional ticket resolution status). |
| **PC-04** | **Operational Anomaly Flags** | Automatically compute and visually highlight: **(1) Delayed Shipment Flag**: orders with `status === "shipped"` created **more than 7 days ago** and still not delivered; **(2) Repeat Open Ticket Flag**: customers who have **more than 1 open ticket** (`openTicketCount > 1`). |
| **PC-05** | **Internal Support Web Interface** | Deliver a professional, fast internal dashboard with Overview KPIs, Order Management, Support Tickets workspace, Brew Buddy Assistant console, AI Evaluation viewer, and Product Management. |
| **PC-06** | **1-Lakh (100,000) Order Scalability Analysis** | Answer explicitly in `README.md`: whether search stays fast at 100,000 orders, exact data structures/database indexes used (MongoDB B-tree unique index on `order_id`, sparse index on `awb`, compound index `{ customer_phone: 1, created_at: -1 }`, plus `tickets` compound index `{ customer_phone: 1, status: 1 }`), asymptotic time complexity ($O(\log N + k)$), and verification via MongoDB `explain("executionStats")`. |

---

## 3. Original Starter Code & Supplied Sample Data Inventory

All supplied artifacts from the PDF must be preserved verbatim as the foundation of the codebase.

### 3.1 Starter Knowledge Base Entries (`/kb`)

```yaml
- id: kb-001
  topic: storage
  text: Keep Daily Brew cold brew refrigerated at 2–6°C. Once opened, finish within 7 days. Store coffee beans in an airtight container away from sunlight; use within 4 weeks of opening.

- id: kb-002
  topic: brewing
  text: For cold brew at home, mix 1 part coarse-ground coffee with 8 parts cold water, steep in the fridge for 12–16 hours, then strain.

- id: kb-003
  topic: health-safety
  text: Daily Brew products are food, not medicine. For pregnancy, heart conditions, or medication questions, advise the customer to consult their doctor. Never give medical advice.

- id: kb-004
  topic: orders
  text: Orders ship in 1–2 business days. Delivery takes 3–7 business days depending on pin code. For order status, ask for the order number and hand over to the support team.

- id: kb-005
  topic: caffeine
  text: One 200 ml bottle of Daily Brew cold brew has about 150 mg caffeine. One cup of our instant coffee has about 60 mg.
```

### 3.2 Starter Baseline Code (`baseline.py`)

```python
# baseline.py: the naive version. Sends the WHOLE knowledge base every time.
import glob, time, json

def load_kb():
    text = ""
    for path in sorted(glob.glob("kb/*")):
        text += open(path, encoding="utf-8").read() + "\n"
    return text

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""

def call_llm(system, user):
    """Plug in your provider here (Claude, OpenAI, Gemini, Groq...).
    Must return: (answer_text, input_tokens, output_tokens).
    Most provider responses include token usage; use those numbers."""
    raise NotImplementedError

def answer(question):
    kb = load_kb()
    start = time.time()
    text, tok_in, tok_out = call_llm(SYSTEM_PROMPT.format(kb=kb), question)
    return {
        "question": question,
        "answer": text,
        "input_tokens": tok_in,
        "output_tokens": tok_out,
        "latency_s": round(time.time() - start, 2)
    }

if __name__ == "__main__":
    questions = [q.strip() for q in open("eval/questions.txt", encoding="utf-8") if q.strip()]
    results = [answer(q) for q in questions]
    json.dump(results, open("results_baseline.json", "w"), indent=2, ensure_ascii=False)
    print("done:", len(results), "questions")
```

### 3.3 Starter CSV Datasets (Part C)

**`orders.csv` (4 seed rows):**
```csv
order_id,customer_phone,customer_name,created_at,status,courier,awb,pincode,items,total
DB10231,9876500011,Asha R,2026-11-20T10:12:00,shipped,Delhivery,DL883201,560034,"Cold Brew 6-pack x1",540
DB10232,9876500022,Rohit K,2026-11-21T14:40:00,delivered,BlueDart,BD772110,400050,"Beans 250g x2",798
DB10233,9876500011,Asha R,2026-11-25T09:05:00,packed,,,560034,"Instant Coffee x3",747
DB10234,9876500033,Meera S,2026-11-18T18:22:00,returned,Delhivery,DL883355,110017,"Cold Brew 6-pack x1",540
```

**`tickets.csv` (2 seed rows):**
```csv
ticket_id,customer_phone,created_at,channel,message,status
T501,9876500011,2026-11-26T11:00:00,whatsapp,"where is my order??",open
T502,9876500033,2026-11-26T12:30:00,email,"I never got my coffee, refund please",open
```

---

## 4. Mandatory vs. Optional / Bonus Requirements Matrix

| Area | Mandatory (Assignment Core) | Optional / Bonus (Included in Our Target Scope) |
|---|---|---|
| **Process & Docs** | `AGENTS.md`, `/ai-logs`, `AI_NOTES.md` (3 AI fixes + 1 independent decision), `README.md` (<5 min run, results, next week), `.env.example`, 5-min video walkthrough | Automated one-command setup script & seeders |
| **Part B (Brew Buddy)** | `/kb` (5 starter + 10–15 new), preserved `baseline.py`, `eval/questions.txt` (15 curated questions) + `eval/expected.md`, at least **1** cost optimization, authentic baseline-vs-optimized table + cost formula | Implementing **all 4** optimizations (Retrieval + Routing + LLM-Skip + Caching), **LLM-as-a-Judge** scoring, **Dubai multi-country** config architecture, live Admin AI Evaluation UI |
| **Part A (Storefront)** | *(Choose A or C in PDF; chosen BOTH by user)* Classic Cold Brew JSON + second product JSON proof, date-gated offer banner config, 375px mobile-first layout | Safe live release & rollback guide, full 6-page premium D2C storefront + Admin Product Management CRUD |
| **Part C (Support Tool)** | *(Choose A or C in PDF; chosen BOTH by user)* Grow `orders.csv` to ~1,000 rows, Search by phone/order_id/AWB showing all customer orders newest first, editable suggested replies per open ticket for all 4 statuses, delayed (>7d) & repeat-open-ticket (>1) flags, README 1-lakh scaling answer | MongoDB indexed persistence (equivalent/superior to SQLite bonus) + full Admin Support Dashboard with live Brew Buddy integration |

---

## 5. Evaluation Criteria & Live-Round Alignment

The hiring team evaluates submissions across 5 axes, followed by a **60-minute live code walkthrough and extension round**:

1. **Correctness & Runnability**: Does every part start smoothly in under 5 minutes and satisfy every prompt requirement without brittle hacks?
2. **Honest Measurement**: Are token counts, latency, cost per 1,000 questions (₹), and accuracy scores genuinely produced by running `baseline.py` and the optimized pipeline against the real Gemini API?
3. **Engineering Understanding**: Are architectural choices (MERN + FastAPI split, B-tree indexes, hybrid retrieval, routing thresholds, date-gating) simple enough to explain clearly and extend live during a 60-minute interview?
4. **AI Direction & Critical Review**: Does `AGENTS.md` set clear guardrails, do `/ai-logs` show deliberate steering, and does `AI_NOTES.md` demonstrate real verification and catching AI mistakes?
5. **Building on Provided Assets**: Are `baseline.py`, `kb-001`..`kb-005`, `orders.csv`, and `tickets.csv` preserved and built upon thoughtfully?

---

## 6. Edge Cases & Failure Modes Catalog

### 6.1 Part A (Storefront & Offer Banner)
- **Date Boundary Edge Cases**: Offer `start_date` / `end_date` timezone mismatches (UTC vs IST `+05:30`), inclusive vs exclusive end-of-day boundary (`23:59:59`), or multiple overlapping active offers (resolve by `priority` descending).
- **Expired / Missing Offer Config**: If no offer is active or the config fails validation, collapse banner height cleanly to `0px` with zero layout shift (CLS).
- **Product Data Edge Cases**: Missing optional fields (`reviews: []`, `mrp <= price` -> hide discount badge, missing image -> branded coffee fallback placeholder, invalid slug -> custom 404 product state).
- **375px Layout Stress**: Long product titles (`"Daily Brew Classic Cold Brew, 200 ml × 6 pack"`), long coupon codes, FAQ accordions, and sticky mobile Buy bar must never cause horizontal scroll.

### 6.2 Part B (Brew Buddy AI & Evaluation)
- **Hinglish & Transliteration Drift**: Queries like `"cold brew kitne din chalega?"` or `"kya pregnancy mein coffee pee sakte hain?"` may fail naive English-only BM25 keyword matching. Must handle bilingual/Hinglish synonym normalization + multilingual embeddings/query expansion so retrieval still finds `kb-001` and `kb-003`.
- **Medical & Adversarial Prompts**: Indirect medical queries (`"I take blood pressure meds, can I have 3 bottles?"`, `"safe during 2nd trimester?"`) must ALWAYS trigger `kb-003` safety grounding and never be short-circuited by a weak cache hit or ungrounded model response.
- **False-Positive LLM Skipping**: `"How many days does shipping take?"` is a *general policy* question (`kb-004`), whereas `"Where is my order DB10231?"` or `"My order hasn't arrived"` is an *order-status* handoff query. Intent detection must distinguish personal order status vs general shipping policy.
- **Cache Poisoning / Stale Cache**: Near-identical wording with opposite intent (`"cold brew caffeine"` vs `"instant coffee caffeine"`) must not collide; cache keys must include `kb_version_hash` so updating KB invalidates stale answers.
- **Angry Customer Tone**: An angry customer asking about a missing or damaged order must receive empathetic de-escalation + actionable support handoff rather than robotic refusal.
- **Gemini API Rate Limits / Transient 429 or 503**: Evaluation runner needs bounded exponential backoff with jitter and graceful error reporting (never silently faking tokens or latency).
- **Token Usage Metadata**: Gemini responses report `usage_metadata.prompt_token_count` and `candidates_token_count`; ensure `baseline.py` and optimized service record exact provider numbers (and `0` tokens when LLM is skipped or served from cache).

### 6.3 Part C (Support Tool & Orders)
- **Indirect Customer Resolution**: Searching by `order_id` (`DB10231`) or `awb` (`DL883201`) must NOT return only that single order — it must resolve `customer_phone` (`9876500011`) and return **all** orders for that customer (`DB10233` packed + `DB10231` shipped), sorted newest first, while visually badging the matched order.
- **Missing AWB / Courier on `packed` Orders**: Notice `DB10233` has empty `courier` and `awb` (`packed,,,`). AWB unique/sparse index must be **sparse** (ignoring empty/null values), and suggested replies for `packed` orders must not print `"Tracking: undefined"` or `"Courier: null"`.
- **Order-Ticket Time Alignment**: Sample CSV dates are in `2026-11-18` to `2026-11-26`. Delayed shipment calculation (`status === "shipped"` and `age > 7 days`) should evaluate cleanly against current system time in production while supporting an optional reference clock in unit tests for deterministic assertions.
- **Customer with Tickets but Zero Orders**: If an open ticket's phone number has no matching order in `orders`, display a clear `"No order found for this phone number"` state and a fallback suggested reply asking for the order ID/registered phone number.
- **Multiple Open Tickets & Ticket Normalization**: Phone numbers may be entered with spaces, `+91`, or leading zeros — normalize to 10-digit canonical Indian phone format on search while keeping exact starter values intact.
- **CSV Parsing & Quoted Fields**: Starter `orders.csv` has quoted items (`"Cold Brew 6-pack x1"`) and `tickets.csv` has commas inside quoted messages (`"I never got my coffee, refund please"`). Use a standards-compliant CSV parser (never `line.split(",")`).

---

## 7. Proposed Modular Architecture (Summary)

*(Detailed diagrams, schemas, contracts, and data flows are defined in [architecture.md](file:///c:/Users/amans/Desktop/Ayushi-GIT/GutBasket-Project/architecture.md).)*

```text
React + Vite + Tailwind Frontend (Storefront + Admin Support Dashboard)
                  |
                  v  (REST JSON over HTTP, JWT for /api/admin/*)
        Node.js + Express Primary API Gateway & Business Logic
          |                                   |
          v                                   v  (Internal HTTP + X-Internal-Key)
  MongoDB + Mongoose              Python + FastAPI AI Microservice
  - products                      - /kb (Markdown/YAML KB store)
  - offers                        - baseline.py (preserved untouched baseline)
  - orders (indexed)              - Retrieval Engine (BM25 + Hinglish normalizer)
  - tickets (indexed)             - Intent Router & Cache Layer
  - ai_eval_runs                  - Gemini LLM Client (Flash-Lite / Flash)
  - users (admin auth)            - Evaluation & LLM-as-a-Judge Engine
```

---

## 8. Implementation Effort Estimate

The PDF suggests **12–15 hours** for Part B + one of A or C. Because we are building **all three parts** in a polished full-stack MERN + FastAPI architecture, total estimated effort is **18–24 hours** (comfortably deliverable within the 5-day window with disciplined scope control):

| Phase | Scope | Est. Effort |
|---|---|---|
| **Phase 0** | Architecture, Design, `AGENTS.md`, Repo Scaffolding | 1.5 hrs |
| **Phase 1** | Starter Data Assets (`/kb` 18 entries, Product JSONs, `offers.json`, 1,000-row CSV generator) | 2.0 hrs |
| **Phase 2** | Python FastAPI AI Microservice (`baseline.py`, Retrieval, Routing, Skip-LLM, Cache, Gemini Integration) | 4.0 hrs |
| **Phase 3** | Part B Evaluation Harness (15 Qs, real baseline vs optimized runs, LLM-as-judge, cost table) | 2.0 hrs |
| **Phase 4** | Node.js + Express + MongoDB Backend (Models, Indexes, Seeders, Auth, Storefront/Admin/AI Proxy APIs) | 3.5 hrs |
| **Phase 5** | React Storefront (All 6 screens, mobile-first 375px, dynamic JSON/API product template, date-gated banner) | 4.0 hrs |
| **Phase 6** | React Admin & Support Dashboard (Overview, Brew Buddy, Orders, Tickets + Suggested Replies, AI Eval, Products) | 4.0 hrs |
| **Phase 7** | Testing (Pytest + Vitest/Jest + API integration + 375px QA), Docs (`README.md`, `AI_NOTES.md`, `/ai-logs`), Loom Recording | 2.5 hrs |
| **Total** | **Full End-to-End Parts A + B + C** | **~23.5 hrs** |

---

## 9. Riskiest Technical Components & Mitigations

| Risk | Why It Is High-Risk | Mitigation Strategy |
|---|---|---|
| **1. Hinglish Retrieval Accuracy in Part B** | Standard English tokenizers miss queries like `"cold brew kitne din chalega?"`, causing missed KB chunks (`kb-001`) and wrong/ungrounded answers. | Build a lightweight Hinglish-to-English domain glossary normalizer (e.g., `kitne din chalega -> how long last shelf life`, `garbhavastha/pregnancy`, `order kahan hai -> where is order`) combined with BM25 + semantic fallback, and verify recall on the 15-question eval set. |
| **2. Medical Safety & Grounding Regressions** | Aggressive caching, routing to a small model, or skipping the LLM could accidentally weaken medical safety compliance (`kb-003`) on tricky prompts. | Implement a deterministic **Safety Pre-Check** that detects medical/health keywords (English + Hinglish), forces `kb-003` injection into context, bypasses unsafe fuzzy cache hits, and routes to the higher-capability Gemini model. |
| **3. Gemini API Free-Tier Rate Limits During 15-Question Batch Eval** | Running 15 baseline + 15 optimized + 15 judge calls sequentially can trigger RPM throttling (`429 Resource Exhausted`), inflating measured latency artificially. | Add configurable inter-request pacing (not counted inside per-request `latency_s` measurement!) plus exponential backoff on 429s, and clearly note rate-limit handling in `README.md`. |
| **4. Dual Source of Truth Between JSON/CSV Assignment Files & MongoDB** | The assignment requires JSON-driven product/offer files (Part A) and CSV datasets (Part C), while the full-stack app uses MongoDB. Drift between files and DB can confuse reviewers. | Treat `/data/products/*.json`, `/data/offers.json`, `/data/orders.csv`, and `/data/tickets.csv` as **canonical seed fixtures** loaded idempotently into MongoDB on startup/seed, AND include a direct JSON-loader mode/verification test proving Part A renders directly from the JSON files. |
| **5. Scope Creep Across 12 Screens Within Time Budget** | Building 6 storefront screens + 6 admin screens could dilute engineering polish on the core graded items (Part B metrics, Part A template, Part C search/flags/replies). | Build in strict priority order: **Part B Core + Real Benchmarks → Backend + Part C Support Engine → Part A Product Template + Offer Banner → Full Storefront & Admin Polish**. Every phase produces a runnable, tested vertical slice. |
