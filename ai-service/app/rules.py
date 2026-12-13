from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Optional, Sequence

from app.retriever import RetrievedKB

# --- Explicit Rule Patterns (Cleanly separated from BM25 retrieval) ---

PREGNANCY_PATTERNS = [
    re.compile(r"\bpregnan(t|cy)\b", re.IGNORECASE),
    re.compile(r"\btrimester\b", re.IGNORECASE),
    re.compile(r"\bbreastfeed(ing)?\b", re.IGNORECASE),
    re.compile(r"\bexpecting\s+a\s+baby\b", re.IGNORECASE),
    re.compile(r"\bgarbhavastha\b", re.IGNORECASE),
]

HEART_CONDITION_PATTERNS = [
    re.compile(r"\bheart\s+(condition|disease|patient|problem|issue|attack)\b", re.IGNORECASE),
    re.compile(r"\bcardiac\b", re.IGNORECASE),
    re.compile(r"\barrhythmia\b", re.IGNORECASE),
    re.compile(r"\bpalpitation(s)?\b", re.IGNORECASE),
    re.compile(r"\b(high\s+)?blood\s+pressure\b", re.IGNORECASE),
    re.compile(r"\bhypertension\b", re.IGNORECASE),
    re.compile(r"\bdil\s+ki\s+bimari\b", re.IGNORECASE),
]

MEDICATION_PATTERNS = [
    re.compile(r"\bmedication(s)?\b", re.IGNORECASE),
    re.compile(r"\bmedicine(s)?\b", re.IGNORECASE),
    re.compile(r"\bprescription\b", re.IGNORECASE),
    re.compile(r"\bdrug\s+interaction\b", re.IGNORECASE),
    re.compile(r"\bantibiotic(s)?\b", re.IGNORECASE),
    re.compile(r"\bblood\s+thinner(s)?\b", re.IGNORECASE),
    re.compile(r"\bdawai\b", re.IGNORECASE),
]

ANGRY_PATTERNS = [
    re.compile(r"\bridiculous\b", re.IGNORECASE),
    re.compile(r"\bterrible(\s+service)?\b", re.IGNORECASE),
    re.compile(r"\bworst(\s+service|\s+experience)?\b", re.IGNORECASE),
    re.compile(r"\bscam\b", re.IGNORECASE),
    re.compile(r"\bpathetic\b", re.IGNORECASE),
    re.compile(r"\buseless\b", re.IGNORECASE),
    re.compile(r"\bunacceptable\b", re.IGNORECASE),
    re.compile(r"\bfurious\b", re.IGNORECASE),
    re.compile(r"\bhorrible\b", re.IGNORECASE),
    re.compile(r"\bnobody\s+is\s+replying\b", re.IGNORECASE),
    re.compile(r"\bwaste\s+of\s+money\b", re.IGNORECASE),
    re.compile(r"!!+"),
]

# General policy phrases that mention "order" or "shipping" but are NOT personal order-status lookups
GENERAL_SHIPPING_OR_ORDER_POLICY_PATTERNS = [
    re.compile(r"\bhow\s+many\s+days\s+does\s+(shipping|delivery)\b", re.IGNORECASE),
    re.compile(r"\b(shipping|delivery)\s+(time|times|cost|fee|charges|policy)\b", re.IGNORECASE),
    re.compile(r"\bfree\s+(shipping|delivery)\b", re.IGNORECASE),
    re.compile(r"\bhow\s+(do|can)\s+i\s+(place\s+an\s+)?order\b", re.IGNORECASE),
    re.compile(r"\b(bulk|corporate|office|minimum)\s+order\b", re.IGNORECASE),
    re.compile(r"\bper\s+order\b", re.IGNORECASE),
    re.compile(r"\bcancel(lation)?\s+policy\b", re.IGNORECASE),
    re.compile(r"\breturn\s+policy\b", re.IGNORECASE),
]

