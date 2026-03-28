"""
backend/app/db/mongo.py
Async MongoDB client management with Motor.
Provides a global database instance and collection accessors.
"""
from __future__ import annotations

import logging
from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo import IndexModel, ASCENDING, DESCENDING

from backend.config import get_settings
from backend.app.models.db_models import (
    MONITORS_COLLECTION,
    CRAWLS_COLLECTION,
    REPORTS_COLLECTION,
    ALERTS_COLLECTION,
    EXECUTIONS_COLLECTION,
    ACCOUNTS_COLLECTION,
)

logger = logging.getLogger(__name__)

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


async def connect_db() -> None:
    """Open Motor connection and create indexes."""
    global _client, _db
    settings = get_settings()
    logger.info("Connecting to MongoDB at %s …", settings.mongodb_uri)
    _client = AsyncIOMotorClient(settings.mongodb_uri)
    _db = _client[settings.mongodb_db_name]
    await _create_indexes()
    logger.info("MongoDB connected — db: %s", settings.mongodb_db_name)


# Aliases expected by main.py
init_mongo = connect_db


async def disconnect_db() -> None:
    """Close Motor connection."""
    global _client
    if _client:
        _client.close()
        logger.info("MongoDB disconnected.")


# Alias expected by main.py
close_mongo = disconnect_db


def get_db() -> AsyncIOMotorDatabase:
    """Return the active Motor database. Raises if not connected."""
    if _db is None:
        raise RuntimeError("Database not initialised. Call init_mongo() first.")
    return _db


# Alias used by some routers
get_database = get_db


# ──────────────────────────────────────────────────────────────
# Collection helpers
# ──────────────────────────────────────────────────────────────

def monitors_collection():
    return get_db()[MONITORS_COLLECTION]


def crawls_collection():
    return get_db()[CRAWLS_COLLECTION]


def reports_collection():
    return get_db()[REPORTS_COLLECTION]


def alerts_collection():
    return get_db()[ALERTS_COLLECTION]


def executions_collection():
    return get_db()[EXECUTIONS_COLLECTION]


def accounts_collection():
    return get_db()[ACCOUNTS_COLLECTION]


ANALYSES_COLLECTION = "analyses"


def analyses_collection():
    """Collection for LLM-generated risk analysis documents."""
    return get_db()[ANALYSES_COLLECTION]


# ──────────────────────────────────────────────────────────────
# Index setup
# ──────────────────────────────────────────────────────────────

async def _create_indexes() -> None:
    db = get_db()

    await db[MONITORS_COLLECTION].create_indexes([
        IndexModel([("status", ASCENDING)]),
        IndexModel([("created_at", DESCENDING)]),
        IndexModel([("tags", ASCENDING)]),
    ])

    await db[CRAWLS_COLLECTION].create_indexes([
        IndexModel([("monitor_id", ASCENDING)]),
        IndexModel([("status", ASCENDING)]),
        IndexModel([("created_at", DESCENDING)]),
    ])

    await db[REPORTS_COLLECTION].create_indexes([
        IndexModel([("monitor_id", ASCENDING)]),
        IndexModel([("generated_at", DESCENDING)]),
        IndexModel([("overall_risk_score", DESCENDING)]),
    ])

    await db[ALERTS_COLLECTION].create_indexes([
        IndexModel([("monitor_id", ASCENDING)]),
        IndexModel([("severity", ASCENDING)]),
        IndexModel([("dispatched_at", DESCENDING)]),
        IndexModel([("acknowledged", ASCENDING)]),
    ])

    await db[ANALYSES_COLLECTION].create_indexes([
        IndexModel([("monitor_id", ASCENDING)]),
        IndexModel([("crawl_id", ASCENDING)]),
        IndexModel([("generated_at", DESCENDING)]),
        IndexModel([("risk_score", DESCENDING)]),
    ])

    await db[EXECUTIONS_COLLECTION].create_indexes([
        IndexModel([("monitor_id", ASCENDING)]),
        IndexModel([("status", ASCENDING)]),
        IndexModel([("created_at", DESCENDING)]),
    ])

    await db[ACCOUNTS_COLLECTION].create_indexes([
        IndexModel([("stripe_customer_id", ASCENDING)]),
    ])

    logger.info("MongoDB indexes created.")
