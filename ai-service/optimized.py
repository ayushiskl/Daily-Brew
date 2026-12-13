"""
optimized.py — Cost- and quality-optimized Brew Buddy pipeline (separate from baseline.py).

Pipeline:
  Customer query
    -> Question normalization (EN + Hinglish)
    -> Explicit pre-rules (order-status skip-LLM, off-topic skip-LLM, medical/angry flags)
    -> BM25 Knowledge Base retrieval & relevance ranking (Top 2-3 KB entries)
    -> Post-retrieval unknown/insufficient-KB guard
    -> Compact grounded LLM prompt with small/large model routing
    -> Post-LLM medical safety enforcement
"""
from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Optional, Sequence

from app.config import Settings, get_settings
from app.kb_loader import KBEntry, format_kb_entries_for_prompt, load_kb_entries
from app.llm_provider import GeminiProvider, LLMCallResult
from app.retriever import BM25Retriever, detect_hinglish, normalize_question
from app.rules import (
    enforce_medical_safety,
    evaluate_post_retrieval_unknown,
    evaluate_pre_rules,
)

COMPACT_SYSTEM_PROMPT = """You are Brew Buddy, Daily Brew specialty coffee's warm, helpful, and clear assistant.
Answer ONLY using the retrieved knowledge base entries below.
Give a direct, easy-to-read answer in 2-4 crisp sentences (or short bullet points if helpful), matching the customer's language (English or Hinglish).
If the retrieved entries do not contain enough information to answer the question, clearly say our knowledge base does not have that detail and offer to connect the customer to Daily Brew support (support@dailybrew.in).
Never give medical advice or invent facts outside the retrieved entries.
{extra_rules}
RETRIEVED KNOWLEDGE BASE:
{kb}
"""


