"""
benchmark.py — Runs the exact same 15 evaluation questions against:
  1. Original baseline (baseline.py)
  2. Optimized Brew Buddy (optimized.py)

Saves authentic measurements to:
  - results/baseline.json
  - results/optimized.json
  - results/comparison.json
  - results/human_scorecard.md

Never fabricates token usage or automatically declares AI answers correct.
"""
from __future__ import annotations

import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Optional

import baseline as baseline_module
from app.config import Settings, get_settings
from app.kb_loader import compute_kb_version_hash, load_kb_entries
from app.llm_provider import GeminiProvider, calculate_cost_inr
from optimized import OptimizedBrewBuddy

COST_FORMULA_TEXT = (
    "Cost per 1,000 questions (INR) = (1000 / N) * SUM_i [ "
    "(input_tokens_i / 1,000,000) * input_usd_per_1m(model_i) + "
    "(output_tokens_i / 1,000,000) * output_usd_per_1m(model_i) "
    "] * USD_TO_INR"
)


def _load_expected_criteria(expected_path: Path) -> list[str]:
    if not expected_path.exists():
        return []
    criteria: list[str] = []
    for line in expected_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped and stripped[0].isdigit() and ". " in stripped:
            criteria.append(stripped)
    return criteria


def _load_human_scores(results_dir: Path) -> dict[str, Any]:
    score_file = results_dir / "human_scores.json"
    if not score_file.exists():
        return {}
    try:
        return json.loads(score_file.read_text(encoding="utf-8"))
    except Exception:
        return {}


def summarize_results(
    results: list[dict],
    settings: Settings,
    human_good_count: Optional[int] = None,
) -> dict[str, Any]:
    total_questions = len(results)
    llm_calls = sum(1 for r in results if r.get("llm_called"))
    llm_skipped = total_questions - llm_calls

    missing_items = [
        {
            "index": idx + 1,
            "question": r.get("question"),
            "provider_status": r.get("provider_status"),
            "error": r.get("error"),
        }
        for idx, r in enumerate(results)
        if r.get("input_tokens") is None or r.get("output_tokens") is None
    ]

    valid_token_rows = [
        r
        for r in results
        if r.get("input_tokens") is not None and r.get("output_tokens") is not None
    ]
    complete_measurements = len(valid_token_rows) == total_questions and total_questions > 0

    if complete_measurements:
        measured_in = [int(r["input_tokens"]) for r in valid_token_rows]
        measured_out = [int(r["output_tokens"]) for r in valid_token_rows]
        avg_in = round(sum(measured_in) / len(measured_in), 2)
        avg_out = round(sum(measured_out) / len(measured_out), 2)
        total_in = sum(measured_in)
        total_out = sum(measured_out)
    else:
        # Never present partial (e.g. skipped-only 0-token) totals as full 15-question averages
        avg_in = None
        avg_out = None
        total_in = None
        total_out = None

    # Only report per-1,000-question cost when all 15 measurements are authentic and complete
    if complete_measurements:
        total_cost_inr = 0.0
        for r in results:
            if not r.get("llm_called"):
                continue
            item_cost = calculate_cost_inr(
                r["input_tokens"], r["output_tokens"], r.get("model", ""), settings
            )
            if item_cost is not None:
                total_cost_inr += item_cost
        cost_per_1000_inr = round((total_cost_inr / total_questions) * 1000.0, 2)
    else:
        cost_per_1000_inr = None

    valid_latencies = [
        float(r["latency_s"])
        for r in results
        if r.get("latency_s") is not None
        and r.get("provider_status") in {"ok", "skipped_llm"}
    ]
    avg_latency_s = (
        round(sum(valid_latencies) / len(valid_latencies), 3)
        if complete_measurements and valid_latencies
        else None
    )

    return {
        "total_questions": total_questions,
        "measured_questions": len(valid_token_rows),
        "missing_measurements_count": len(missing_items),
        "measurements_complete": complete_measurements,
        "llm_calls": llm_calls,
        "llm_skipped_calls": llm_skipped,
        "avg_input_tokens": avg_in,
        "avg_output_tokens": avg_out,
        "total_input_tokens": total_in,
        "total_output_tokens": total_out,
        "cost_per_1000_questions_inr": cost_per_1000_inr,
        "avg_latency_s": avg_latency_s,
        "good_answers_out_of_15": human_good_count,
        "scoring_status": (
            "human_reviewed" if human_good_count is not None else "pending_human_review"
        ),
        "missing_measurements": missing_items,
    }


