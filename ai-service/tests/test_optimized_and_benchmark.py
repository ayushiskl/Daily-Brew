from pathlib import Path

import baseline as baseline_module
import benchmark as benchmark_module
from app.config import Settings, get_settings
from app.llm_provider import LLMCallResult
from optimized import OptimizedBrewBuddy


class FakeProvider:
    """Deterministic fake provider for unit tests (verifies prompts and token accounting)."""

    def __init__(self, fail: bool = False):
        self.fail = fail
        self.calls: list[dict] = []

    def generate(self, system_prompt: str, user_prompt: str, model_name: str | None = None) -> LLMCallResult:
        self.calls.append(
            {"system_prompt": system_prompt, "user_prompt": user_prompt, "model": model_name}
        )
        if self.fail:
            return LLMCallResult(
                answer=None,
                model=model_name or "gemini-2.5-flash",
                input_tokens=None,
                output_tokens=None,
                latency_s=0.0,
                provider_status="provider_unavailable",
                error="GEMINI_API_KEY not configured",
            )
        in_tokens = max(50, len(system_prompt.split()) + len(user_prompt.split()))
        return LLMCallResult(
            answer="Grounded test answer from retrieved KB. Please consult your doctor if medical.",
            model=model_name or "gemini-2.5-flash-lite",
            input_tokens=in_tokens,
            output_tokens=24,
            latency_s=0.12,
            provider_status="ok",
            error=None,
        )


def test_baseline_sends_entire_kb_on_every_query():
    captured_systems: list[str] = []

    def fake_baseline_llm(system: str, user: str):
        captured_systems.append(system)
        return ("Baseline answer", 900, 30)

    res = baseline_module.answer("How do I make cold brew at home?", llm_callable=fake_baseline_llm)
    assert res["provider_status"] == "ok"
    assert res["input_tokens"] == 900
    assert res["output_tokens"] == 30
    assert "kb-001" in captured_systems[0]
    assert "kb-018" in captured_systems[0]


def test_optimized_passes_only_top_k_and_skips_llm_for_order_status():
    fake_provider = FakeProvider()
    buddy = OptimizedBrewBuddy(provider=fake_provider)

    # 1. Standard KB query -> calls LLM with compact top-3 prompt (NOT whole KB)
    res_brew = buddy.answer("How do I make cold brew at home?")
    assert res_brew["llm_called"] is True
    assert "kb-002" in res_brew["retrieved_kb_ids"]
    assert len(res_brew["retrieved_kb_ids"]) <= 3
    assert res_brew["input_tokens"] is not None
    assert "kb-018" not in fake_provider.calls[0]["system_prompt"]

    # 2. Order-status query -> skips LLM completely (0 tokens)
    res_order = buddy.answer("Where is my order DB10231?")
    assert res_order["llm_called"] is False
    assert res_order["input_tokens"] == 0
    assert res_order["output_tokens"] == 0
    assert res_order["escalated"] is True
    assert len(fake_provider.calls) == 1  # No extra LLM call made!

    # 3. Medical query -> injects kb-003 and routes to large model
    res_med = buddy.answer("Is it okay to drink cold brew during pregnancy?")
    assert res_med["llm_called"] is True
    assert "kb-003" in res_med["retrieved_kb_ids"]
    assert res_med["model"] == get_settings().gemini_large_model


def test_benchmark_reports_missing_measurements_honestly_and_never_auto_scores(tmp_path: Path):
    cfg = Settings(gemini_api_key="")
    comparison = benchmark_module.run_benchmark(
        settings=cfg,
        optimized_provider=FakeProvider(fail=True),
        results_dir=tmp_path,
    )

    assert (tmp_path / "baseline.json").exists()
    assert (tmp_path / "optimized.json").exists()
    assert (tmp_path / "comparison.json").exists()
    assert (tmp_path / "human_scorecard.md").exists()

    # Baseline had no API key -> must report null tokens/cost, NEVER fabricate numbers
    assert comparison["baseline"]["measurements_complete"] is False
    assert comparison["baseline"]["missing_measurements_count"] == 15
    assert comparison["baseline"]["cost_per_1000_questions_inr"] is None
    assert comparison["baseline"]["good_answers_out_of_15"] is None
    assert comparison["baseline"]["scoring_status"] == "pending_human_review"

    # Optimized skipped LLM on deterministic rules (off-topic, angry order, unknown Goa cafe)
    assert comparison["optimized"]["llm_skipped_calls"] >= 3
    assert comparison["optimized"]["llm_calls"] < comparison["baseline"]["llm_calls"]
    assert comparison["optimized"]["good_answers_out_of_15"] is None


def test_benchmark_calculates_real_token_and_cost_reduction_when_provider_returns_usage(tmp_path: Path):
    fake_provider = FakeProvider(fail=False)

    def fake_baseline_llm(system: str, user: str):
        return ("Baseline answer", len(system.split()) + len(user.split()), 30)

    comparison = benchmark_module.run_benchmark(
        settings=get_settings(),
        baseline_llm_callable=fake_baseline_llm,
        optimized_provider=fake_provider,
        results_dir=tmp_path,
    )

    assert comparison["baseline"]["measurements_complete"] is True
    assert comparison["optimized"]["measurements_complete"] is True
    assert comparison["deltas"]["input_token_reduction_pct"] > 50.0
    assert comparison["deltas"]["cost_reduction_pct"] > 50.0
    assert comparison["deltas"]["llm_calls_avoided"] >= 3
    assert comparison["baseline"]["good_answers_out_of_15"] is None
    assert comparison["optimized"]["good_answers_out_of_15"] is None