class OptimizedBrewBuddy:
    def __init__(
        self,
        entries: Optional[Sequence[KBEntry]] = None,
        provider: Optional[GeminiProvider] = None,
        settings: Optional[Settings] = None,
    ):
        self.settings = settings or get_settings()
        self.entries = (
            list(entries)
            if entries is not None
            else load_kb_entries(self.settings.kb_path)
        )
        self.entry_by_id = {entry.id: entry for entry in self.entries}
        self.retriever = BM25Retriever(self.entries)
        self.provider = provider or GeminiProvider(self.settings)

    def _select_model(self, query: str, medical_category: Optional[str], is_angry: bool) -> str:
        # Route sensitive, angry, or nuanced Hinglish queries to the stronger tier;
        # route straightforward factual lookups to the cheaper Flash-Lite tier.
        if medical_category or is_angry or detect_hinglish(query):
            return self.settings.gemini_large_model
        return self.settings.gemini_small_model

    def answer(self, question: str) -> dict:
        start = time.perf_counter()
        normalized_query = normalize_question(question)

        # Stage 1: Explicit response-handling rules (separate from retrieval)
        pre_rule = evaluate_pre_rules(question)
        if pre_rule.skip_llm and pre_rule.fixed_answer is not None:
            latency_s = round(time.perf_counter() - start, 4)
            return {
                "question": question,
                "normalized_question": normalized_query,
                "answer": pre_rule.fixed_answer,
                "retrieved_kb_ids": pre_rule.fixed_kb_ids or [],
                "model": "none (deterministic rule)",
                "input_tokens": 0,
                "output_tokens": 0,
                "latency_s": latency_s,
                "escalated": pre_rule.escalated,
                "llm_called": False,
                "rule_triggered": pre_rule.rule_triggered,
                "route": f"rule_skip_llm:{pre_rule.rule_triggered}",
                "provider_status": "skipped_llm",
                "error": None,
            }

        # Stage 2: BM25 Top-K retrieval (2-3 relevant entries, never the full KB)
        top_k = max(2, min(3, self.settings.top_k_retrieval))
        retrieved = self.retriever.retrieve(question, top_k=top_k)

        # Ensure kb-003 is always injected for medical queries
        if pre_rule.medical_category and "kb-003" in self.entry_by_id:
            if not any(item.entry.id == "kb-003" for item in retrieved):
                from app.retriever import RetrievedKB

                retrieved = [RetrievedKB(entry=self.entry_by_id["kb-003"], score=10.0)] + retrieved[: top_k - 1]
            else:
                retrieved.sort(key=lambda item: (0 if item.entry.id == "kb-003" else 1, -item.score))

        # Ensure kb-017 support details are available for angry customers
        if pre_rule.is_angry and "kb-017" in self.entry_by_id:
            if not any(item.entry.id == "kb-017" for item in retrieved):
                from app.retriever import RetrievedKB

                retrieved = retrieved[: top_k - 1] + [
                    RetrievedKB(entry=self.entry_by_id["kb-017"], score=1.0)
                ]

        # Stage 3: Post-retrieval unknown / insufficient KB check (skip for medical which always has kb-003)
        if not pre_rule.medical_category:
            unknown_decision = evaluate_post_retrieval_unknown(question, retrieved)
            if unknown_decision and unknown_decision.skip_llm:
                latency_s = round(time.perf_counter() - start, 4)
                return {
                    "question": question,
                    "normalized_question": normalized_query,
                    "answer": unknown_decision.fixed_answer,
                    "retrieved_kb_ids": unknown_decision.fixed_kb_ids or [],
                    "model": "none (insufficient KB rule)",
                    "input_tokens": 0,
                    "output_tokens": 0,
                    "latency_s": latency_s,
                    "escalated": unknown_decision.escalated,
                    "llm_called": False,
                    "rule_triggered": unknown_decision.rule_triggered,
                    "route": "rule_skip_llm:unknown_insufficient_kb",
                    "provider_status": "skipped_llm",
                    "error": None,
                }

        # Stage 4: Build compact grounded prompt with ONLY top 2-3 retrieved entries
        selected_entries = [item.entry for item in retrieved[:top_k]]
        retrieved_ids = [entry.id for entry in selected_entries]
        kb_block = format_kb_entries_for_prompt(selected_entries)
        extra_rules = (
            f"\n{pre_rule.extra_system_instructions}\n"
            if pre_rule.extra_system_instructions
            else ""
        )
        system_prompt = COMPACT_SYSTEM_PROMPT.format(
            extra_rules=extra_rules,
            kb=kb_block,
        )

        # Stage 5: Model routing + grounded LLM generation
        selected_model = self._select_model(
            question, pre_rule.medical_category, pre_rule.is_angry
        )
        llm_result: LLMCallResult = self.provider.generate(
            system_prompt=system_prompt,
            user_prompt=question,
            model_name=selected_model,
        )
        latency_s = round(time.perf_counter() - start, 3)

        if llm_result.provider_status != "ok" or not llm_result.answer:
            return {
                "question": question,
                "normalized_question": normalized_query,
                "answer": None,
                "retrieved_kb_ids": retrieved_ids,
                "model": selected_model,
                "input_tokens": llm_result.input_tokens,
                "output_tokens": llm_result.output_tokens,
                "latency_s": latency_s,
                "escalated": pre_rule.escalated or True,
                "llm_called": True,
                "rule_triggered": pre_rule.rule_triggered,
                "route": f"llm:{selected_model}",
                "provider_status": llm_result.provider_status,
                "error": llm_result.error,
            }

        final_answer = enforce_medical_safety(
            llm_result.answer, pre_rule.medical_category
        )
        answer_escalated = pre_rule.escalated or (
            "support team" in final_answer.lower()
            and "not contain sufficient information" in final_answer.lower()
        )

        return {
            "question": question,
            "normalized_question": normalized_query,
            "answer": final_answer,
            "retrieved_kb_ids": retrieved_ids,
            "model": selected_model,
            "input_tokens": llm_result.input_tokens,
            "output_tokens": llm_result.output_tokens,
            "latency_s": latency_s,
            "escalated": answer_escalated,
            "llm_called": True,
            "rule_triggered": pre_rule.rule_triggered,
            "route": f"llm:{selected_model}",
            "provider_status": "ok",
            "error": None,
        }


def answer(
    question: str,
    provider: Optional[GeminiProvider] = None,
    entries: Optional[Sequence[KBEntry]] = None,
) -> dict:
    buddy = OptimizedBrewBuddy(entries=entries, provider=provider)
    return buddy.answer(question)


def run_optimized_eval(
    questions_path: Optional[Path] = None,
    output_path: Optional[Path] = None,
    provider: Optional[GeminiProvider] = None,
) -> list[dict]:
    settings = get_settings()
    q_path = questions_path or (settings.eval_path / "questions.txt")
    out_path = output_path or (settings.results_path / "optimized.json")

    questions = [
        q.strip()
        for q in q_path.read_text(encoding="utf-8").splitlines()
        if q.strip()
    ]
    buddy = OptimizedBrewBuddy(provider=provider, settings=settings)
    results = [buddy.answer(q) for q in questions]

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return results


if __name__ == "__main__":
    eval_results = run_optimized_eval()
    print("done:", len(eval_results), "questions -> results/optimized.json")