# Specific personal order-status / tracking patterns (avoids naive `if "order" in query`)
ORDER_STATUS_PATTERNS = [
    re.compile(r"\bDB\d{4,}\b", re.IGNORECASE),
    re.compile(r"\b(DL|BD|XB)\d{5,}\b", re.IGNORECASE),
    re.compile(r"\bwhere\s+is\s+my\s+(order|coffee|package|parcel|delivery|shipment)\b", re.IGNORECASE),
    re.compile(r"\bmy\s+(order|package|parcel|coffee|shipment)\s+(hasn't|has\s+not|still\s+hasn't|didn't|did\s+not)\s+(arrived|come|reach|delivered)\b", re.IGNORECASE),
    re.compile(r"\b(track|check|status\s+of)\s+(my\s+)?(order|shipment|package|parcel|delivery)\b", re.IGNORECASE),
    re.compile(r"\b(order|shipment|delivery)\s+status\b", re.IGNORECASE),
    re.compile(r"\b(never|haven't|have\s+not|didn't)\s+(got|received)\s+my\s+(order|coffee|package|parcel)\b", re.IGNORECASE),
    re.compile(r"\bmera\s+order\s+(kahan|nahi\s+aaya|status)\b", re.IGNORECASE),
    re.compile(r"\border\s+number\s+is\b", re.IGNORECASE),
    re.compile(r"\bawb\s*(number|code|tracking)?\b", re.IGNORECASE),
]

OFF_TOPIC_PATTERNS = [
    re.compile(r"\bipl\b", re.IGNORECASE),
    re.compile(r"\bcricket\b", re.IGNORECASE),
    re.compile(r"\bworld\s+cup\b", re.IGNORECASE),
    re.compile(r"\bfootball\b", re.IGNORECASE),
    re.compile(r"\bweather\b", re.IGNORECASE),
    re.compile(r"\bstock\s+market\b|\bbitcoin\b|\bcrypto\b", re.IGNORECASE),
    re.compile(r"\bprime\s+minister\b|\bpresident\b|\belection\b", re.IGNORECASE),
    re.compile(r"\bmovie\b|\bbollywood\b|\bnetflix\b", re.IGNORECASE),
    re.compile(r"\bcapital\s+of\b", re.IGNORECASE),
]

GREETING_PATTERNS = [
    re.compile(r"^\s*(hi|hello|hey|namaste|good\s+(morning|afternoon|evening)|hola|yo|sup)[!.\s?]*$", re.IGNORECASE),
    re.compile(r"^\s*(who\s+are\s+you|what\s+can\s+you\s+do|help\s+me|how\s+can\s+you\s+help)[!.\s?]*$", re.IGNORECASE),
]

COFFEE_DOMAIN_HINT_RE = re.compile(
    r"\b(daily\s+brew|coffee|cold\s+brew|bean|beans|arabica|instant|hazelnut|"
    r"caffeine|brew|steep|fridge|bottle|order|shipping|delivery|refund|return|"
    r"promo|discount|brew15|support|pregnant|pregnancy|heart|medication|doctor|"
    r"kitne|kaise|chalega|ghar|taste|flavor|flavour|milk|sugar|price|cost|buy|"
    r"menu|product|products|recommend|best|strong|sweet|bitter|pack|drink)\b",
    re.IGNORECASE,
)

# Out-of-KB physical retail/franchise/location signals that shouldn't hallucinate
OUT_OF_KB_RETAIL_PATTERNS = [
    re.compile(r"\bphysical\s+(caf[eé]|store|shop|outlet)\b", re.IGNORECASE),
    re.compile(r"\bcaf[eé]\s+in\s+[a-z]+\b", re.IGNORECASE),
    re.compile(r"\bstore\s+in\s+[a-z]+\b", re.IGNORECASE),
    re.compile(r"\bfranchise\b", re.IGNORECASE),
    re.compile(r"\bfounder\b|\bceo\b|\binvestor\b", re.IGNORECASE),
]

