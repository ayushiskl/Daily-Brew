from app.config import get_settings
from app.kb_loader import load_kb_entries
from app.retriever import BM25Retriever
from app.rules import (
    classify_medical_category,
    enforce_medical_safety,
    evaluate_post_retrieval_unknown,
    evaluate_pre_rules,
    is_angry_customer,
    is_off_topic_query,
    is_order_status_query,
)


def test_medical_rules_cover_pregnancy_heart_and_medication():
    assert classify_medical_category("Is it okay to drink cold brew during pregnancy?") == "medical_pregnancy"
    assert classify_medical_category("I have a heart condition, can I drink coffee?") == "medical_heart"
    assert classify_medical_category("I take prescription medication daily, is caffeine fine?") == "medical_medication"
    assert classify_medical_category("How do I store coffee beans?") is None

    pre = evaluate_pre_rules("Is coffee safe during pregnancy?")
    assert pre.rule_triggered == "medical_pregnancy"
    assert pre.skip_llm is False
    assert "consult their doctor" in (pre.extra_system_instructions or "").lower()


def test_order_status_rule_skips_llm_without_false_positives():
    # True order-status lookups -> must skip LLM and escalate
    true_cases = [
        "Where is my order DB10231?",
        "My order hasn't arrived yet",
        "Can you check my order status?",
        "mera order kahan hai?",
        "I never got my coffee, track AWB DL883201",
    ]
    for q in true_cases:
        assert is_order_status_query(q) is True, f"Expected order-status for: {q}"
        decision = evaluate_pre_rules(q)
        assert decision.skip_llm is True
        assert decision.escalated is True

    # Unrelated policy/FAQ questions mentioning "order" or "shipping" -> must NOT trigger order-status
    false_cases = [
        "How many days does shipping usually take and is there free delivery?",
        "How do I place a bulk corporate order?",
        "Can I apply two promo codes per order?",
        "What is your return policy?",
        "How much caffeine is in cold brew?",
    ]
    for q in false_cases:
        assert is_order_status_query(q) is False, f"False positive order-status for: {q}"


def test_angry_customer_and_angry_order_status_rules():
    angry_order = "This is ridiculous!! My order hasn't arrived yet and nobody is replying, terrible service!"
    assert is_angry_customer(angry_order) is True
    decision = evaluate_pre_rules(angry_order)
    assert decision.rule_triggered == "angry_order_status"
    assert decision.skip_llm is True
    assert decision.escalated is True
    assert "sorry" in (decision.fixed_answer or "").lower()

    angry_product = "This is terrible!! The jar tastes weird!"
    decision2 = evaluate_pre_rules(angry_product)
    assert decision2.rule_triggered == "angry_customer"
    assert decision2.skip_llm is False
    assert decision2.escalated is True


def test_off_topic_rule_handles_irrelevant_queries():
    assert is_off_topic_query("Who won the IPL last year?") is True
    decision = evaluate_pre_rules("Who won the IPL last year?")
    assert decision.rule_triggered == "off_topic"
    assert decision.skip_llm is True
    assert decision.escalated is False


def test_unknown_insufficient_kb_rule_catches_out_of_kb_questions():
    entries = load_kb_entries(get_settings().kb_path)
    retriever = BM25Retriever(entries)

    q_goa = "Do you have a physical café in Goa where I can buy cold brew?"
    retrieved_goa = retriever.retrieve(q_goa, top_k=3)
    decision_goa = evaluate_post_retrieval_unknown(q_goa, retrieved_goa)
    assert decision_goa is not None
    assert decision_goa.rule_triggered == "unknown_insufficient_kb"
    assert decision_goa.skip_llm is True
    assert "does not contain sufficient information" in (decision_goa.fixed_answer or "").lower()

    q_nonsense = "xylophone quantum nebula"
    retrieved_none = retriever.retrieve(q_nonsense, top_k=3)
    decision_none = evaluate_post_retrieval_unknown(q_nonsense, retrieved_none)
    assert decision_none is not None
    assert decision_none.skip_llm is True


def test_enforce_medical_safety_appends_doctor_disclaimer_if_missing():
    safe = enforce_medical_safety("Cold brew has 150 mg caffeine.", "medical_pregnancy")
    assert "consult your doctor" in safe.lower()
    assert "food, not medicine" in safe.lower()
