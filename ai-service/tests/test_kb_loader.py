from pathlib import Path
import pytest

from app.config import get_settings
from app.kb_loader import (
    KBValidationError,
    compute_kb_version_hash,
    load_kb_entries,
)


def test_loads_all_kb_entries_and_preserves_five_starter_entries():
    settings = get_settings()
    entries = load_kb_entries(settings.kb_path)
    assert 15 <= len(entries) <= 20

    by_id = {e.id: e for e in entries}
    assert by_id["kb-001"].topic == "storage"
    assert "2–6°C" in by_id["kb-001"].text
    assert "7 days" in by_id["kb-001"].text
    assert "4 weeks" in by_id["kb-001"].text

    assert by_id["kb-002"].topic == "brewing"
    assert "1 part coarse-ground coffee" in by_id["kb-002"].text
    assert "12–16 hours" in by_id["kb-002"].text

    assert by_id["kb-003"].topic == "health-safety"
    assert "food, not medicine" in by_id["kb-003"].text
    assert "Never give medical advice." in by_id["kb-003"].text

    assert by_id["kb-004"].topic == "orders"
    assert "1–2 business days" in by_id["kb-004"].text
    assert "3–7 business days" in by_id["kb-004"].text

    assert by_id["kb-005"].topic == "caffeine"
    assert "150 mg caffeine" in by_id["kb-005"].text
    assert "60 mg" in by_id["kb-005"].text

    topics = {e.topic for e in entries}
    required_topics = {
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
    assert required_topics.issubset(topics)
    assert len(compute_kb_version_hash(entries)) == 16


def test_rejects_unsupported_medical_claims(tmp_path: Path):
    bad_file = tmp_path / "kb-099.yaml"
    bad_file.write_text(
        "id: kb-099\ntopic: caffeine\ntext: Our cold brew cures heart disease and is clinically proven.\n",
        encoding="utf-8",
    )
    with pytest.raises(KBValidationError):
        load_kb_entries(tmp_path)


def test_rejects_duplicate_ids_and_invalid_topic(tmp_path: Path):
    (tmp_path / "kb-001.yaml").write_text(
        "id: kb-001\ntopic: brewing\ntext: Valid brewing instructions for coffee lovers.\n",
        encoding="utf-8",
    )
    (tmp_path / "kb-002.yaml").write_text(
        "id: kb-001\ntopic: storage\ntext: Duplicate ID should fail validation cleanly.\n",
        encoding="utf-8",
    )
    with pytest.raises(KBValidationError, match="Duplicate KB id"):
        load_kb_entries(tmp_path)

    (tmp_path / "kb-002.yaml").write_text(
        "id: kb-002\ntopic: unknown-topic\ntext: Invalid topic should fail validation.\n",
        encoding="utf-8",
    )
    with pytest.raises(KBValidationError):
        load_kb_entries(tmp_path)
