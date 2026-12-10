# AI_NOTES.md — Critical Review of AI-Assisted Development (Daily Brew)

> **Evidence Source**: All issues below are documented directly from genuine development logs in [ai-logs/antigravity-session-2026-12-10.jsonl](ai-logs/antigravity-session-2026-12-10.jsonl) and QA test reports under `docs/`.

---

## 1. Three Genuine AI-Generated Mistakes (Caught & Fixed)

### Mistake 1: Express CORS Origin Mismatch (`localhost` vs `127.0.0.1`) & Over-Aggressive Global Rate Limiter
- **What went wrong**: The AI configured `server/src/config/env.js` with `CORS_ORIGIN="http://localhost:5173"` while configuring Vite (`client/vite.config.js`) to serve on `host: "127.0.0.1"`. It also placed a single `120 req/min` rate limit across all `/api` routes in `server/src/app.js`.
- **How it was identified**: Isolated backend unit tests (`node --test`) did not send browser `Origin` headers and missed the defect completely. Live headless Chrome browser QA against `http://127.0.0.1:5173` caught it immediately: product detail pages rendered `"Coffee Blend Not Found"`, the offer banner failed to appear, and multi-route admin navigation triggered `429` throttling.
- **How it was corrected**: Updated `CORS_ORIGIN` defaults in `server/src/config/env.js`, `server/.env.example`, and `.env.example` to `"http://localhost:5173,http://127.0.0.1:5173"`, and split general API rate limiting (`600 req/min` in dev, `200 req/min` in prod) from a dedicated `30 req/min` limiter on `POST /api/ai/chat`. Re-verified with 0 API/CORS failures across 39 Chrome viewport checks.

### Mistake 2: Misleading `0.0` Token Average on Incomplete Benchmark Runs (`ai-service/benchmark.py`)
- **What went wrong**: In the initial implementation of `summarize_results()` in `ai-service/benchmark.py`, average token counts were computed across `valid_token_rows` even when `GEMINI_API_KEY` was unconfigured. Because 3 of 15 questions legitimately skipped the LLM (`0` tokens) and 12 failed as `provider_unavailable`, the JSON output reported `optimized.avg_input_tokens: 0.0` alongside `missing_measurements_count: 12` — visually misrepresenting a partial run as a `0`-token 15-question benchmark.
- **How it was identified**: Direct inspection of the raw `python benchmark.py` JSON output before writing the evaluation dashboard.
- **How it was corrected**: Guarded `avg_input_tokens`, `avg_output_tokens`, `total_input_tokens`, `total_output_tokens`, `cost_per_1000_questions_inr`, and `avg_latency_s` behind `if complete_measurements:` so any run with missing provider usage strictly outputs `null` rather than partial skipped-only averages. Added regression assertion in `ai-service/tests/test_optimized_and_benchmark.py`.

### Mistake 3: `npm --prefix` Circular Self-Dependency & Hardcoded Workspace Paths
- **What went wrong**: The AI ran `npm --prefix client install` and `npm --prefix server install` from the root directory (which also contained a `package.json`). In npm 10, that injected an unintended `"daily-brew": "file:.."` self-dependency into both `client/package.json` and `server/package.json`. Additionally, generated documentation links used machine-specific `file:///c:/Users/.../GutBasket-Project/...` paths instead of portable relative links.
- **How it was identified**: Auditing the repo with `git grep -i "gutbasket|daily-brew"` and inspecting `client/package.json` and `server/package.json`.
- **How it was corrected**: Removed `"daily-brew": "file:.."` from both sub-package manifests, deleted the stray symlinks in `node_modules/`, updated root `package.json` install scripts to `cd client && npm install` / `cd server && npm install`, and converted all markdown links in `AGENTS.md` and `docs/` to portable relative paths.

*(Additional smaller AI defects caught and fixed during automated/browser QA: `StatusBadge.jsx` not forwarding `...props` such as `data-testid`; mobile `375px` `/admin/assistant` Send button missing `aria-label` when text was hidden via `hidden sm:inline`; React 18 `fetchPriority` camelCase DOM warning in `CoffeeImage.jsx`; inverted `endDate < startDate` offer status in `offerDateUtils.js`; and premature `400` phone-search validation while typing partial digits in `AdminOrdersPage.jsx`.)*

---

## 2. One Independent Decision Made Against the AI's Suggestion

> **Note for Final Author Confirmation**: The session transcript (`ai-logs/antigravity-session-2026-12-10.jsonl`) documents two clear moments where you overrode the AI's default direction, without recording your personal rationale ("why"). Please confirm which one you want finalized below (or replace with another decision you made) and add your 2–3 sentence reasoning before submission:
>
> - **Candidate A (Git Workflow Override — Event #192)**: After the AI automatically created commits and attempted to push to GitHub during initial scaffolding, you explicitly instructed *"do not commit or push anything"* and took manual control of repository commits and history (`1a7beb6`) rather than letting the agent auto-commit.
> - **Candidate B (Project Structure & Full-Scope Override — Events #1 & #30)**: Although the assignment required Part B + only one of Part A or Part C, and the AI's initial spec used `frontend/` + `backend/` folders, you decided to build **all three parts (A, B, and C)** using `client/` + `server/` + `ai-service/` with Framer Motion, Axios, and bespoke local coffee photography.

- **Decision**: `[Confirm Candidate A, Candidate B, or your own decision]`
- **AI's Original Suggestion**: `[Auto-commit/push per milestone OR minimal 2-part scope with frontend/backend layout]`
- **Why I Made This Decision**: `[Your personal rationale — left uninvented per honesty policy]`
