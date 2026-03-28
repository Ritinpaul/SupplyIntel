"""
backend/app/routers/alerts.py
Alert CRUD and acknowledgement endpoints.
"""
from typing import Any, Dict, Optional

from fastapi import APIRouter, HTTPException, Path, Query, status

from backend.app.db.mongo import alerts_collection
from backend.app.utils.object_id import doc_to_response, parse_oid

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("/", summary="List alerts")
async def list_alerts(
    monitor_id: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    acknowledged: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
) -> Dict[str, Any]:
    alerts = alerts_collection()
    query: Dict[str, Any] = {}
    if monitor_id:
        query["monitor_id"] = monitor_id
    if severity:
        query["severity"] = severity
    if acknowledged is not None:
        query["acknowledged"] = acknowledged

    total = await alerts.count_documents(query)
    cursor = alerts.find(query).skip(skip).limit(limit).sort("created_at", -1)
    items = [doc_to_response(d) async for d in cursor]
    return {"total": total, "skip": skip, "limit": limit, "items": items}


@router.get("/{alert_id}", summary="Get alert details")
async def get_alert(alert_id: str = Path(...)) -> Dict[str, Any]:
    alerts = alerts_collection()
    doc = await alerts.find_one({"_id": parse_oid(alert_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Alert not found")
    return doc_to_response(doc)


@router.post(
    "/{alert_id}/acknowledge",
    summary="Acknowledge an alert",
)
async def acknowledge_alert(alert_id: str = Path(...)) -> Dict[str, Any]:
    from datetime import datetime

    alerts = alerts_collection()
    result = await alerts.update_one(
        {"_id": parse_oid(alert_id)},
        {"$set": {"acknowledged": True, "acknowledged_at": datetime.utcnow()}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    doc = await alerts.find_one({"_id": parse_oid(alert_id)})
    return doc_to_response(doc)


@router.get("/stats/summary", summary="Alert counts by severity")
async def alert_stats() -> Dict[str, Any]:
    alerts = alerts_collection()
    pipeline = [
        {"$group": {"_id": "$severity", "count": {"$sum": 1}}},
    ]
    result: Dict[str, int] = {"low": 0, "medium": 0, "high": 0, "critical": 0}
    async for doc in alerts.aggregate(pipeline):
        result[doc["_id"]] = doc["count"]
    total = sum(result.values())
    unack = await alerts.count_documents({"acknowledged": False})
    return {**result, "total": total, "unacknowledged": unack}
