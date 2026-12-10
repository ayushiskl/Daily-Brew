from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_returns_kb_metadata_without_leaking_secrets():
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["service"] == "daily-brew-ai-service"
    assert payload["status"] == "ok"
    assert payload["kb_entries"] >= 15
    assert len(payload["kb_version_hash"]) == 16
    assert "gemini_api_key" not in payload


def test_knowledge_base_endpoint_lists_validated_entries():
    response = client.get("/api/v1/knowledge-base")
    assert response.status_code == 200
    payload = response.json()
    assert payload["total_entries"] >= 15
    assert "brewing" in payload["topics"]
    assert "health-safety" in payload["topics"]
    assert any(entry["id"] == "kb-001" for entry in payload["entries"])


def test_chat_endpoint_handles_deterministic_rules_and_validation():
    # Order-status -> deterministic handover, llm_called=False, escalated=True
    res_order = client.post(
        "/api/v1/chat",
        json={"question": "Where is my order DB10231?"},
    )
    assert res_order.status_code == 200
    data = res_order.json()
    assert data["llm_called"] is False
    assert data["escalated"] is True
    assert data["input_tokens"] == 0
    assert data["output_tokens"] == 0
    assert "kb-004" in data["retrieved_kb_ids"]

    # Off-topic -> polite redirect without LLM
    res_off = client.post(
        "/api/v1/chat",
        json={"question": "Who won the IPL last year?"},
    )
    assert res_off.status_code == 200
    assert res_off.json()["llm_called"] is False

    # Empty payload -> 422 Pydantic validation error envelope
    res_bad = client.post("/api/v1/chat", json={"question": ""})
    assert res_bad.status_code == 422
    assert res_bad.json()["success"] is False
    assert res_bad.json()["error"]["code"] == "VALIDATION_ERROR"


def test_metrics_endpoint_returns_runtime_counters():
    response = client.get("/api/v1/metrics")
    assert response.status_code == 200
    payload = response.json()
    assert "runtime_stats" in payload
    assert payload["runtime_stats"]["kb_entries"] >= 15


def test_rejects_mismatched_internal_service_key():
    response = client.get(
        "/api/v1/metrics",
        headers={"X-Internal-Service-Key": "wrong-forged-key"},
    )
    assert response.status_code == 401
    assert response.json()["success"] is False

