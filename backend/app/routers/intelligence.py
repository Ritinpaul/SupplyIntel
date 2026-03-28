"""
backend/app/routers/intelligence.py
Endpoints for analysis results and on-demand analysis.
"""
from typing import Any, Dict, Optional

from fastapi import APIRouter, HTTPException, Path, Query

from backend.app.db.mongo import analyses_collection
from backend.app.utils.object_id import doc_to_response, parse_oid

router = APIRouter(prefix="/intelligence", tags=["intelligence"])


@router.get("/analyses", summary="List analysis records")
async def list_analyses(
    monitor_id: Optional[str] = Query(None),
    risk_level: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
) -> Dict[str, Any]:
    analyses = analyses_collection()
    query: Dict[str, Any] = {}
    if monitor_id:
        query["monitor_id"] = monitor_id
    if risk_level:
        query["risk_level"] = risk_level

    total = await analyses.count_documents(query)
    cursor = analyses.find(query, {"raw_llm_response": 0}).skip(skip).limit(limit).sort("created_at", -1)
    items = [doc_to_response(d) async for d in cursor]
    return {"total": total, "skip": skip, "limit": limit, "items": items}


@router.get("/analyses/{analysis_id}", summary="Get analysis details")
async def get_analysis(analysis_id: str = Path(...)) -> Dict[str, Any]:
    analyses = analyses_collection()
    doc = await analyses.find_one({"_id": parse_oid(analysis_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return doc_to_response(doc)


@router.post(
    "/analyse/{crawl_id}",
    summary="Re-run LLM analysis on an existing crawl",
)
async def reanalyse_crawl(crawl_id: str = Path(...)) -> Dict[str, Any]:
    from backend.app.services.intelligence_service import get_intelligence_service

    intel = get_intelligence_service()
    try:
        result = await intel.analyse_crawl(crawl_id)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/risk-dashboard", summary="Aggregate risk metrics across all monitors")
async def risk_dashboard() -> Dict[str, Any]:
    analyses = analyses_collection()
    from backend.app.db.mongo import monitors_collection

    monitors = monitors_collection()
    total_monitors = await monitors.count_documents({})
    active_monitors = await monitors.count_documents({"is_active": True})

    # Latest analysis per monitor via aggregation
    pipeline = [
        {"$sort": {"created_at": -1}},
        {"$group": {"_id": "$monitor_id", "latest": {"$first": "$$ROOT"}}},
    ]
    risk_counts: Dict[str, int] = {"low": 0, "medium": 0, "high": 0, "critical": 0}
    risk_scores = []
    async for doc in analyses.aggregate(pipeline):
        level = doc["latest"].get("risk_level", "medium")
        risk_counts[level] = risk_counts.get(level, 0) + 1
        s = doc["latest"].get("risk_score")
        if s is not None:
            risk_scores.append(s)

    avg_score = round(sum(risk_scores) / len(risk_scores), 1) if risk_scores else 0.0

    return {
        "total_monitors": total_monitors,
        "active_monitors": active_monitors,
        "average_risk_score": avg_score,
        "risk_breakdown": risk_counts,
        "monitors_analysed": len(risk_scores),
    }


@router.get("/forecast/{monitor_id}", summary="Get 14-day predictive risk forecast")
async def get_forecast(monitor_id: str = Path(...)) -> Dict[str, Any]:
    from backend.app.services.intelligence_service import get_intelligence_service
    intel = get_intelligence_service()
    
    try:
        from backend.app.db.mongo import monitors_collection
        from bson.errors import InvalidId
        try:
            from bson import ObjectId
            mid = ObjectId(monitor_id)
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid monitor_id format")
            
        monitor = await monitors_collection().find_one({"_id": mid})
        if not monitor:
            raise HTTPException(status_code=404, detail="Monitor not found")
            
        result = await intel.compute_predictive_risk(monitor_id)
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/dashboard-summary", summary="Get top-level metrics for dashboard")
async def dashboard_summary() -> Dict[str, Any]:
    from backend.app.db.mongo import monitors_collection, alerts_collection, analyses_collection, executions_collection
    
    monitors_col = monitors_collection()
    alerts_col = alerts_collection()
    analyses_col = analyses_collection()
    executions_col = executions_collection()

    total_monitors = await monitors_col.count_documents({})
    active_alerts = await alerts_col.count_documents({"acknowledged": False})
    critical_alerts = await alerts_col.count_documents({"severity": "CRITICAL", "acknowledged": False})
    pending_executions = await executions_col.count_documents({"status": "pending_approval"})
    
    pipeline = [
        {"$sort": {"created_at": -1}},
        {"$group": {"_id": "$monitor_id", "latest": {"$first": "$$ROOT"}}},
    ]
    risk_scores = []
    async for doc in analyses_col.aggregate(pipeline):
        s = doc["latest"].get("risk_score")
        if s is not None:
            risk_scores.append(s)
            
    avg_score = round(sum(risk_scores) / len(risk_scores), 2) if risk_scores else 0.0

    return {
        "totalMonitors": total_monitors,
        "activeAlerts": active_alerts,
        "criticalAlerts": critical_alerts,
        "pendingExecutions": pending_executions,
        "avgRiskScore": avg_score
    }
