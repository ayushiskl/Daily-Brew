from __future__ import annotations

import hmac
import json
import logging
import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

import baseline as baseline_module
import benchmark as benchmark_module
from app.config import get_settings
from app.kb_loader import compute_kb_version_hash, load_kb_entries
from app.schemas import (
    ChatRequest,
    ChatResponse,
    EvaluateRequest,
    HealthResponse,
    KBItemSchema,
    KnowledgeBaseResponse,
    MetricsResponse,
)
from optimized import OptimizedBrewBuddy

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("daily_brew.api")

settings = get_settings()

# In-memory service state & runtime telemetry counters
_runtime_state: dict[str, Any] = {
    "entries": [],
    "kb_version_hash": "",
    "buddy": None,
    "started_at": datetime.now(timezone.utc).isoformat(),
    "chat_requests": 0,
    "llm_calls": 0,
    "llm_skipped_calls": 0,
    "escalations": 0,
    "provider_errors": 0,
}


def _initialize_service_state() -> None:
    entries = load_kb_entries(settings.kb_path)
    kb_hash = compute_kb_version_hash(entries)
    _runtime_state["entries"] = entries
    _runtime_state["kb_version_hash"] = kb_hash
    _runtime_state["buddy"] = OptimizedBrewBuddy(entries=entries, settings=settings)
    logger.info(
        "Loaded %d validated KB entries (hash=%s)", len(entries), kb_hash
    )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    _initialize_service_state()
    yield


app = FastAPI(
    title="Daily Brew — Brew Buddy AI Microservice",
    version="1.0.0",
    description=(
        "Standalone FastAPI microservice powering Daily Brew's Brew Buddy assistant "
        "with Hinglish-aware BM25 retrieval, explicit safety/order rules, preserved baseline "
        "comparison, and honest benchmark evaluation."
    ),
    lifespan=lifespan,
)


def _ensure_initialized() -> None:
    if not _runtime_state["entries"] or _runtime_state["buddy"] is None:
        _initialize_service_state()


def verify_internal_service_key(
    x_internal_service_key: Optional[str] = Header(default=None),
) -> None:
    """
    Verifies X-Internal-Service-Key for internal service-to-service protection.
    - Rejects any mismatched key with 401 (constant-time comparison).
    - Requires the header strictly whenever INTERNAL_SERVICE_KEY is configured
      to a non-default secret (leaving standalone local Swagger testing ergonomic).
    """
    expected = settings.internal_service_key
    is_custom_secret = bool(expected and expected != "dev-internal-key")

    if x_internal_service_key is None:
        if is_custom_secret:
            raise HTTPException(
                status_code=401,
                detail="Missing X-Internal-Service-Key header.",
            )
        return

    if not hmac.compare_digest(x_internal_service_key, expected):
        raise HTTPException(
            status_code=401,
            detail="Invalid X-Internal-Service-Key header.",
        )


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-Id") or str(uuid.uuid4())
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 1)
    response.headers["X-Request-Id"] = request_id
    logger.info(
        "request_id=%s method=%s path=%s status=%d duration_ms=%.1f",
        request_id,
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Invalid request payload.",
                "details": exc.errors(),
            },
        },
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": "HTTP_ERROR",
                "message": str(exc.detail),
            },
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception on %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected internal error occurred in the AI service.",
            },
        },
    )


@app.get("/health", response_model=HealthResponse, tags=["System"])
def health_check() -> HealthResponse:
    """Service liveness and configuration check (never exposes API keys)."""
    _ensure_initialized()
    return HealthResponse(
        service="daily-brew-ai-service",
        status="ok",
        timestamp=datetime.now(timezone.utc).isoformat(),
        llm_provider=settings.llm_provider,
        llm_configured=settings.llm_configured,
        kb_entries=len(_runtime_state["entries"]),
        kb_version_hash=_runtime_state["kb_version_hash"],
        models={
            "baseline": settings.gemini_baseline_model,
            "large": settings.gemini_large_model,
            "small": settings.gemini_small_model,
        },
    )


