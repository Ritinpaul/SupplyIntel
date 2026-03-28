"""
backend/app/services/intelligence_service.py
LLM-powered supply-chain risk analysis.
Uses Gemini (via google-generativeai) with structured JSON output.
"""
from __future__ import annotations

import json
import logging
from datetime import datetime
from typing import Any, Dict, List, Optional

from bson import ObjectId

from backend.app.db.mongo import analyses_collection, crawls_collection
from backend.config import get_settings

logger = logging.getLogger(__name__)


# ──────────────────────────────────────────────────────────────
# Gemini helpers
# ──────────────────────────────────────────────────────────────

def _get_gemini_model():  # noqa: ANN001
    """Lazy-load Gemini to avoid import failures when API key is absent."""
    try:
        import google.generativeai as genai  # type: ignore
        settings = get_settings()
        genai.configure(api_key=settings.gemini_api_key)
        return genai.GenerativeModel("gemini-2.5-flash")
    except Exception as exc:
        logger.warning("Gemini load failed: %s", exc)
        return None


# ──────────────────────────────────────────────────────────────
# Prompt
# ──────────────────────────────────────────────────────────────

_ANALYSIS_PROMPT = """
You are SupplyIntel's AI risk analyst. Analyse the supply-chain data below and return a **JSON object only** (no markdown fence, no preamble).

Monitor context:
- Name: {monitor_name}
- Supplier URL: {supplier_url}
- Category: {category}
- Part number: {part_number}

Extracted data from the supplier webpage:
{extracted_json}

Historical context (previous analyses, JSON array):
{history_json}

Return this exact JSON schema:
{{
  "risk_score": <number 0-100>,
  "risk_level": "<low|medium|high|critical>",
  "summary": "<2-3 sentence executive summary>",
  "anomalies": ["<anomaly string>", ...],
  "recommendations": ["<action string>", ...],
  "price_trend": "<stable|increasing|decreasing|volatile|unknown>",
  "availability_status": "<in_stock|limited|out_of_stock|unknown>",
  "lead_time_days": <number or null>,
  "confidence": <number 0-100>
}}

Scoring guide:
- 0–25: Low risk  (good availability, stable price, short lead time)
- 26–50: Medium risk (some uncertainty or moderate price movement)
- 51–75: High risk  (limited stock, rising cost, extended lead time)
- 76–100: Critical   (stock-out, extreme price spike, supplier issues)
"""