def generate_human_scorecard_markdown(
    comparison: dict[str, Any],
    baseline_results: list[dict],
    optimized_results: list[dict],
    criteria: list[str],
) -> str:
    b = comparison["baseline"]
    o = comparison["optimized"]
    pricing = comparison["pricing_config"]

    def fmt(val: Any) -> str:
        return "N/A (missing provider usage)" if val is None else str(val)

    lines = [
        "# Brew Buddy — Human Review Scorecard & Cost Report",
        "",
        f"> **Executed At (UTC)**: `{comparison['executed_at']}`  ",
        f"> **KB Version Hash**: `{comparison['kb_version_hash']}` (`{comparison['kb_entry_count']}` entries)  ",
        f"> **Scoring Policy**: Human review required — AI answers are **never** automatically marked correct.",
        "",
        "## 1. Baseline vs. Optimized Summary",
        "",
        "| Version | Avg Input Tokens | Avg Output Tokens | Total Input Tokens | Total Output Tokens | Est. Cost / 1,000 Qs (₹) | Avg Latency (s) | LLM Calls | Good Answers (out of 15) |",
        "|---|---:|---:|---:|---:|---:|---:|---:|---|",
        f"| Baseline | {fmt(b['avg_input_tokens'])} | {fmt(b['avg_output_tokens'])} | {fmt(b['total_input_tokens'])} | {fmt(b['total_output_tokens'])} | {fmt(b['cost_per_1000_questions_inr'])} | {fmt(b['avg_latency_s'])} | {b['llm_calls']} | {b['good_answers_out_of_15'] if b['good_answers_out_of_15'] is not None else 'PENDING HUMAN REVIEW'} |",
        f"| Optimized | {fmt(o['avg_input_tokens'])} | {fmt(o['avg_output_tokens'])} | {fmt(o['total_input_tokens'])} | {fmt(o['total_output_tokens'])} | {fmt(o['cost_per_1000_questions_inr'])} | {fmt(o['avg_latency_s'])} | {o['llm_calls']} | {o['good_answers_out_of_15'] if o['good_answers_out_of_15'] is not None else 'PENDING HUMAN REVIEW'} |",
        "",
        "## 2. Cost Formula & Configurable Model Pricing",
        "",
        "```text",
        COST_FORMULA_TEXT,
        "```",
        "",
        f"- **Baseline Model**: `{pricing['baseline_model']}` — `${pricing['baseline_input_usd_per_1m']}/1M` input, `${pricing['baseline_output_usd_per_1m']}/1M` output",
        f"- **Optimized Small Model**: `{pricing['small_model']}` — `${pricing['small_input_usd_per_1m']}/1M` input, `${pricing['small_output_usd_per_1m']}/1M` output",
        f"- **Optimized Large Model**: `{pricing['large_model']}` — `${pricing['large_input_usd_per_1m']}/1M` input, `${pricing['large_output_usd_per_1m']}/1M` output",
        f"- **USD → INR Rate**: `₹{pricing['usd_to_inr']}` per USD (configurable via `USD_TO_INR` in `ai-service/.env`)",
        "- Deterministic rule responses (`llm_called = false`) consume `0` input tokens and `0` output tokens (`₹0.00`).",
        "",
        "## 3. Question-by-Question Human Review Scorecard",
        "",
        "Mark each cell `[ ] Good / [ ] Bad` against `eval/expected.md`.",
        "",
        "| # | Question | Expected Criterion | Baseline Status / Answer Preview | Optimized Route & KB IDs | Optimized Status / Answer Preview | Baseline Human Grade | Optimized Human Grade |",
        "|---:|---|---|---|---|---|---|---|",
    ]

    for idx, (br, orow) in enumerate(zip(baseline_results, optimized_results), start=1):
        crit = criteria[idx - 1] if idx - 1 < len(criteria) else "See eval/expected.md"
        b_preview = (br.get("answer") or f"MISSING ({br.get('provider_status')})").replace("\n", " ")[:110]
        o_preview = (orow.get("answer") or f"MISSING ({orow.get('provider_status')})").replace("\n", " ")[:110]
        kb_ids = ", ".join(orow.get("retrieved_kb_ids") or []) or "—"
        route = f"`{orow.get('route')}` ({kb_ids})"
        lines.append(
            f"| {idx} | {br['question']} | {crit} | {b_preview} | {route} | {o_preview} | [ ] Good / [ ] Bad | [ ] Good / [ ] Bad |"
        )

    return "\n".join(lines) + "\n"


