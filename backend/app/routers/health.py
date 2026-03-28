"""
backend/app/routers/health.py
Health and readiness endpoints.
"""
from datetime import datetime
from typing import Any, Dict

from fastapi import APIRouter

from backend.app.db.mongo import get_database
from backend.config import get_settings

router = APIRouter(prefix="/health", tags=["health"])


@router.get("/", summary="Liveness probe")
async def health_check() -> Dict[str, Any]:
    """Returns 200 when the API process is alive."""
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "supplyintel-api",
    }


@router.get("/ready", summary="Readiness probe")
async def readiness_check() -> Dict[str, Any]:
    """Returns 200 when the API is ready to serve traffic (DB reachable)."""
    db_ok = False
    try:
        db = get_database()
        await db.command("ping")
        db_ok = True
    except Exception:
        pass

    status = "ready" if db_ok else "degraded"
    return {
        "status": status,
        "database": "connected" if db_ok else "unreachable",
        "timestamp": datetime.utcnow().isoformat(),
    }
