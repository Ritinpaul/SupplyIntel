"""
backend/app/services/alert_service.py
Evaluates crawl results and dispatches alerts via email/webhook.
Implements simple threshold-based rules with future LLM-scoring hook.
"""
from __future__ import annotations

import logging
import smtplib
import ssl
from datetime import datetime
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Any, Dict, List, Optional

import httpx
from bson import ObjectId

from backend.app.db.mongo import alerts_collection, monitors_collection
from backend.app.models.schemas import AlertSeverity
from backend.config import get_settings

logger = logging.getLogger(__name__)


class AlertService:
    """
    Rule-based alert dispatcher.
    Triggered after each successful crawl + intelligence analysis.
    """

    async def evaluate_and_dispatch(
        self,
        monitor_id: str,
        crawl_id: str,
        extracted: Dict[str, Any],
        risk_score: float,
        anomalies: List[str],
    ) -> List[str]:
        """
        Evaluate extracted data + risk score and fire alerts if warranted.
        Returns list of dispatched alert IDs.
        """
        monitors = monitors_collection()
        monitor = await monitors.find_one({"_id": ObjectId(monitor_id)})
        if not monitor:
            return []

        rules = [
            self._rule_critical_risk,
            self._rule_high_risk,
            self._rule_stock_out,
            self._rule_price_spike,
        ]

        dispatched_ids: List[str] = []
        for rule in rules:
            alert = rule(risk_score, extracted, anomalies)
            if alert:
                alert_id = await self._create_alert(
                    monitor_id=monitor_id,
                    crawl_id=crawl_id,
                    severity=alert["severity"],
                    title=alert["title"],
                    message=alert["message"],
                    metric_key=alert.get("metric_key"),
                    metric_value=alert.get("metric_value"),
                )
                dispatched_ids.append(alert_id)

                # Fire delivery channels
                await self._dispatch_email(
                    recipients=monitor.get("alert_emails", []),
                    monitor_name=monitor.get("name", "Unknown Monitor"),
                    alert=alert,
                    risk_score=risk_score,
                )
                await self._dispatch_webhook(
                    webhook_url=monitor.get("alert_webhook_url"),
                    monitor_name=monitor.get("name", "Unknown Monitor"),
                    alert=alert,
                    risk_score=risk_score,
                )

        # Update monitor alert counter
        if dispatched_ids:
            await monitors.update_one(
                {"_id": ObjectId(monitor_id)},
                {"$inc": {"total_alerts": len(dispatched_ids)}},
            )

        return dispatched_ids

    # ──────────────────────────────────────────────────────────
    # Rules
    # ──────────────────────────────────────────────────────────

    def _rule_critical_risk(self, risk_score: float, extracted: Dict, anomalies: List) -> Optional[Dict]:
        if risk_score >= 80:
            return {
                "severity": AlertSeverity.CRITICAL,
                "title": "🔴 Critical Supply Risk Detected",
                "message": (
                    f"Risk score {risk_score:.0f}/100 exceeds critical threshold. "
                    f"Anomalies: {', '.join(anomalies[:3]) if anomalies else 'None detected'}."
                ),
            }
        return None

    def _rule_high_risk(self, risk_score: float, extracted: Dict, anomalies: List) -> Optional[Dict]:
        if 60 <= risk_score < 80:
            return {
                "severity": AlertSeverity.HIGH,
                "title": "🟠 High Supply Risk",
                "message": (
                    f"Risk score {risk_score:.0f}/100 warrants attention. "
                    f"Review supply source and consider alternatives."
                ),
            }
        return None

    def _rule_stock_out(self, risk_score: float, extracted: Dict, anomalies: List) -> Optional[Dict]:
        avail = (extracted.get("availability") or "").lower()
        if "out_of_stock" in avail or "out of stock" in avail:
            return {
                "severity": AlertSeverity.CRITICAL,
                "title": "❌ Stock-Out Detected",
                "message": "Supplier reports ZERO availability. Activate alternate source immediately.",
                "metric_key": "availability",
                "metric_value": "out_of_stock",
            }
        return None

    def _rule_price_spike(self, risk_score: float, extracted: Dict, anomalies: List) -> Optional[Dict]:
        for anomaly in anomalies:
            if "price" in anomaly.lower() and ("spike" in anomaly.lower() or "increase" in anomaly.lower()):
                return {
                    "severity": AlertSeverity.HIGH,
                    "title": "💸 Price Spike Detected",
                    "message": anomaly,
                    "metric_key": "price_change",
                }
        return None

    # ──────────────────────────────────────────────────────────
    # Database
    # ──────────────────────────────────────────────────────────

    async def _create_alert(
        self,
        monitor_id: str,
        crawl_id: str,
        severity: str,
        title: str,
        message: str,
        metric_key: Optional[str] = None,
        metric_value: Any = None,
    ) -> str:
        alerts = alerts_collection()
        now = datetime.utcnow()
        doc = {
            "monitor_id": monitor_id,
            "crawl_id": crawl_id,
            "severity": severity,
            "title": title,
            "message": message,
            "metric_key": metric_key,
            "metric_value": metric_value,
            "dispatched_at": now,
            "acknowledged": False,
            "acknowledged_at": None,
            "acknowledged_by": None,
        }
        result = await alerts.insert_one(doc)
        return str(result.inserted_id)

    # ──────────────────────────────────────────────────────────
    # Delivery
    # ──────────────────────────────────────────────────────────

    async def _dispatch_email(
        self,
        recipients: List[str],
        monitor_name: str,
        alert: Dict[str, Any],
        risk_score: float,
    ) -> None:
        if not recipients:
            return
        settings = get_settings()
        if not settings.smtp_host:
            logger.debug("SMTP not configured — skipping email alert.")
            return
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = f"[SupplyIntel] {alert['title']} — {monitor_name}"
            msg["From"] = settings.smtp_from_email
            msg["To"] = ", ".join(recipients)

            text_body = (
                f"{alert['title']}\n\n"
                f"Monitor: {monitor_name}\n"
                f"Risk Score: {risk_score:.0f}/100\n\n"
                f"{alert['message']}\n\n"
                "— SupplyIntel Autonomous Monitor"
            )
            html_body = f"""
            <html><body>
            <h2 style="color:#dc2626">{alert['title']}</h2>
            <p><strong>Monitor:</strong> {monitor_name}</p>
            <p><strong>Risk Score:</strong> {risk_score:.0f}/100</p>
            <p>{alert['message']}</p>
            <hr/><p style="color:#6b7280;font-size:12px">SupplyIntel Autonomous Monitor</p>
            </body></html>"""

            msg.attach(MIMEText(text_body, "plain"))
            msg.attach(MIMEText(html_body, "html"))

            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port or 465, context=context) as server:
                if settings.smtp_username:
                    server.login(settings.smtp_username, settings.smtp_password or "")
                server.sendmail(settings.smtp_from_email, recipients, msg.as_string())
            logger.info("Alert email sent to %s", recipients)
        except Exception as exc:
            logger.warning("Email dispatch failed: %s", exc)

    async def _dispatch_webhook(
        self,
        webhook_url: Optional[str],
        monitor_name: str,
        alert: Dict[str, Any],
        risk_score: float,
    ) -> None:
        if not webhook_url:
            return
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                payload = {
                    "event": "supply_alert",
                    "monitor": monitor_name,
                    "severity": alert["severity"],
                    "title": alert["title"],
                    "message": alert["message"],
                    "risk_score": risk_score,
                    "timestamp": datetime.utcnow().isoformat(),
                }
                resp = await client.post(webhook_url, json=payload)
                resp.raise_for_status()
                logger.info("Webhook dispatched to %s (status %s)", webhook_url, resp.status_code)
        except Exception as exc:
            logger.warning("Webhook dispatch failed: %s", exc)


# Singleton
_instance: Optional[AlertService] = None


def get_alert_service() -> AlertService:
    global _instance
    if _instance is None:
        _instance = AlertService()
    return _instance
