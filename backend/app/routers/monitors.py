"""
backend/app/routers/monitors.py
CRUD endpoints for Monitor resources.
"""
from typing import Any, Dict, List, Optional

from bson import ObjectId
from fastapi import APIRouter, Body, HTTPException, Path, Query, status

from backend.app.db.mongo import monitors_collection
from backend.app.models.api_models import (
    MonitorCreate,
    MonitorResponse,
    MonitorUpdate,
    PaginatedResponse,
)
from backend.app.utils.object_id import doc_to_response, parse_oid

router = APIRouter(prefix="/monitors", tags=["monitors"])


# ──────────────────────────────────────────────────────────────
# CREATE
# ──────────────────────────────────────────────────────────────

@router.post(
    "/",
    response_model=MonitorResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new supply monitor",
)
async def create_monitor(payload: MonitorCreate) -> MonitorResponse:
    from datetime import datetime

    monitors = monitors_collection()
    now = datetime.utcnow()
    doc = {
        **payload.model_dump(),
        "created_at": now,
        "updated_at": now,
        "last_crawled_at": None,
        "latest_risk_score": None,
        "total_crawls": 0,
        "total_alerts": 0,
        "is_active": True,
    }
    result = await monitors.insert_one(doc)
    created = await monitors.find_one({"_id": result.inserted_id})
    return MonitorResponse(**doc_to_response(created))


# ──────────────────────────────────────────────────────────────
# LIST
# ──────────────────────────────────────────────────────────────

@router.get(
    "/",
    response_model=PaginatedResponse,
    summary="List all monitors",
)
async def list_monitors(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    is_active: Optional[bool] = Query(None),
    category: Optional[str] = Query(None),
) -> PaginatedResponse:
    monitors = monitors_collection()
    query: Dict[str, Any] = {}
    if is_active is not None:
        query["is_active"] = is_active
    if category:
        query["category"] = category

    total = await monitors.count_documents(query)
    cursor = monitors.find(query).skip(skip).limit(limit).sort("created_at", -1)
    items = [doc_to_response(d) async for d in cursor]
    return PaginatedResponse(total=total, skip=skip, limit=limit, items=items)


# ──────────────────────────────────────────────────────────────
# GET ONE
# ──────────────────────────────────────────────────────────────

@router.get(
    "/{monitor_id}",
    response_model=MonitorResponse,
    summary="Get monitor by ID",
)
async def get_monitor(monitor_id: str = Path(...)) -> MonitorResponse:
    monitors = monitors_collection()
    obj = await monitors.find_one({"_id": parse_oid(monitor_id)})
    if not obj:
        raise HTTPException(status_code=404, detail="Monitor not found")
    return MonitorResponse(**doc_to_response(obj))


# ──────────────────────────────────────────────────────────────
# UPDATE
# ──────────────────────────────────────────────────────────────

@router.patch(
    "/{monitor_id}",
    response_model=MonitorResponse,
    summary="Update monitor fields",
)
async def update_monitor(
    monitor_id: str = Path(...),
    payload: MonitorUpdate = Body(...),
) -> MonitorResponse:
    from datetime import datetime

    monitors = monitors_collection()
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = datetime.utcnow()
    result = await monitors.update_one({"_id": parse_oid(monitor_id)}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Monitor not found")
    updated = await monitors.find_one({"_id": parse_oid(monitor_id)})
    return MonitorResponse(**doc_to_response(updated))


# ──────────────────────────────────────────────────────────────
# DELETE
# ──────────────────────────────────────────────────────────────

@router.delete(
    "/{monitor_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a monitor",
)
async def delete_monitor(monitor_id: str = Path(...)) -> None:
    monitors = monitors_collection()
    result = await monitors.delete_one({"_id": parse_oid(monitor_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Monitor not found")


# ──────────────────────────────────────────────────────────────
# TRIGGER CRAWL
# ──────────────────────────────────────────────────────────────

@router.post(
    "/{monitor_id}/crawl",
    summary="Trigger an immediate crawl for a monitor",
)
async def trigger_crawl(monitor_id: str = Path(...)) -> Dict[str, Any]:
    from backend.app.services.crawler_service import get_crawler_service
    from backend.app.services.intelligence_service import get_intelligence_service
    from backend.app.services.alert_service import get_alert_service

    # Validate monitor exists
    monitors = monitors_collection()
    if not await monitors.find_one({"_id": parse_oid(monitor_id)}):
        raise HTTPException(status_code=404, detail="Monitor not found")

    crawler = get_crawler_service()
    intel = get_intelligence_service()
    alerts_svc = get_alert_service()

    crawl_result = await crawler.run_crawl(monitor_id, triggered_by="manual")
    if crawl_result["status"] == "failed":
        raise HTTPException(status_code=502, detail=f"Crawl failed: {crawl_result['error']}")

    analysis = await intel.analyse_crawl(crawl_result["crawl_id"])
    alert_ids = await alerts_svc.evaluate_and_dispatch(
        monitor_id=monitor_id,
        crawl_id=crawl_result["crawl_id"],
        extracted=crawl_result["extracted"],
        risk_score=analysis.get("risk_score", 50),
        anomalies=analysis.get("anomalies", []),
    )

    return {
        "crawl_id": crawl_result["crawl_id"],
        "analysis_id": str(analysis.get("_id", "")),
        "risk_score": analysis.get("risk_score"),
        "risk_level": analysis.get("risk_level"),
        "alerts_dispatched": len(alert_ids),
        "alert_ids": alert_ids,
    }
