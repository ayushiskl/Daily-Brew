from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

AI_SERVICE_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(AI_SERVICE_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    port: int = 8000
    llm_provider: str = "gemini"
    gemini_api_key: str = ""
    internal_service_key: str = "dev-internal-key"

    gemini_baseline_model: str = "gemini-3-flash-preview"
    gemini_large_model: str = "gemini-3-flash-preview"
    gemini_small_model: str = "gemini-3.5-flash-lite"

    llm_timeout_seconds: float = 20.0
    llm_max_retries: int = 2

    # Configurable pricing (USD per 1,000,000 tokens)
    baseline_input_usd_per_1m: float = 0.30
    baseline_output_usd_per_1m: float = 2.50
    large_input_usd_per_1m: float = 0.30
    large_output_usd_per_1m: float = 2.50
    small_input_usd_per_1m: float = 0.10
    small_output_usd_per_1m: float = 0.40
    usd_to_inr: float = 86.0

    kb_dir: str = "kb"
    eval_dir: str = "eval"
    results_dir: str = "results"
    top_k_retrieval: int = 3

    def resolve_path(self, relative_or_abs: str) -> Path:
        p = Path(relative_or_abs)
        return p if p.is_absolute() else (AI_SERVICE_ROOT / p).resolve()

    @property
    def kb_path(self) -> Path:
        return self.resolve_path(self.kb_dir)

    @property
    def eval_path(self) -> Path:
        return self.resolve_path(self.eval_dir)

    @property
    def results_path(self) -> Path:
        return self.resolve_path(self.results_dir)

    @property
    def llm_configured(self) -> bool:
        key = (self.gemini_api_key or "").strip()
        return bool(key and not key.startswith("replace-with"))

    def get_model_pricing_usd_per_1m(self, model_name: str) -> tuple[float, float]:
        if model_name == self.gemini_small_model:
            return (self.small_input_usd_per_1m, self.small_output_usd_per_1m)
        if model_name == self.gemini_baseline_model:
            return (self.baseline_input_usd_per_1m, self.baseline_output_usd_per_1m)
        return (self.large_input_usd_per_1m, self.large_output_usd_per_1m)


@lru_cache
def get_settings() -> Settings:
    return Settings()