@app.post(
    "/api/v1/chat",
    response_model=ChatResponse,
    tags=["Brew Buddy"],
    dependencies=[Depends(verify_internal_service_key)],
)
def chat(payload: ChatRequest) -> ChatResponse:
    """
    Answer a customer question using either the optimized Brew Buddy pipeline
    (default) or the preserved naive whole-KB baseline.
    """
    _ensure_initialized()
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question must not be blank.")

    if payload.mode == "baseline":
        result = baseline_module.answer(question)
        all_kb_ids = [e.id for e in _runtime_state["entries"]]
        response = ChatResponse(
            answer=result.get("answer"),
            retrieved_kb_ids=all_kb_ids,
            model=result.get("model", settings.gemini_baseline_model),
            input_tokens=result.get("input_tokens"),
            output_tokens=result.get("output_tokens"),
            latency_s=result.get("latency_s", 0.0),
            escalated=False,
            llm_called=True,
            rule_triggered="baseline_whole_kb",
            provider_status=result.get("provider_status", "provider_error"),
            error=result.get("error"),
        )
    else:
        buddy: OptimizedBrewBuddy = _runtime_state["buddy"]
        result = buddy.answer(question)
        response = ChatResponse(
            answer=result.get("answer"),
            retrieved_kb_ids=result.get("retrieved_kb_ids", []),
            model=result.get("model", "unknown"),
            input_tokens=result.get("input_tokens"),
            output_tokens=result.get("output_tokens"),
            latency_s=result.get("latency_s", 0.0),
            escalated=bool(result.get("escalated")),
            llm_called=bool(result.get("llm_called")),
            rule_triggered=result.get("rule_triggered"),
            provider_status=result.get("provider_status", "ok"),
            error=result.get("error"),
        )

    _runtime_state["chat_requests"] += 1
    if response.llm_called:
        _runtime_state["llm_calls"] += 1
    else:
        _runtime_state["llm_skipped_calls"] += 1
    if response.escalated:
        _runtime_state["escalations"] += 1
    if response.provider_status not in {"ok", "skipped_llm"}:
        _runtime_state["provider_errors"] += 1

    return response


@app.post(
    "/api/v1/evaluate",
    tags=["Evaluation"],
    dependencies=[Depends(verify_internal_service_key)],
)
def run_evaluation(_payload: EvaluateRequest | None = None) -> dict[str, Any]:
    """
    Runs the 15-question benchmark across both original baseline.py and
    optimized.py, persisting results/baseline.json, results/optimized.json,
    results/comparison.json, and results/human_scorecard.md.
    """
    _ensure_initialized()
    comparison = benchmark_module.run_benchmark(settings=settings)
    return {
        "success": True,
        "data": comparison,
    }


@app.get(
    "/api/v1/metrics",
    response_model=MetricsResponse,
    tags=["Evaluation"],
    dependencies=[Depends(verify_internal_service_key)],
)
def get_metrics() -> MetricsResponse:
    """Returns live service telemetry and the latest persisted benchmark comparison."""
    _ensure_initialized()
    comparison_path = settings.results_path / "comparison.json"
    latest_benchmark = None
    if comparison_path.exists():
        try:
            latest_benchmark = json.loads(comparison_path.read_text(encoding="utf-8"))
        except Exception:
            latest_benchmark = None

    return MetricsResponse(
        runtime_stats={
            "started_at": _runtime_state["started_at"],
            "kb_entries": len(_runtime_state["entries"]),
            "kb_version_hash": _runtime_state["kb_version_hash"],
            "chat_requests": _runtime_state["chat_requests"],
            "llm_calls": _runtime_state["llm_calls"],
            "llm_skipped_calls": _runtime_state["llm_skipped_calls"],
            "escalations": _runtime_state["escalations"],
            "provider_errors": _runtime_state["provider_errors"],
        },
        latest_benchmark=latest_benchmark,
    )


@app.get(
    "/api/v1/knowledge-base",
    response_model=KnowledgeBaseResponse,
    tags=["Knowledge Base"],
    dependencies=[Depends(verify_internal_service_key)],
)
def get_knowledge_base() -> KnowledgeBaseResponse:
    """Returns all validated knowledge base records and metadata."""
    _ensure_initialized()
    entries = _runtime_state["entries"]
    topics = sorted({e.topic for e in entries})
    return KnowledgeBaseResponse(
        kb_version_hash=_runtime_state["kb_version_hash"],
        total_entries=len(entries),
        topics=topics,
        entries=[
            KBItemSchema(id=e.id, topic=e.topic, text=e.text) for e in entries
        ],
    )
