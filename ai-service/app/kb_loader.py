from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Iterable

import yaml
from pydantic import BaseModel, Field, field_validator

ALLOWED_TOPICS = {
    "brewing",
    "storage",
    "caffeine",
    "health-safety",
    "products",
    "ingredients",
    "offers",
    "orders",
    "delivery",
    "returns",
    "general-support",
}

UNSUPPORTED_MEDICAL_CLAIM_PATTERNS = [
    re.compile(r"\bcures?\b", re.IGNORECASE),
    re.compile(r"\bheals?\b", re.IGNORECASE),
    re.compile(r"\btreats?\s+(disease|cancer|diabetes|hypertension|depression)\b", re.IGNORECASE),
    re.compile(r"\bprevents?\s+(disease|cancer|diabetes|heart\s+attack|stroke)\b", re.IGNORECASE),
    re.compile(r"\bclinically\s+proven\b", re.IGNORECASE),
    re.compile(r"\bsafe\s+for\s+pregnant\b", re.IGNORECASE),
    re.compile(r"\bprescribe[ds]?\b", re.IGNORECASE),
]


class KBValidationError(ValueError):
    """Raised when a knowledge base record fails schema or safety validation."""


class KBEntry(BaseModel):
    id: str = Field(..., min_length=1, description="Unique knowledge base record ID")
    topic: str = Field(..., min_length=1, description="Canonical KB topic")
    text: str = Field(..., min_length=10, description="Grounded factual KB content")

    @field_validator("id")
    @classmethod
    def validate_id_format(cls, value: str) -> str:
        cleaned = value.strip()
        if not re.match(r"^kb-\d{3,}$", cleaned):
            raise ValueError(f"KB id '{cleaned}' must match pattern 'kb-001'.")
        return cleaned

    @field_validator("topic")
    @classmethod
    def validate_topic(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if cleaned not in ALLOWED_TOPICS:
            raise ValueError(
                f"Unsupported KB topic '{cleaned}'. Allowed topics: {sorted(ALLOWED_TOPICS)}"
            )
        return cleaned

    @field_validator("text")
    @classmethod
    def validate_no_medical_claims(cls, value: str) -> str:
        cleaned = value.strip()
        for pattern in UNSUPPORTED_MEDICAL_CLAIM_PATTERNS:
            if pattern.search(cleaned):
                raise ValueError(
                    f"KB entry contains unsupported medical claim matching '{pattern.pattern}'."
                )
        return cleaned


def _parse_file_records(path: Path) -> list[dict]:
    raw_text = path.read_text(encoding="utf-8")
    if path.suffix.lower() == ".json":
        loaded = json.loads(raw_text)
    elif path.suffix.lower() in {".yaml", ".yml"}:
        loaded = yaml.safe_load(raw_text)
    else:
        return []

    if loaded is None:
        return []
    if isinstance(loaded, dict):
        return [loaded]
    if isinstance(loaded, list):
        return loaded
    raise KBValidationError(f"Unexpected root YAML/JSON type in {path.name}.")


def load_kb_entries(kb_dir: Path | str) -> list[KBEntry]:
    """Loads and validates all KB records from ai-service/kb/ in sorted order."""
    directory = Path(kb_dir)
    if not directory.exists() or not directory.is_dir():
        raise FileNotFoundError(f"Knowledge base directory not found: {directory}")

    files = sorted(
        p for p in directory.iterdir()
        if p.is_file() and p.suffix.lower() in {".yaml", ".yml", ".json"}
    )
    if not files:
        raise KBValidationError(f"No KB YAML/JSON files found in {directory}")

    entries: list[KBEntry] = []
    seen_ids: set[str] = set()

    for path in files:
        raw_records = _parse_file_records(path)
        for record in raw_records:
            try:
                entry = KBEntry.model_validate(record)
            except Exception as exc:
                raise KBValidationError(f"Invalid KB record in {path.name}: {exc}") from exc

            if entry.id in seen_ids:
                raise KBValidationError(f"Duplicate KB id '{entry.id}' found in {path.name}")
            seen_ids.add(entry.id)
            entries.append(entry)

    entries.sort(key=lambda e: e.id)
    return entries


def compute_kb_version_hash(entries: Iterable[KBEntry]) -> str:
    payload = "\n".join(f"{e.id}|{e.topic}|{e.text}" for e in entries)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


def format_kb_entries_for_prompt(entries: Iterable[KBEntry]) -> str:
    blocks = [f"- id: {e.id}\n  topic: {e.topic}\n  text: {e.text}" for e in entries]
    return "\n".join(blocks)
