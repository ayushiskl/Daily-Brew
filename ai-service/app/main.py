from datetime import datetime, timezone
from fastapi import FastAPI
from pydantic import BaseModel

from app.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Daily Brew AI Service",
    version="0.1.0",
    description="Brew Buddy Knowledge-Base Retrieval, LLM Routing & Evaluation Microservice",
)


class HealthResponse(BaseModel):
    service: str
    status: str
    timestamp: str
    llm_provider: str
    llm_configured: bool
    models: dict[str, str]


@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        service="daily-brew-ai-service",
        status="ok",
        timestamp=datetime.now(timezone.utc).isoformat(),
        llm_provider="google-genai",
        llm_configured=bool(
            settings.gemini_api_key
            and not settings.gemini_api_key.startswith("replace-with")
        ),
        models={
            "baseline": settings.gemini_baseline_model,
            "large": settings.gemini_large_model,
            "small": settings.gemini_small_model,
        },
    )
