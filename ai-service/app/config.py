from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    port: int = 8000
    gemini_api_key: str = ""
    internal_service_key: str = "dev-internal-key"
    gemini_baseline_model: str = "gemini-2.5-flash"
    gemini_large_model: str = "gemini-2.5-flash"
    gemini_small_model: str = "gemini-2.5-flash-lite"
    usd_to_inr: float = 86.0
    kb_dir: str = "../kb"
    eval_dir: str = "../eval"


@lru_cache
def get_settings() -> Settings:
    return Settings()
