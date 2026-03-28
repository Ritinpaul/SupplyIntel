"""
backend/config.py
Centralised configuration using pydantic-settings.
All values are read from environment variables (or .env file).
"""
from __future__ import annotations

from functools import lru_cache
from typing import Optional

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── TinyFish ──────────────────────────────────────────────
    tinyfish_api_key: str = Field(..., description="TinyFish Web Agent API key")
    tinyfish_base_url: str = Field(
        "https://api.tinyfish.io/v1",
        description="TinyFish API base URL",
    )

    # ── MongoDB ───────────────────────────────────────────────
    mongodb_uri: str = Field(
        "mongodb://localhost:27017",
        description="MongoDB connection URI",
    )
    mongodb_db_name: str = Field("supplyintel", description="Database name")

    # ── Fireworks AI ──────────────────────────────────────────
    fireworks_api_key: str = Field(
        "",
        description="Fireworks AI API key for LLM inference",
    )
    fireworks_model: str = Field(
        "accounts/fireworks/models/llama-v3p1-70b-instruct",
        description="Default Fireworks model",
    )

    # ── Gemini AI ─────────────────────────────────────────────
    gemini_api_key: Optional[str] = Field(None, description="Google Gemini API key for LLM inference")

    # ── AgentOps ──────────────────────────────────────────────
    agentops_api_key: Optional[str] = Field(None, description="AgentOps API key")

    # ── Composio / Slack ──────────────────────────────────────
    composio_api_key: Optional[str] = Field(None, description="Composio API key")
    slack_alert_channel: Optional[str] = Field(None, description="Slack channel ID for alerts")

    # ── ElevenLabs ────────────────────────────────────────────
    elevenlabs_api_key: Optional[str] = Field(None, description="ElevenLabs API key")
    elevenlabs_voice_id: str = Field(
        "21m00Tcm4TlvDq8ikWAM",
        description="ElevenLabs voice ID for critical voice alerts",
    )

    # ── Axiom ─────────────────────────────────────────────────
    axiom_api_key: Optional[str] = Field(None, description="Axiom API key")
    axiom_dataset: str = Field("supplyintel-logs", description="Axiom dataset name")

    # ── Stripe ────────────────────────────────────────────────
    stripe_api_key: Optional[str] = Field(None, description="Stripe secret API key")
    stripe_webhook_secret: Optional[str] = Field(None, description="Stripe webhook signing secret")

    # ── App behaviour ─────────────────────────────────────────
    default_crawl_interval_minutes: int = Field(
        60,
        description="Default interval between monitor crawls (minutes)",
    )
    max_parallel_sessions: int = Field(
        5,
        description="Max concurrent TinyFish sessions",
    )
    critical_risk_threshold: float = Field(
        0.80,
        description="Risk score above which CRITICAL alerts are dispatched",
    )
    warning_risk_threshold: float = Field(
        0.60,
        description="Risk score above which WARNING alerts are dispatched",
    )

    # ── CORS ──────────────────────────────────────────────────
    cors_origins: list[str] = Field(
        default=["http://localhost:3000", "http://localhost:5173"],
        description="Allowed CORS origins for the frontend",
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return a cached Settings singleton."""
    return Settings()


# Module-level singleton — allows `from backend.config import settings`
settings = get_settings()
