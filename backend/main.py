"""
backend/main.py
FastAPI application entry-point for SupplyIntel.
"""
import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.config import settings
from backend.app.db.mongo import close_mongo, init_mongo
from backend.app.routers import alerts, crawls, health, intelligence, monitors, executions, billing, templates, api_keys, branding

logger = logging.getLogger("supplyintel")
logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(name)s | %(message)s")

# ──────────────────────────────────────────────────────────────
# Background scheduler
# ──────────────────────────────────────────────────────────────

_scheduler_task: asyncio.Task | None = None


async def _scheduler_loop() -> None:
    """Minimal in-process scheduler: polls every 5 min, crawls due monitors."""
    from datetime import datetime, timedelta
    from backend.app.db.mongo import monitors_collection, crawls_collection
    from backend.app.services.crawler_service import get_crawler_service
    from backend.app.services.intelligence_service import get_intelligence_service
    from backend.app.services.alert_service import get_alert_service

    await asyncio.sleep(10)  # warm-up delay

    while True:
        try:
            now = datetime.utcnow()
            monitors = monitors_collection()
            cursor = monitors.find({"is_active": True})
            async for monitor in cursor:
                freq_h = monitor.get("crawl_frequency_hours", 24)
                last = monitor.get("last_crawled_at")
                due = last is None or (now - last) >= timedelta(hours=freq_h)
                if not due:
                    continue
                mid = str(monitor["_id"])
                logger.info("Scheduler: crawling monitor %s", mid)
                try:
                    crawler = get_crawler_service()
                    intel = get_intelligence_service()
                    alerts_svc = get_alert_service()

                    crawl_result = await crawler.run_crawl(mid)
                    if crawl_result["status"] == "failed":
                        continue
                    analysis = await intel.analyse_crawl(crawl_result["crawl_id"])
                    await alerts_svc.evaluate_and_dispatch(
                        monitor_id=mid,
                        crawl_id=crawl_result["crawl_id"],
                        extracted=crawl_result.get("extracted", {}),
                        risk_score=analysis.get("risk_score", 50),
                        anomalies=analysis.get("anomalies", []),
                    )
                except Exception as exc:  # noqa: BLE001
                    logger.error("Scheduler crawl error for %s: %s", mid, exc)
        except Exception as exc:  # noqa: BLE001
            logger.error("Scheduler loop error: %s", exc)

        await asyncio.sleep(300)  # 5-minute polling interval


# ──────────────────────────────────────────────────────────────
# Lifespan
# ──────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    global _scheduler_task
    logger.info("Connecting to MongoDB …")
    await init_mongo()
    logger.info("MongoDB connected ✓")

    _scheduler_task = asyncio.create_task(_scheduler_loop())
    logger.info("Background scheduler started ✓")

    yield

    if _scheduler_task:
        _scheduler_task.cancel()
        try:
            await _scheduler_task
        except asyncio.CancelledError:
            pass
    await close_mongo()
    logger.info("Shutdown complete.")


# ──────────────────────────────────────────────────────────────
# App
# ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="SupplyIntel API",
    description="AI-powered supply chain risk monitoring via Tinyfish",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────────────────────────────
# Routers
# ──────────────────────────────────────────────────────────────

app.include_router(health.router)
app.include_router(monitors.router, prefix="/api/v1")
app.include_router(crawls.router, prefix="/api/v1")
app.include_router(alerts.router, prefix="/api/v1")
app.include_router(intelligence.router, prefix="/api/v1")
app.include_router(executions.router, prefix="/api/v1")
app.include_router(billing.router, prefix="/api/v1")
app.include_router(templates.router, prefix="/api/v1")
app.include_router(api_keys.router, prefix="/api/v1")
app.include_router(branding.router, prefix="/api/v1")


@app.exception_handler(Exception)
async def generic_error_handler(request, exc):
    logger.error("Unhandled exception: %s", exc, exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred."},
    )