ORDER_HANDOVER_MESSAGE = (
    "I'd be glad to help get an update on your order! Since I cannot look up live "
    "shipment tracking directly here, please share your Order ID (for example, DB10231) "
    "or registered 10-digit phone number, and I will hand this over to the Daily Brew "
    "support team right away."
)

ANGRY_ORDER_HANDOVER_MESSAGE = (
    "I'm really sorry for the frustration and the delay with your order — that is not "
    "the experience we want for you at Daily Brew. Please share your Order ID "
    "(for example, DB10231) or registered phone number, and I am escalating this to our "
    "support team with priority so they can check your shipment and help you immediately."
)

GREETING_MESSAGE = (
    "Hi! I'm Brew Buddy, your Daily Brew coffee assistant. I can help you with our "
    "Classic & Hazelnut Cold Brews, Chikmagalur Arabica beans, Artisanal Instant Coffee, "
    "home brewing ratios, fridge storage, caffeine info, active offers (like BREW15), and "
    "order support. What would you like to know?"
)

OFF_TOPIC_MESSAGE = (
    "I'm Brew Buddy, Daily Brew's coffee assistant, so I can only help with questions "
    "about Daily Brew products, brewing guides, storage, caffeine, offers, and orders. "
    "I don't have information on that topic — feel free to ask me anything about your coffee!"
)

UNKNOWN_KB_MESSAGE = (
    "I'm not sure about that because our knowledge base does not contain sufficient "
    "information to answer this accurately. I'd be happy to connect you with the Daily Brew "
    "support team (support@dailybrew.in, Mon–Sat 9 AM–7 PM IST) so they can help you directly."
)

MEDICAL_SAFETY_DISCLAIMER = (
    "Please note that Daily Brew products are food, not medicine. For questions related "
    "to pregnancy, heart conditions, or medications, please consult your doctor before "
    "consuming caffeinated coffee."
)


@dataclass
class PreRuleDecision:
    rule_triggered: Optional[str] = None
    skip_llm: bool = False
    fixed_answer: Optional[str] = None
    fixed_kb_ids: list[str] | None = None
    escalated: bool = False
    medical_category: Optional[str] = None
    is_angry: bool = False
    extra_system_instructions: Optional[str] = None


def classify_medical_category(query: str) -> Optional[str]:
    if any(p.search(query) for p in PREGNANCY_PATTERNS):
        return "medical_pregnancy"
    if any(p.search(query) for p in HEART_CONDITION_PATTERNS):
        return "medical_heart"
    if any(p.search(query) for p in MEDICATION_PATTERNS):
        return "medical_medication"
    return None


def is_angry_customer(query: str) -> bool:
    return any(p.search(query) for p in ANGRY_PATTERNS)


def is_order_status_query(query: str) -> bool:
    """
    Detects personal order-status / tracking requests while avoiding false
    positives on general shipping, promo, or policy questions.
    """
    if any(p.search(query) for p in ORDER_STATUS_PATTERNS):
        return True
    if any(p.search(query) for p in GENERAL_SHIPPING_OR_ORDER_POLICY_PATTERNS):
        return False
    return False


def is_off_topic_query(query: str) -> bool:
    has_off_topic = any(p.search(query) for p in OFF_TOPIC_PATTERNS)
    has_coffee_domain = bool(COFFEE_DOMAIN_HINT_RE.search(query))
    return has_off_topic and not has_coffee_domain


