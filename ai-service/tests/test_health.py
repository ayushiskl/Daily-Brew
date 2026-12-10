from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_returns_ok_without_leaking_secrets():
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["service"] == "daily-brew-ai-service"
    assert payload["status"] == "ok"
    assert payload["llm_provider"] == "gemini"
    assert payload["kb_entries"] >= 15
    assert "gemini_api_key" not in payload
