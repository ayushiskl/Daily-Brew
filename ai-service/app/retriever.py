from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import Sequence

from app.kb_loader import KBEntry

STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "am",
    "i", "me", "my", "we", "our", "you", "your", "it", "its", "this", "that",
    "in", "on", "at", "to", "for", "of", "with", "by", "from", "about",
    "and", "or", "but", "if", "do", "does", "did", "can", "could", "should",
    "would", "will", "have", "has", "had", "what", "when", "where", "which",
    "who", "how", "there", "any", "some", "please", "tell", "me", "hai", "hain",
    "kya", "mein", "me", "pe", "par", "ka", "ki", "ke", "ko", "se", "aur",
}

# Domain-focused Hinglish -> English expansion dictionary so BM25 retrieves
# accurately for bilingual Indian customer questions.
HINGLISH_PHRASE_EXPANSIONS: list[tuple[str, str]] = [
    ("kitne din chalega", "how long last shelf life days refrigerated opened"),
    ("kitne din tak", "how long last shelf life days"),
    ("kab tak chalega", "how long last shelf life days"),
    ("fridge mein", "refrigerated fridge storage"),
    ("fridge me", "refrigerated fridge storage"),
    ("ghar pe", "at home"),
    ("ghar par", "at home"),
    ("ghar mein", "at home"),
    ("kaise banaye", "how to make brew cold brew ratio"),
    ("kaise banate", "how to make brew cold brew ratio"),
    ("banane ka tarika", "how to make brew recipe"),
    ("kitne ghante", "hours steep time"),
    ("kitna time", "hours time"),
    ("steep karna", "steep fridge strain"),
    ("kitna caffeine", "caffeine mg bottle cup"),
    ("caffeine kitna", "caffeine mg bottle cup"),
    ("kitne ka hai", "price cost mrp pack"),
    ("daam kya", "price cost mrp"),
    ("kimat", "price cost mrp"),
    ("cheeni", "sugar added sugar ingredients"),
    ("delivery kitne din", "delivery business days shipping"),
    ("kitne din mein aayega", "delivery business days shipping"),
    ("toot gaya", "damaged broken replacement refund"),
    ("kharab", "spoiled damaged replacement refund"),
    ("paise wapas", "refund return"),
    ("garbhavastha", "pregnancy pregnant doctor"),
    ("dil ki bimari", "heart condition doctor"),
    ("dawai", "medication doctor"),
    ("order kahan hai", "order status support"),
    ("mera order", "order status support"),
]

TOKEN_RE = re.compile(r"[a-z0-9]+")


def normalize_question(query: str) -> str:
    """Normalizes whitespace/case and expands Hinglish terms into English search terms."""
    lowered = " ".join((query or "").lower().strip().split())
    expansions: list[str] = []
    for phrase, english in HINGLISH_PHRASE_EXPANSIONS:
        if phrase in lowered:
            expansions.append(english)

    if expansions:
        return f"{lowered} {' '.join(expansions)}"
    return lowered


def tokenize(text: str) -> list[str]:
    tokens = TOKEN_RE.findall(text.lower())
    return [tok for tok in tokens if tok not in STOPWORDS and len(tok) > 1]


def detect_hinglish(query: str) -> bool:
    lowered = (query or "").lower()
    hinglish_markers = (
        "kitne", "kitna", "kaise", "kahan", "chalega", "banaye", "ghar",
        "mein", "karna", "ghante", "dawai", "garbhavastha", "mera", "wapas",
        "nahi", "kya", "aayega", "cheeni",
    )
    words = set(TOKEN_RE.findall(lowered))
    return any(marker in words for marker in hinglish_markers)


@dataclass
class RetrievedKB:
    entry: KBEntry
    score: float


class BM25Retriever:
    """Lightweight, zero-bloat Okapi BM25 retriever over validated KB entries."""

    def __init__(self, entries: Sequence[KBEntry], k1: float = 1.5, b: float = 0.75):
        self.entries: list[KBEntry] = list(entries)
        self.k1 = k1
        self.b = b
        self._doc_tokens: list[list[str]] = []
        self._doc_freqs: list[Counter[str]] = []
        self._doc_lens: list[int] = []
        self._df: Counter[str] = Counter()
        self._avgdl: float = 0.0
        self._build_index()

    def _build_index(self) -> None:
        total_len = 0
        for entry in self.entries:
            # Repeat topic tokens once so topic matches receive natural BM25 salience
            combined = f"{entry.topic} {entry.topic} {entry.text}"
            tokens = tokenize(combined)
            self._doc_tokens.append(tokens)
            counts = Counter(tokens)
            self._doc_freqs.append(counts)
            self._doc_lens.append(len(tokens))
            total_len += len(tokens)
            for term in counts:
                self._df[term] += 1

        self._avgdl = (total_len / len(self.entries)) if self.entries else 1.0

    def _idf(self, term: str) -> float:
        n_docs = len(self.entries)
        df = self._df.get(term, 0)
        if df == 0 or n_docs == 0:
            return 0.0
        return math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))

    def retrieve(self, query: str, top_k: int = 3, min_score: float = 0.1) -> list[RetrievedKB]:
        normalized = normalize_question(query)
        q_tokens = tokenize(normalized)
        if not q_tokens or not self.entries:
            return []

        scored: list[RetrievedKB] = []
        for idx, entry in enumerate(self.entries):
            freqs = self._doc_freqs[idx]
            doc_len = self._doc_lens[idx]
            score = 0.0

            for term in q_tokens:
                tf = freqs.get(term, 0)
                if tf == 0:
                    continue
                idf = self._idf(term)
                denom = tf + self.k1 * (1.0 - self.b + self.b * (doc_len / self._avgdl))
                score += idf * ((tf * (self.k1 + 1.0)) / denom)

            if score >= min_score:
                scored.append(RetrievedKB(entry=entry, score=round(score, 4)))

        scored.sort(key=lambda item: (-item.score, item.entry.id))
        return scored[: max(1, top_k)]