class IntelligenceService:
    async def analyse_crawl(self, crawl_id: str) -> Dict[str, Any]:
        """
        Analyse a completed crawl and persist the AnalysisDocument.
        Returns the analysis dict.
        """
        crawls = crawls_collection()
        analyses = analyses_collection()

        # ── Load crawl ───────────────────────────────────────
        crawl = await crawls.find_one({"_id": ObjectId(crawl_id)})
        if not crawl:
            raise ValueError(f"Crawl {crawl_id} not found")

        monitor_id = crawl["monitor_id"]

        # ── Load monitor info ────────────────────────────────
        from backend.app.db.mongo import monitors_collection
        monitors = monitors_collection()
        monitor = await monitors.find_one({"_id": ObjectId(monitor_id)}) or {}

        # ── Load recent history (last 5) ─────────────────────
        history_cursor = analyses.find(
            {"monitor_id": monitor_id},
            sort=[("created_at", -1)],
            limit=5,
        )
        history = [
            {
                "risk_score": h.get("risk_score"),
                "risk_level": h.get("risk_level"),
                "price": h.get("price"),
                "availability": h.get("availability"),
                "analysed_at": h.get("created_at", "").isoformat()
                if isinstance(h.get("created_at"), datetime)
                else str(h.get("created_at", "")),
            }
            async for h in history_cursor
        ]

        extracted = crawl.get("extracted_fields", crawl.get("raw_data", {}))
        analysis_result = await self._call_llm(
            monitor_name=monitor.get("name", "Unknown"),
            supplier_url=monitor.get("supplier_url", crawl.get("page_url", "")),
            category=monitor.get("category", "general"),
            part_number=monitor.get("part_number", "N/A"),
            extracted=extracted,
            history=history,
        )

        # ── Persist analysis ─────────────────────────────────
        now = datetime.utcnow()
        analysis_doc = {
            "crawl_id": crawl_id,
            "monitor_id": monitor_id,
            "risk_score": analysis_result.get("risk_score", 50),
            "risk_level": analysis_result.get("risk_level", "medium"),
            "summary": analysis_result.get("summary", ""),
            "anomalies": analysis_result.get("anomalies", []),
            "recommendations": analysis_result.get("recommendations", []),
            "price_trend": analysis_result.get("price_trend", "unknown"),
            "availability_status": analysis_result.get("availability_status", "unknown"),
            "lead_time_days": analysis_result.get("lead_time_days"),
            "confidence": analysis_result.get("confidence", 70),
            "price": extracted.get("price"),
            "currency": extracted.get("currency"),
            "availability": extracted.get("availability"),
            "llm_model": "gemini-2.5-flash",
            "prompt_tokens": analysis_result.get("_prompt_tokens", 0),
            "completion_tokens": analysis_result.get("_completion_tokens", 0),
            "created_at": now,
            "raw_llm_response": analysis_result.get("_raw", ""),
        }
        result = await analyses.insert_one(analysis_doc)
        analysis_doc["_id"] = str(result.inserted_id)

        # ── Update monitor's latest_risk_score ───────────────
        await monitors.update_one(
            {"_id": ObjectId(monitor_id)},
            {
                "$set": {
                    "latest_risk_score": analysis_result.get("risk_score", 50),
                    "updated_at": now,
                }
            },
        )

        return analysis_doc

    async def _call_llm(
        self,
        monitor_name: str,
        supplier_url: str,
        category: str,
        part_number: str,
        extracted: Dict[str, Any],
        history: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        """Call Gemini API; fall back to heuristic scoring on failure."""
        prompt = _ANALYSIS_PROMPT.format(
            monitor_name=monitor_name,
            supplier_url=supplier_url,
            category=category,
            part_number=part_number,
            extracted_json=json.dumps(extracted, indent=2, default=str),
            history_json=json.dumps(history, indent=2, default=str),
        )

        model = _get_gemini_model()
        if model is None:
            return self._heuristic_score(extracted)

        try:
            response = await model.generate_content_async(
                prompt,
                generation_config={
                    "response_mime_type": "application/json",
                    "temperature": 0.2,
                    "max_output_tokens": 1024,
                },
            )
            raw_text = response.text.strip()
            # Strip markdown fences if model adds them anyway
            if raw_text.startswith("```"):
                raw_text = raw_text.split("```")[1]
                if raw_text.startswith("json"):
                    raw_text = raw_text[4:]
            data = json.loads(raw_text)
            data["_raw"] = response.text
            return data
        except json.JSONDecodeError as exc:
            logger.warning("LLM JSON parse failed: %s", exc)
            return self._heuristic_score(extracted)
        except Exception as exc:
            logger.warning("LLM call failed: %s", exc)
            return self._heuristic_score(extracted)

    def _heuristic_score(self, extracted: Dict[str, Any]) -> Dict[str, Any]:
        """Simple rule-based fallback when LLM is unavailable."""
        score = 30  # baseline medium-low
        avail = (extracted.get("availability") or "").lower()
        if "out_of_stock" in avail or "out of stock" in avail:
            score += 40
        elif "limited" in avail:
            score += 20

        lead = extracted.get("lead_time_days")
        if isinstance(lead, (int, float)):
            if lead > 60:
                score += 15
            elif lead > 30:
                score += 7

        risk_level = (
            "critical" if score >= 80
            else "high" if score >= 60
            else "medium" if score >= 40
            else "low"
        )
        return {
            "risk_score": min(score, 100),
            "risk_level": risk_level,
            "summary": f"Heuristic analysis: risk score {score}/100 based on availability and lead time.",
            "anomalies": [],
            "recommendations": ["Review supplier data manually.", "Re-run analysis when LLM is available."],
            "price_trend": "unknown",
            "availability_status": avail or "unknown",
            "lead_time_days": extracted.get("lead_time_days"),
            "confidence": 40,
            "_raw": "heuristic_fallback",
        }

    async def compute_predictive_risk(self, monitor_id: str) -> Dict[str, Any]:
        """
        Computes 14-day price forecast and risk trend using linear regression
        on the last 90 days of analysis data.
        """
        import numpy as np
        from datetime import datetime, timedelta
        from backend.app.db.mongo import analyses_collection

        analyses = analyses_collection()
        now = datetime.utcnow()
        ninety_days_ago = now - timedelta(days=90)

        cursor = analyses.find(
            {
                "monitor_id": monitor_id,
                "created_at": {"$gte": ninety_days_ago},
                "price": {"$ne": None}
            },
            sort=[("created_at", 1)]
        )

        data = []
        async for doc in cursor:
            try:
                price = float(doc.get("price"))
                data.append((doc.get("created_at"), price, doc.get("currency")))
            except (ValueError, TypeError):
                continue

        if not data or len(data) < 2:
            return {
                "direction": "stable",
                "change_pct": 0.0,
                "window_days": 90,
                "current_price": None,
                "reference_price": None,
                "currency": None,
                "forecast_14d": None,
                "projected_change_pct": 0.0,
                "trend": "stable",
                "error": "Insufficient data points for forecasting"
            }

        start_time = data[0][0].timestamp()
        x = np.array([ (d[0].timestamp() - start_time) / (3600*24) for d in data ])
        y = np.array([ d[1] for d in data ])
        
        m, b = np.polyfit(x, y, 1)

        current_x = (now.timestamp() - start_time) / (3600*24)
        future_x = current_x + 14

        current_price_trend = (m * current_x) + b
        forecast_price = (m * future_x) + b
        
        reference_price = b
        if reference_price > 0:
            change_pct = ((current_price_trend - reference_price) / reference_price) * 100
        else:
            change_pct = 0.0

        if change_pct > 2.0:
            direction = "up"
            trend = "increasing"
        elif change_pct < -2.0:
            direction = "down"
            trend = "decreasing"
        else:
            direction = "stable"
            trend = "stable"
            
        projected_change_pct = 0.0
        if current_price_trend > 0:
            projected_change_pct = ((forecast_price - current_price_trend) / current_price_trend) * 100

        return {
            "direction": direction,
            "change_pct": round(change_pct, 2),
            "window_days": 90,
            "current_price": round(y[-1], 2),
            "reference_price": round(b, 2),
            "currency": data[-1][2],
            "forecast_14d": round(forecast_price, 2),
            "trend": trend,
            "projected_change_pct": round(projected_change_pct, 2)
        }


# Singleton
_instance: Optional[IntelligenceService] = None


def get_intelligence_service() -> IntelligenceService:
    global _instance
    if _instance is None:
        _instance = IntelligenceService()
    return _instance