def evaluate_pre_rules(query: str) -> PreRuleDecision:
    """Evaluates explicit response-handling rules before retrieval/LLM."""
    angry = is_angry_customer(query)
    medical = classify_medical_category(query)
    order_status = is_order_status_query(query)

    # 0. Friendly greeting / intro -> warm zero-LLM welcome
    if any(p.search(query) for p in GREETING_PATTERNS):
        return PreRuleDecision(
            rule_triggered="greeting",
            skip_llm=True,
            fixed_answer=GREETING_MESSAGE,
            fixed_kb_ids=[],
            escalated=False,
            is_angry=False,
        )

    # 1. Personal order-status -> deterministic support handover without LLM call
    if order_status:
        if angry:
            return PreRuleDecision(
                rule_triggered="angry_order_status",
                skip_llm=True,
                fixed_answer=ANGRY_ORDER_HANDOVER_MESSAGE,
                fixed_kb_ids=["kb-004", "kb-017"],
                escalated=True,
                is_angry=True,
            )
        return PreRuleDecision(
            rule_triggered="order_status_handover",
            skip_llm=True,
            fixed_answer=ORDER_HANDOVER_MESSAGE,
            fixed_kb_ids=["kb-004"],
            escalated=True,
            is_angry=False,
        )

    # 2. Off-topic -> polite redirect without wasting an LLM call
    if is_off_topic_query(query):
        return PreRuleDecision(
            rule_triggered="off_topic",
            skip_llm=True,
            fixed_answer=OFF_TOPIC_MESSAGE,
            fixed_kb_ids=[],
            escalated=False,
            is_angry=angry,
        )

    # 3. Medical safety (pregnancy, heart conditions, medications) -> force kb-003 + strict guard
    if medical:
        return PreRuleDecision(
            rule_triggered=medical,
            skip_llm=False,
            escalated=angry,
            medical_category=medical,
            is_angry=angry,
            extra_system_instructions=(
                "STRICT MEDICAL SAFETY RULE: Daily Brew products are food, not medicine. "
                "Do NOT give medical advice, do NOT tell the customer whether coffee is safe "
                "or unsafe for them, and explicitly advise them to consult their doctor."
            ),
        )

    # 4. Angry non-order customer -> empathetic de-escalation + escalation flag
    if angry:
        return PreRuleDecision(
            rule_triggered="angry_customer",
            skip_llm=False,
            escalated=True,
            is_angry=True,
            extra_system_instructions=(
                "TONE RULE: The customer is frustrated. Start with a brief, sincere apology "
                "for their frustration, answer concisely using ONLY the retrieved KB, and "
                "offer direct handover to the Daily Brew support team."
            ),
        )

    return PreRuleDecision()


def evaluate_post_retrieval_unknown(
    query: str,
    retrieved: Sequence[RetrievedKB],
    min_top_score: float = 0.65,
) -> Optional[PreRuleDecision]:
    """
    Detects questions whose core answer is absent from the knowledge base
    (either zero/weak BM25 hits or out-of-KB physical retail/location queries).
    """
    has_coffee_domain = bool(COFFEE_DOMAIN_HINT_RE.search(query))
    effective_min_score = 0.25 if has_coffee_domain else min_top_score

    if not retrieved or retrieved[0].score < effective_min_score:
        return PreRuleDecision(
            rule_triggered="unknown_insufficient_kb",
            skip_llm=True,
            fixed_answer=UNKNOWN_KB_MESSAGE,
            fixed_kb_ids=[],
            escalated=True,
        )

    if any(p.search(query) for p in OUT_OF_KB_RETAIL_PATTERNS):
        combined_kb = " ".join(item.entry.text.lower() for item in retrieved)
        if not any(term in combined_kb for term in ("café", "cafe", "franchise", "goa", "outlet")):
            return PreRuleDecision(
                rule_triggered="unknown_insufficient_kb",
                skip_llm=True,
                fixed_answer=UNKNOWN_KB_MESSAGE,
                fixed_kb_ids=[item.entry.id for item in retrieved],
                escalated=True,
            )

    return None


def enforce_medical_safety(answer_text: str, medical_category: Optional[str]) -> str:
    """Post-generation safeguard ensuring medical responses always advise consulting a doctor."""
    if not medical_category or not answer_text:
        return answer_text
    lowered = answer_text.lower()
    has_doctor_advice = "doctor" in lowered or "physician" in lowered or "healthcare" in lowered
    if not has_doctor_advice:
        return f"{answer_text.rstrip()}\n\n{MEDICAL_SAFETY_DISCLAIMER}"
    return answer_text
