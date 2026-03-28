"""
backend/app/models/api_models.py
Pydantic v2 request/response models for the FastAPI layer.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, HttpUrl


# ──────────────────────────────────────────────────────────────
# Monitor
# ──────────────────────────────────────────────────────────────

class MonitorCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    supplier_url: str = Field(..., min_length=8)
    category: str = Field(default="general")
    part_number: Optional[str] = None
    description: Optional[str] = None
    crawl_frequency_hours: int = Field(default=24, ge=1, le=720)
    alert_threshold_score: int = Field(default=60, ge=0, le=100)
    alert_email: Optional[str] = None
    alert_webhook_url: Optional[str] = None
    tags: List[str] = Field(default_factory=list)


class MonitorUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    category: Optional[str] = None
    part_number: Optional[str] = None
    description: Optional[str] = None
    crawl_frequency_hours: Optional[int] = Field(None, ge=1, le=720)
    alert_threshold_score: Optional[int] = Field(None, ge=0, le=100)
    alert_email: Optional[str] = None
    alert_webhook_url: Optional[str] = None
    tags: Optional[List[str]] = None
    is_active: Optional[bool] = None


class MonitorResponse(BaseModel):
    id: str
    name: str
    supplier_url: str
    category: str
    part_number: Optional[str] = None
    description: Optional[str] = None
    crawl_frequency_hours: int
    alert_threshold_score: int
    alert_email: Optional[str] = None
    alert_webhook_url: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    is_active: bool
    latest_risk_score: Optional[float] = None
    last_crawled_at: Optional[datetime] = None
    total_crawls: int = 0
    total_alerts: int = 0
    created_at: datetime
    updated_at: datetime


# ──────────────────────────────────────────────────────────────
# Generic
# ──────────────────────────────────────────────────────────────

class PaginatedResponse(BaseModel):
    total: int
    skip: int
    limit: int
    items: List[Any]
