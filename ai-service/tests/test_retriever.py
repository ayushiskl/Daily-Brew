from app.config import get_settings
from app.kb_loader import load_kb_entries
from app.retriever import BM25Retriever, normalize_question


def _build_retriever() -> BM25Retriever:
    entries = load_kb_entries(get_settings().kb_path)
    return BM25Retriever(entries)


def test_hinglish_normalization_expands_domain_terms():
    norm = normalize_question("cold brew kitne din chalega fridge mein?")
    assert "shelf life" in norm
    assert "refrigerated" in norm


def test_bm25_retrieves_relevant_top_k_for_english_and_hinglish():
    retriever = _build_retriever()

    res_brew = retriever.retrieve("How do I make cold brew at home?", top_k=3)
    assert 1 <= len(res_brew) <= 3
    assert "kb-002" in [r.entry.id for r in res_brew[:2]]

    res_hinglish_storage = retriever.retrieve("cold brew kitne din chalega fridge mein?", top_k=3)
    assert "kb-001" in [r.entry.id for r in res_hinglish_storage[:2]]

    res_hinglish_brew = retriever.retrieve(
        "ghar pe cold brew kaise banaye aur kitne ghante steep karna hai?", top_k=3
    )
    assert "kb-002" in [r.entry.id for r in res_hinglish_brew[:2]]

    res_caffeine = retriever.retrieve("How much caffeine in cold brew vs instant coffee?", top_k=3)
    assert "kb-005" in [r.entry.id for r in res_caffeine[:2]]

    res_hazelnut = retriever.retrieve("Does Hazelnut Cold Brew have added sugar or allergens?", top_k=3)
    top_ids = [r.entry.id for r in res_hazelnut]
    assert "kb-009" in top_ids or "kb-007" in top_ids


def test_bm25_never_returns_entire_kb():
    retriever = _build_retriever()
    results = retriever.retrieve("Daily Brew Classic Cold Brew price", top_k=3)
    assert len(results) <= 3
    assert len(results) < len(retriever.entries)
