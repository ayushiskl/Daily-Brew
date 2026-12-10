# Daily Brew — Brew Buddy AI Microservice API Documentation (`docs/ai-service-api.md`)

> **Service**: Python 3.12 + FastAPI (`ai-service/`)
> **Interactive OpenAPI Docs**: `http://127.0.0.1:8000/docs` (Swagger UI) & `http://127.0.0.1:8000/redoc`

---

## 1. Running Independently

```powershell
cd ai-service
Copy-Item .env.example .env
# Edit ai-service/.env and set GEMINI_API_KEY=<your-real-key> (never commit .env!)

.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Running CLI Benchmarks

```powershell
cd ai-service
# Run preserved original whole-KB baseline -> results/baseline.json
.\.venv\Scripts\python.exe baseline.py

# Run baseline vs optimized comparison -> results/baseline.json, optimized.json, comparison.json, human_scorecard.md
.\.venv\Scripts\python.exe benchmark.py
```

---

## 2. Endpoints Reference

### `GET /health`
Returns service health, KB entry count, KB version hash, configured model names, and boolean `llm_configured` (never exposes `GEMINI_API_KEY`).

**Response (`200 OK`)**:
```json
{
  "service": "daily-brew-ai-service",
  "status": "ok",
  "timestamp": "2026-12-10T18:15:00+00:00",
  "llm_provider": "gemini",
  "llm_configured": true,
  "kb_entries": 18,
  "kb_version_hash": "c84d91a3b7...",
  "models": {
    "baseline": "gemini-2.5-flash",
    "large": "gemini-2.5-flash",
    "small": "gemini-2.5-flash-lite"
  }
}
```

---

### `POST /api/v1/chat`
Answers a customer question via the optimized Brew Buddy pipeline (`mode: "optimized"`, default) or preserved naive baseline (`mode: "baseline"`).

**Request Body**:
```json
{
  "question": "cold brew kitne din chalega fridge mein?",
  "mode": "optimized"
}
```

**Response (`200 OK`)**:
```json
{
  "answer": "Keep Daily Brew cold brew refrigerated at 2–6°C and finish within 7 days after opening.",
  "retrieved_kb_ids": ["kb-001", "kb-011", "kb-006"],
  "model": "gemini-2.5-flash",
  "input_tokens": 248,
  "output_tokens": 26,
  "latency_s": 0.612,
  "escalated": false,
  "llm_called": true,
  "rule_triggered": null,
  "provider_status": "ok",
  "error": null
}
```

**Order-Status Deterministic Handover Example (`llm_called: false`, `0` tokens)**:
```json
{
  "answer": "I'd be glad to help get an update on your order! Since I cannot look up live shipment tracking directly here, please share your Order ID (for example, DB10231) or registered 10-digit phone number, and I will hand this over to the Daily Brew support team right away.",
  "retrieved_kb_ids": ["kb-004"],
  "model": "none (deterministic rule)",
  "input_tokens": 0,
  "output_tokens": 0,
  "latency_s": 0.0002,
  "escalated": true,
  "llm_called": false,
  "rule_triggered": "order_status_handover",
  "provider_status": "skipped_llm",
  "error": null
}
```

---

### `POST /api/v1/evaluate`
Executes all 15 questions from `eval/questions.txt` against both `baseline.py` and `optimized.py`, saves `results/baseline.json`, `results/optimized.json`, `results/comparison.json`, and `results/human_scorecard.md`, and returns the comparison summary. If `GEMINI_API_KEY` is unconfigured or the provider fails, missing token measurements are honestly reported as `null` rather than invented.

---

### `GET /api/v1/metrics`
Returns live runtime counters (`chat_requests`, `llm_calls`, `llm_skipped_calls`, `escalations`, `provider_errors`) alongside the latest persisted `results/comparison.json` summary.

---

### `GET /api/v1/knowledge-base`
Returns all validated KB entries (`id`, `topic`, `text`), `total_entries`, sorted `topics`, and `kb_version_hash`.

---

## 3. Error Handling & Safety Guarantees
- **Validation Errors (`422`)**: Standardized `{ "success": false, "error": { "code": "VALIDATION_ERROR", ... } }`.
- **Provider Timeouts**: Bounded by `LLM_TIMEOUT_SECONDS` (default `20s`) using an isolated executor; never hangs worker threads.
- **No Secret Leakage**: API keys are never returned by any endpoint, header, or error payload.
- **Medical Safety**: Pregnancy, heart condition, and medication queries always inject `kb-003` and pass post-generation doctor-referral verification.
