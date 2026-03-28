"""
backend/app/services/crawler_service.py
Orchestrates TinyFish web crawls: creates CrawlDocument records,
calls TinyFish extraction, stores results, triggers analysis.
"""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from typing import Any, Dict, Optional

from bson import ObjectId

from backend.app.db.mongo import (
    crawls_collection,
    monitors_collection,
)
from backend.app.models.schemas import CrawlStatus
from backend.app.services.tinyfish_client import get_tinyfish_client

logger = logging.getLogger(__name__)


class CrawlerService:
    async def run_crawl(
        self,
        monitor_id: str,
        triggered_by: str = "scheduler",
    ) -> Dict[str, Any]:
        """
        Full crawl pipeline:
        1. Load monitor config
        2. Create PENDING crawl record
        3. Run TinyFish extraction
        4. Store raw data → mark COMPLETED (or FAILED)
        5. Update monitor metadata
        """
        monitors = monitors_collection()
        crawls = crawls_collection()

        # ── 1. Load monitor ──────────────────────────────────
        monitor = await monitors.find_one({"_id": ObjectId(monitor_id)})
        if not monitor:
            raise ValueError(f"Monitor {monitor_id} not found")

        # ── 2. Create crawl record ───────────────────────────
        now = datetime.utcnow()
        crawl_doc = {
            "monitor_id": monitor_id,
            "status": CrawlStatus.PENDING,
            "triggered_by": triggered_by,
            "created_at": now,
            "updated_at": now,
            "started_at": None,
            "completed_at": None,
            "raw_data": {},
            "extracted_fields": {},
            "session_id": None,
            "error_message": None,
            "crawl_duration_seconds": None,
            "page_url": monitor["supplier_url"],
        }
        insert_result = await crawls.insert_one(crawl_doc)
        crawl_id = str(insert_result.inserted_id)

        # ── 3. Mark RUNNING ──────────────────────────────────
        started_at = datetime.utcnow()
        await crawls.update_one(
            {"_id": insert_result.inserted_id},
            {"$set": {"status": CrawlStatus.RUNNING, "started_at": started_at}},
        )

        extracted: Dict[str, Any] = {}
        session_id: Optional[str] = None
        error_msg: Optional[str] = None

        REGULATORY_GOAL = "Extract the latest regulatory updates, tariff changes, or export control notices affecting this commodity."

        try:
            client = get_tinyfish_client()
            
            instructions_to_use = monitor.get(
                "crawl_instructions",
                "Extract pricing, availability, and lead time information.",
            )
            if monitor.get("category") == "regulatory":
                instructions_to_use = REGULATORY_GOAL

            extracted = await client.extract_supply_data(
                url=monitor["supplier_url"],
                instructions=instructions_to_use,
                part_number=monitor.get("part_number"),
            )
            session_id = extracted.pop("_session_id", None)
            screenshot = extracted.pop("_screenshot", None)

            # ── 4a. Mark COMPLETED ───────────────────────────
            completed_at = datetime.utcnow()
            duration = (completed_at - started_at).total_seconds()
            await crawls.update_one(
                {"_id": insert_result.inserted_id},
                {
                    "$set": {
                        "status": CrawlStatus.COMPLETED,
                        "completed_at": completed_at,
                        "updated_at": completed_at,
                        "raw_data": extracted,
                        "extracted_fields": _normalize_extracted(extracted),
                        "session_id": session_id,
                        "screenshot_b64": screenshot,
                        "crawl_duration_seconds": duration,
                    }
                },
            )
        except Exception as exc:
            error_msg = str(exc)
            logger.exception("Crawl %s failed: %s", crawl_id, exc)
            await crawls.update_one(
                {"_id": insert_result.inserted_id},
                {
                    "$set": {
                        "status": CrawlStatus.FAILED,
                        "error_message": error_msg,
                        "updated_at": datetime.utcnow(),
                    }
                },
            )

        # ── 5. Update monitor metadata ───────────────────────
        monitor_update: Dict[str, Any] = {
            "last_crawled_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        if error_msg is None:
            monitor_update["$inc"] = {"total_crawls": 1}
        await monitors.update_one(
            {"_id": ObjectId(monitor_id)},
            {"$set": monitor_update, **({} if error_msg else {"$inc": {"total_crawls": 1}})},
        )

        return {
            "crawl_id": crawl_id,
            "monitor_id": monitor_id,
            "status": CrawlStatus.COMPLETED if error_msg is None else CrawlStatus.FAILED,
            "error": error_msg,
            "extracted": extracted if error_msg is None else {},
        }


def _normalize_extracted(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Normalise TinyFish output to a canonical set of supply-chain fields."""
    # Pull top-level well-known fields; fall back to data_points array
    fields: Dict[str, Any] = {}
    for key in ("price", "currency", "availability", "lead_time_days", "moq"):
        if key in raw:
            fields[key] = raw[key]

    data_points = raw.get("data_points", [])
    for dp in data_points or []:
        if isinstance(dp, dict):
            k = dp.get("key", "").lower().replace(" ", "_")
            v = dp.get("value")
            if k and v is not None:
                fields.setdefault(k, v)

    return fields


# ──────────────────────────────────────────────────────────────
# Singleton
# ──────────────────────────────────────────────────────────────

_service_instance: Optional[CrawlerService] = None


def get_crawler_service() -> CrawlerService:
    global _service_instance
    if _service_instance is None:
        _service_instance = CrawlerService()
    return _service_instance
