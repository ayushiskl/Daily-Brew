from __future__ import annotations

import logging
import time
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FutureTimeoutError
from dataclasses import dataclass
from typing import Optional

from app.config import Settings, get_settings

logger = logging.getLogger("daily_brew.llm")


class LLMProviderError(RuntimeError):
    """Raised when the configured LLM provider is unconfigured, times out, or fails."""

    def __init__(self, message: str, status: str = "provider_error"):
        super().__init__(message)
        self.status = status


@dataclass
class LLMCallResult:
    answer: Optional[str]
    model: str
    input_tokens: Optional[int]
    output_tokens: Optional[int]
    latency_s: float
    provider_status: str = "ok"
    error: Optional[str] = None


def calculate_cost_inr(
    input_tokens: Optional[int],
    output_tokens: Optional[int],
    model_name: str,
    settings: Optional[Settings] = None,
) -> Optional[float]:
    """Calculates actual INR cost from real token counts and configurable pricing."""
    if input_tokens is None or output_tokens is None:
        return None
    cfg = settings or get_settings()
    in_usd_1m, out_usd_1m = cfg.get_model_pricing_usd_per_1m(model_name)
    usd_cost = (input_tokens / 1_000_000.0) * in_usd_1m + (
        output_tokens / 1_000_000.0
    ) * out_usd_1m
    return round(usd_cost * cfg.usd_to_inr, 6)


class GeminiProvider:
    """Reusable, timeout-safe Google Gemini provider wrapper."""

    def __init__(self, settings: Optional[Settings] = None):
        self.settings = settings or get_settings()
        self._client = None

    def _get_client(self):
        if not self.settings.llm_configured:
            raise LLMProviderError(
                "GEMINI_API_KEY is not configured in ai-service/.env.",
                status="provider_unavailable",
            )
        if self._client is None:
            from google import genai
            from google.genai import types

            timeout_ms = max(1000, int(self.settings.llm_timeout_seconds * 1000))
            self._client = genai.Client(
                api_key=self.settings.gemini_api_key,
                http_options=types.HttpOptions(timeout=timeout_ms),
            )
        return self._client

    def _invoke_once(self, model_name: str, system_prompt: str, user_prompt: str):
        from google.genai import types

        client = self._get_client()
        return client.models.generate_content(
            model=model_name,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.2,
            ),
        )

    def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        model_name: Optional[str] = None,
    ) -> LLMCallResult:
        selected_model = model_name or self.settings.gemini_large_model

        if not self.settings.llm_configured:
            return LLMCallResult(
                answer=None,
                model=selected_model,
                input_tokens=None,
                output_tokens=None,
                latency_s=0.0,
                provider_status="provider_unavailable",
                error="GEMINI_API_KEY is not configured. Set it in ai-service/.env to execute live LLM calls.",
            )

        last_error: Optional[str] = None
        last_status = "provider_error"
        max_attempts = max(1, self.settings.llm_max_retries + 1)

        for attempt in range(1, max_attempts + 1):
            start = time.perf_counter()
            try:
                with ThreadPoolExecutor(max_workers=1) as executor:
                    future = executor.submit(
                        self._invoke_once, selected_model, system_prompt, user_prompt
                    )
                    response = future.result(timeout=self.settings.llm_timeout_seconds)

                latency_s = round(time.perf_counter() - start, 3)
                answer_text = (getattr(response, "text", None) or "").strip()

                usage = getattr(response, "usage_metadata", None)
                tok_in = getattr(usage, "prompt_token_count", None) if usage else None
                tok_out = (
                    getattr(usage, "candidates_token_count", None) if usage else None
                )

                return LLMCallResult(
                    answer=answer_text,
                    model=selected_model,
                    input_tokens=int(tok_in) if tok_in is not None else None,
                    output_tokens=int(tok_out) if tok_out is not None else None,
                    latency_s=latency_s,
                    provider_status="ok" if answer_text else "empty_response",
                    error=None if answer_text else "Provider returned an empty response.",
                )
            except FutureTimeoutError:
                latency_s = round(time.perf_counter() - start, 3)
                last_status = "provider_timeout"
                last_error = f"LLM provider timed out after {self.settings.llm_timeout_seconds}s."
                logger.warning(
                    "LLM timeout (attempt %d/%d, model=%s, latency=%.2fs)",
                    attempt,
                    max_attempts,
                    selected_model,
                    latency_s,
                )
            except LLMProviderError as exc:
                return LLMCallResult(
                    answer=None,
                    model=selected_model,
                    input_tokens=None,
                    output_tokens=None,
                    latency_s=round(time.perf_counter() - start, 3),
                    provider_status=exc.status,
                    error=str(exc),
                )
            except Exception as exc:
                latency_s = round(time.perf_counter() - start, 3)
                err_str = str(exc)
                is_transient = any(
                    code in err_str.lower()
                    for code in ("429", "503", "resource_exhausted", "unavailable", "rate")
                )
                last_status = "rate_limited" if "429" in err_str else "provider_error"
                last_error = f"{type(exc).__name__}: {err_str}"
                logger.warning(
                    "LLM call failed (attempt %d/%d, model=%s): %s",
                    attempt,
                    max_attempts,
                    selected_model,
                    last_error,
                )
                if not is_transient:
                    break

            if attempt < max_attempts:
                time.sleep(min(4.0, float(2 ** (attempt - 1))))

        return LLMCallResult(
            answer=None,
            model=selected_model,
            input_tokens=None,
            output_tokens=None,
            latency_s=0.0,
            provider_status=last_status,
            error=last_error,
        )
