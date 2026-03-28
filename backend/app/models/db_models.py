"""
backend/app/models/db_models.py
MongoDB document models (typed dicts / dataclass helpers).
Motor uses plain dicts; these classes document the shape of each collection.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, List, Optional


# ──────────────────────────────────────────────────────────────
# Collection: monitors
# ──────────────────────────────────────────────────────────────
MONITORS_COLLECTION = "monitors"

@dataclass
class MonitorDocument:
    name: str
    supplier_url: str
    crawl_instructions: str
    part_number: Optional[str] = None
    category: Optional[str] = None
    alert_emails: List[str] = field(default_factory=list)
    interval_minutes: int = 60
    status: str = "active"            # MonitorStatus enum value
    tags: List[str] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    last_crawled_at: Optional[datetime] = None
    total_crawls: int = 0
    total_alerts: int = 0


# ──────────────────────────────────────────────────────────────
# Collection: crawls
# ──────────────────────────────────────────────────────────────
CRAWLS_COLLECTION = "crawls"

@dataclass
class CrawlDocument:
    monitor_id: str
    status: str = "pending"           # CrawlStatus enum value
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    duration_seconds: Optional[float] = None
    # extracted data
    raw_text: str = ""
    data_points: List[Dict[str, Any]] = field(default_factory=list)
    price: Optional[float] = None
    currency: Optional[str] = None
    availability: Optional[str] = None
    lead_time_days: Optional[int] = None
    moq: Optional[int] = None
    structured: Dict[str, Any] = field(default_factory=dict)
    screenshots: List[str] = field(default_factory=list)
    error_message: Optional[str] = None
    tinyfish_session_id: Optional[str] = None
    tokens_used: int = 0
    created_at: datetime = field(default_factory=datetime.utcnow)


# ──────────────────────────────────────────────────────────────
# Collection: intelligence_reports
# ──────────────────────────────────────────────────────────────
REPORTS_COLLECTION = "intelligence_reports"

@dataclass
class IntelligenceReportDocument:
    monitor_id: str
    crawl_id: str
    generated_at: datetime = field(default_factory=datetime.utcnow)
    overall_risk_score: float = 0.0
    risk_factors: List[Dict[str, Any]] = field(default_factory=list)
    price_trend: Optional[Dict[str, Any]] = None
    summary: str = ""
    recommendations: List[str] = field(default_factory=list)
    raw_llm_response: Optional[str] = None


# ──────────────────────────────────────────────────────────────
# Collection: alerts
# ──────────────────────────────────────────────────────────────
ALERTS_COLLECTION = "alerts"

@dataclass
class AlertDocument:
    monitor_id: str
    crawl_id: str
    severity: str                     # AlertSeverity enum value
    title: str
    body: str
    risk_score: float
    dispatched_at: datetime = field(default_factory=datetime.utcnow)
    channels: List[str] = field(default_factory=list)
    acknowledged: bool = False


# ──────────────────────────────────────────────────────────────
# Collection: executions
# ──────────────────────────────────────────────────────────────
EXECUTIONS_COLLECTION = "executions"

@dataclass
class ExecutionDocument:
    monitor_id: str
    goal_template: str
    status: str = "pending_approval"     # ExecutionStatus enum value
    generated_instructions: Optional[str] = None
    tinyfish_session_id: Optional[str] = None
    rejection_reason: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    resolved_at: Optional[datetime] = None


# ──────────────────────────────────────────────────────────────
# Collection: accounts
# ──────────────────────────────────────────────────────────────
ACCOUNTS_COLLECTION = "accounts"

@dataclass
class AccountDocument:
    name: str = "Default Account"
    paid_tier: bool = False
    stripe_customer_id: Optional[str] = None
    stripe_subscription_id: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
