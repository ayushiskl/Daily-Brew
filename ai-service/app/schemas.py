from __future__ import annotations

from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    service: str
    status: str
    timestamp: str
    llm_provider: str
    llm_configured: bool
    kb_entries: int
    kb_version_hash: str
    models: dict[str, str]


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="Customer question in English or Hinglish.",
        examples=["cold brew kitne din chalega fridge mein?"],
    )
    mode: Literal["optimized", "baseline"] = Field(
        default="optimized",
        description="Run optimized Brew Buddy pipeline (default) or preserved baseline.",
    )


class ChatResponse(BaseModel):
    answer: Optional[str] = Field(
        description="Grounded assistant response, or null if provider is unavailable."
    )
    retrieved_kb_ids: list[str] = Field(
        default_factory=list,
        description="Knowledge Base entry IDs retrieved/used for grounding.",
    )
    model: str = Field(description="Model used, or deterministic rule identifier.")
    input_tokens: Optional[int] = Field(
        default=None,
        description="Actual prompt token count from provider (0 when LLM skipped, null if unavailable).",
    )
    output_tokens: Optional[int] = Field(
        default=None,
        description="Actual output token count from provider (0 when LLM skipped, null if unavailable).",
    )
    latency_s: float = Field(description="Measured end-to-end latency in seconds.")
    escalated: bool = Field(
        description="Whether this query requires escalation/handover to human support."
    )
    llm_called: bool = Field(
        description="Whether an external LLM API call was invoked."
    )
    rule_triggered: Optional[str] = Field(
        default=None,
        description="Name of explicit safety/intent rule triggered, if any.",
    )
    provider_status: str = Field(
        description="Execution status: ok | skipped_llm | provider_unavailable | provider_timeout | provider_error."
    )
    error: Optional[str] = Field(default=None)


class EvaluateRequest(BaseModel):
    save_results: bool = Field(
        default=True,
        description="Persist baseline.json, optimized.json, comparison.json, and human_scorecard.md.",
    )


class KBItemSchema(BaseModel):
    id: str
    topic: str
    text: str


class KnowledgeBaseResponse(BaseModel):
    kb_version_hash: str
    total_entries: int
    topics: list[str]
    entries: list[KBItemSchema]


class MetricsResponse(BaseModel):
    runtime_stats: dict[str, Any]
    latest_benchmark: Optional[dict[str, Any]]
