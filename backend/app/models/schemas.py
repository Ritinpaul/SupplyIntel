"""
backend/app/models/schemas.py
Pydantic v2 request/response schemas for the SupplyIntel API.
"""
from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


# ──────────────────────────────────────────────────────────────
# Enumerations
# ──────────────────────────────────────────────────────────────

class MonitorStatus(str, Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    ERROR = "error"


class CrawlStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class ExecutionStatus(str, Enum):
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    REJECTED = "rejected"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class AlertSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class RiskCategory(str, Enum):
    PRICING = "pricing"
    AVAILABILITY = "availability"
    LEAD_TIME = "lead_time"
    QUALITY = "quality"
    GEOPOLITICAL = "geopolitical"
    FINANCIAL = "financial"


# ──────────────────────────────────────────────────────────────
# Monitor schemas
# ──────────────────────────────────────────────────────────────

class MonitorCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200, description="Human-readable monitor name")
    supplier_url: str = Field(..., description="Base URL of the supplier / product page to monitor")
    crawl_instructions: str = Field(
        ...,
        description="Natural-language instructions for the TinyFish agent (what data to extract)",
    )
    part_number: Optional[str] = Field(None, description="Part / SKU number to track")
    category: Optional[str] = Field(None, description="Commodity category (e.g. semiconductors)")
    alert_emails: List[str] = Field(default_factory=list, description="Email addresses for alert delivery")
    interval_minutes: int = Field(60, ge=5, le=10080, description="Crawl interval in minutes")
    tags: List[str] = Field(default_factory=list, description="Arbitrary tags for grouping")


class MonitorUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    crawl_instructions: Optional[str] = None
    alert_emails: Optional[List[str]] = None
    interval_minutes: Optional[int] = Field(None, ge=5, le=10080)
    status: Optional[MonitorStatus] = None
    tags: Optional[List[str]] = None


class MonitorResponse(BaseModel):
    id: str
    name: str
    supplier_url: str
    crawl_instructions: str
    part_number: Optional[str]
    category: Optional[str]
    alert_emails: List[str]
    interval_minutes: int
    status: MonitorStatus
    tags: List[str]
    created_at: datetime
    updated_at: datetime
    last_crawled_at: Optional[datetime]
    total_crawls: int
    total_alerts: int


# ──────────────────────────────────────────────────────────────
# Crawl schemas
# ──────────────────────────────────────────────────────────────

class CrawlRequest(BaseModel):
    monitor_id: str
    force: bool = Field(False, description="Skip interval check and crawl immediately")


class DataPoint(BaseModel):
    """A single extracted data point from a crawl."""
    key: str
    value: Any
    unit: Optional[str] = None
    extracted_at: datetime = Field(default_factory=datetime.utcnow)


class CrawlResult(BaseModel):
    """Structured extraction result from a TinyFish session."""
    raw_text: str = Field("", description="Raw page text extracted by TinyFish")
    data_points: List[DataPoint] = Field(default_factory=list)
    price: Optional[float] = None
    currency: Optional[str] = None
    availability: Optional[str] = None
    lead_time_days: Optional[int] = None
    moq: Optional[int] = Field(None, description="Minimum Order Quantity")
    structured: Dict[str, Any] = Field(default_factory=dict, description="Free-form structured data")
    screenshots: List[str] = Field(default_factory=list, description="Base64 or URL screenshots")


class CrawlResponse(BaseModel):
    id: str
    monitor_id: str
    status: CrawlStatus
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    duration_seconds: Optional[float]
    result: Optional[CrawlResult]
    error_message: Optional[str]
    tinyfish_session_id: Optional[str]
    tokens_used: int = 0


# ──────────────────────────────────────────────────────────────
# Intelligence / Alert schemas
# ──────────────────────────────────────────────────────────────

class RiskFactor(BaseModel):
    category: RiskCategory
    score: float = Field(..., ge=0.0, le=1.0, description="0 = no risk, 1 = maximum risk")
    description: str
    evidence: List[str] = Field(default_factory=list)


class PriceTrend(BaseModel):
    direction: str = Field(..., description="'up', 'down', or 'stable'")
    change_pct: float
    window_days: int
    current_price: Optional[float]
    reference_price: Optional[float]
    currency: Optional[str]


class IntelligenceReport(BaseModel):
    monitor_id: str
    crawl_id: str
    generated_at: datetime
    overall_risk_score: float = Field(..., ge=0.0, le=1.0)
    risk_factors: List[RiskFactor]
    price_trend: Optional[PriceTrend]
    summary: str = Field(..., description="One-paragraph executive summary")
    recommendations: List[str]
    raw_llm_response: Optional[str] = None


class AlertResponse(BaseModel):
    id: str
    monitor_id: str
    crawl_id: str
    severity: AlertSeverity
    title: str
    body: str
    risk_score: float
    dispatched_at: datetime
    channels: List[str] = Field(default_factory=list, description="Channels alert was sent to")
    acknowledged: bool = False


# ──────────────────────────────────────────────────────────────
# Common API responses
# ──────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    version: str
    services: Dict[str, str]


class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    page_size: int
    has_next: bool


# ──────────────────────────────────────────────────────────────
# Execution schemas
# ──────────────────────────────────────────────────────────────

class ExecutionCreate(BaseModel):
    goal_template: str = Field(..., description="High-level execution goal template (e.g. 'Submit an RFQ for 500 units')")


class ExecutionReject(BaseModel):
    reason: str = Field(..., description="Reason for rejecting the execution")


class ExecutionResponse(BaseModel):
    id: str
    monitor_id: str
    goal_template: str
    status: ExecutionStatus
    generated_instructions: Optional[str]
    tinyfish_session_id: Optional[str]
    rejection_reason: Optional[str]
    created_at: datetime
    resolved_at: Optional[datetime]


# ──────────────────────────────────────────────────────────────
# Billing schemas
# ──────────────────────────────────────────────────────────────

class CheckoutSessionRequest(BaseModel):
    account_id: str = Field("default-account", description="ID of the account/tenant")
    success_url: str = Field("http://localhost:3000/dashboard", description="URL to redirect on success")
    cancel_url: str = Field("http://localhost:3000/dashboard?cancelled=true", description="URL to redirect on cancellation")


class BillingPortalRequest(BaseModel):
    account_id: str = Field("default-account")


class BillingUrlResponse(BaseModel):
    url: str
