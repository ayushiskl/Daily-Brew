# baseline.py: the naive version. Sends the WHOLE knowledge base every time.
# Preserved faithfully from the Daily Brew assignment starter code.
# Do NOT optimize this file; compare optimized.py directly against it.
import glob
import json
import time
from pathlib import Path
from typing import Callable, Optional

from app.config import get_settings
from app.llm_provider import GeminiProvider

AI_SERVICE_DIR = Path(__file__).resolve().parent


def load_kb() -> str:
    kb_glob = str(AI_SERVICE_DIR / "kb" / "*")
    text = ""
    for path in sorted(glob.glob(kb_glob)):
        if Path(path).is_file():
            text += open(path, encoding="utf-8").read() + "\n"
    return text


SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""


def call_llm(system: str, user: str):
    """Plug in your provider here (Gemini via configurable GeminiProvider).
    Must return: (answer_text, input_tokens, output_tokens).
    Uses authentic provider token usage metadata; raises on provider error."""
    settings = get_settings()
    provider = GeminiProvider(settings)
    result = provider.generate(
        system_prompt=system,
        user_prompt=user,
        model_name=settings.gemini_baseline_model,
    )
    if result.provider_status != "ok":
        raise RuntimeError(result.error or f"Provider status: {result.provider_status}")
    return (result.answer, result.input_tokens, result.output_tokens)


def answer(
    question: str,
    llm_callable: Optional[Callable[[str, str], tuple[str, Optional[int], Optional[int]]]] = None,
) -> dict:
    settings = get_settings()
    kb = load_kb()
    caller = llm_callable or call_llm
    start = time.perf_counter()
    try:
        text, tok_in, tok_out = caller(SYSTEM_PROMPT.format(kb=kb), question)
        latency_s = round(time.perf_counter() - start, 3)
        return {
            "question": question,
            "answer": text,
            "model": settings.gemini_baseline_model,
            "input_tokens": tok_in,
            "output_tokens": tok_out,
            "latency_s": latency_s,
            "llm_called": True,
            "provider_status": "ok",
            "error": None,
        }
    except Exception as exc:
        latency_s = round(time.perf_counter() - start, 3)
        return {
            "question": question,
            "answer": None,
            "model": settings.gemini_baseline_model,
            "input_tokens": None,
            "output_tokens": None,
            "latency_s": latency_s,
            "llm_called": True,
            "provider_status": "provider_unavailable"
            if "not configured" in str(exc).lower()
            else "provider_error",
            "error": str(exc),
        }


def run_baseline_eval(
    questions_path: Optional[Path] = None,
    output_path: Optional[Path] = None,
    llm_callable: Optional[Callable[[str, str], tuple[str, Optional[int], Optional[int]]]] = None,
) -> list[dict]:
    settings = get_settings()
    q_path = questions_path or (settings.eval_path / "questions.txt")
    out_path = output_path or (settings.results_path / "baseline.json")

    questions = [
        q.strip()
        for q in q_path.read_text(encoding="utf-8").splitlines()
        if q.strip()
    ]
    results = [answer(q, llm_callable=llm_callable) for q in questions]

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return results


if __name__ == "__main__":
    eval_results = run_baseline_eval()
    print("done:", len(eval_results), "questions -> results/baseline.json")