def run_benchmark(
    settings: Optional[Settings] = None,
    baseline_llm_callable: Optional[Callable[[str, str], tuple[str, Optional[int], Optional[int]]]] = None,
    optimized_provider: Optional[GeminiProvider] = None,
    questions_path: Optional[Path] = None,
    results_dir: Optional[Path] = None,
    inter_request_delay_s: Optional[float] = None,
) -> dict[str, Any]:
    cfg = settings or get_settings()
    q_path = questions_path or (cfg.eval_path / "questions.txt")
    res_dir = results_dir or cfg.results_path
    res_dir.mkdir(parents=True, exist_ok=True)

    entries = load_kb_entries(cfg.kb_path)
    kb_hash = compute_kb_version_hash(entries)

    questions = [
        q.strip()
        for q in q_path.read_text(encoding="utf-8").splitlines()
        if q.strip()
    ]

    is_live_run = (
        baseline_llm_callable is None
        and optimized_provider is None
        and cfg.llm_configured
    )
    delay_s = (
        inter_request_delay_s
        if inter_request_delay_s is not None
        else (4.2 if is_live_run else 0.0)
    )

    # Ensure unconfigured Settings passed in unit tests never leak live .env key
    effective_baseline_callable = baseline_llm_callable
    if effective_baseline_callable is None and not cfg.llm_configured:
        from app.llm_provider import LLMProviderError

        def _unconfigured_baseline(_system: str, _user: str):
            raise LLMProviderError(
                "GEMINI_API_KEY is not configured.", status="provider_unavailable"
            )

        effective_baseline_callable = _unconfigured_baseline

    # 1. Run Original Baseline (untouched whole-KB behavior)
    baseline_results = []
    for idx, q in enumerate(questions):
        res = baseline_module.answer(q, llm_callable=effective_baseline_callable)
        baseline_results.append(res)
        if delay_s > 0 and idx < len(questions) - 1:
            time.sleep(delay_s)

    if delay_s > 0:
        time.sleep(delay_s)

    # 2. Run Optimized Brew Buddy
    buddy = OptimizedBrewBuddy(
        entries=entries,
        provider=optimized_provider or GeminiProvider(cfg),
        settings=cfg,
    )
    optimized_results = []
    for idx, q in enumerate(questions):
        res = buddy.answer(q)
        optimized_results.append(res)
        if delay_s > 0 and res.get("llm_called") and idx < len(questions) - 1:
            time.sleep(delay_s)

    human_scores = _load_human_scores(res_dir)
    baseline_summary = summarize_results(
        baseline_results,
        cfg,
        human_good_count=human_scores.get("baseline_good_out_of_15"),
    )
    optimized_summary = summarize_results(
        optimized_results,
        cfg,
        human_good_count=human_scores.get("optimized_good_out_of_15"),
    )

    token_savings_pct = None
    if (
        baseline_summary["measurements_complete"]
        and optimized_summary["measurements_complete"]
        and baseline_summary["total_input_tokens"]
    ):
        token_savings_pct = round(
            (
                (
                    baseline_summary["total_input_tokens"]
                    - optimized_summary["total_input_tokens"]
                )
                / baseline_summary["total_input_tokens"]
            )
            * 100.0,
            2,
        )

    cost_savings_pct = None
    if (
        baseline_summary["cost_per_1000_questions_inr"] is not None
        and optimized_summary["cost_per_1000_questions_inr"] is not None
        and baseline_summary["cost_per_1000_questions_inr"] > 0
    ):
        cost_savings_pct = round(
            (
                (
                    baseline_summary["cost_per_1000_questions_inr"]
                    - optimized_summary["cost_per_1000_questions_inr"]
                )
                / baseline_summary["cost_per_1000_questions_inr"]
            )
            * 100.0,
            2,
        )

    comparison = {
        "executed_at": datetime.now(timezone.utc).isoformat(),
        "kb_entry_count": len(entries),
        "kb_version_hash": kb_hash,
        "cost_formula": COST_FORMULA_TEXT,
        "pricing_config": {
            "baseline_model": cfg.gemini_baseline_model,
            "large_model": cfg.gemini_large_model,
            "small_model": cfg.gemini_small_model,
            "baseline_input_usd_per_1m": cfg.baseline_input_usd_per_1m,
            "baseline_output_usd_per_1m": cfg.baseline_output_usd_per_1m,
            "large_input_usd_per_1m": cfg.large_input_usd_per_1m,
            "large_output_usd_per_1m": cfg.large_output_usd_per_1m,
            "small_input_usd_per_1m": cfg.small_input_usd_per_1m,
            "small_output_usd_per_1m": cfg.small_output_usd_per_1m,
            "usd_to_inr": cfg.usd_to_inr,
        },
        "baseline": baseline_summary,
        "optimized": optimized_summary,
        "deltas": {
            "input_token_reduction_pct": token_savings_pct,
            "cost_reduction_pct": cost_savings_pct,
            "llm_calls_avoided": baseline_summary["llm_calls"]
            - optimized_summary["llm_calls"],
        },
    }

    (res_dir / "baseline.json").write_text(
        json.dumps(baseline_results, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (res_dir / "optimized.json").write_text(
        json.dumps(optimized_results, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (res_dir / "comparison.json").write_text(
        json.dumps(comparison, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    criteria = _load_expected_criteria(cfg.eval_path / "expected.md")
    scorecard_md = generate_human_scorecard_markdown(
        comparison, baseline_results, optimized_results, criteria
    )
    (res_dir / "human_scorecard.md").write_text(scorecard_md, encoding="utf-8")

    return comparison


if __name__ == "__main__":
    summary = run_benchmark()
    print(json.dumps(summary, indent=2, ensure_ascii=False))
