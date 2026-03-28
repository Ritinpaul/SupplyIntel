"""
backend/app/routers/crawls.py
Read-only crawl history endpoints.
"""
from typing import Any, Dict, Optional

from fastapi import APIRouter, HTTPException, Path, Query

from backend.app.db.mongo import crawls_collection
from backend.app.utils.object_id import doc_to_response, parse_oid

router = APIRouter(prefix="/crawls", tags=["crawls"])


@router.get("/", summary="List crawl records")
async def list_crawls(
    monitor_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
) -> Dict[str, Any]:
    crawls = crawls_collection()
    query: Dict[str, Any] = {}
    if monitor_id:
        query["monitor_id"] = monitor_id
    if status:
        query["status"] = status

    total = await crawls.count_documents(query)
    cursor = crawls.find(query, {"screenshot_b64": 0}).skip(skip).limit(limit).sort("created_at", -1)
    items = [doc_to_response(d) async for d in cursor]
    return {"total": total, "skip": skip, "limit": limit, "items": items}


@router.get("/{crawl_id}", summary="Get crawl details")
async def get_crawl(crawl_id: str = Path(...)) -> Dict[str, Any]:
    crawls = crawls_collection()
    doc = await crawls.find_one({"_id": parse_oid(crawl_id)}, {"screenshot_b64": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Crawl not found")
    return doc_to_response(doc)


@router.get("/{crawl_id}/screenshot", summary="Get crawl screenshot (base64)")
async def get_crawl_screenshot(crawl_id: str = Path(...)) -> Dict[str, Any]:
    crawls = crawls_collection()
    doc = await crawls.find_one({"_id": parse_oid(crawl_id)}, {"screenshot_b64": 1})
    if not doc:
        raise HTTPException(status_code=404, detail="Crawl not found")
    return {"crawl_id": crawl_id, "screenshot_b64": doc.get("screenshot_b64")}
