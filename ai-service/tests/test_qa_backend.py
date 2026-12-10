from app.config import Settings
from app.llm_provider import calculate_cost_inr
from app.rules import is_order_status_query


def test_cost_calculation_matches_exact_formula():
    cfg = Settings(
        gemini_baseline_model="gemini-2.5-flash",
        gemini_small_model="gemini-2.5-flash-lite",
        baseline_input_usd_per_1m=0.30,
        baseline_output_usd_per_1m=2.50,
        small_input_usd_per_1m=0.10,
        small_output_usd_per_1m=0.40,
        usd_to_inr=86.0,
    )

    # 1,000,000 input + 100,000 output on baseline => ($0.30 + $0.25) * 86 = ₹47.30
    cost_base = calculate_cost_inr(1_000_000, 100_000, "gemini-2.5-flash", cfg)
    assert cost_base == 47.3

    # 1,000,000 input + 100,000 output on small => ($0.10 + $0.04) * 86 = ₹12.04
    cost_small = calculate_cost_inr(1_000_000, 100_000, "gemini-2.5-flash-lite", cfg)
    assert cost_small == 12.04

    # Missing token usage returns None (never 0)
    assert calculate_cost_inr(None, 50, "gemini-2.5-flash", cfg) is None


def test_expanded_order_status_patterns_and_policy_exclusions():
    assert is_order_status_query("Can you track my shipment please?") is True
    assert is_order_status_query("What is the status of my parcel?") is True
    assert is_order_status_query("Can I cancel my order before it ships?") is False
    assert is_order_status_query("What is your refund policy for damaged items?") is False
