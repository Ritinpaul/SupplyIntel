"""
backend/app/db/seeds.py
Seed realistic demo monitors for hackathon demos.
Run via: python scripts/seed_demo.py
"""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime

from backend.app.db.mongo import connect_db, monitors_collection, disconnect_db
from backend.app.models.db_models import MonitorDocument

logger = logging.getLogger(__name__)

DEMO_MONITORS = [
    {
        "name": "TSMC N3 Wafer Pricing — Semiconductors",
        "supplier_url": "https://www.tsmc.com/english/dedicatedFoundry/technology/logic/l_3nm",
        "crawl_instructions": (
            "Navigate to the TSMC N3 process technology page. "
            "Extract any pricing information, capacity announcements, lead time estimates, "
            "and technology availability dates. Also check for any risk advisories or supply notices."
        ),
        "part_number": "N3E-WAFER",
        "category": "semiconductors",
        "alert_emails": ["procurement@example.com"],
        "interval_minutes": 60,
        "tags": ["semiconductors", "foundry", "critical"],
    },
    {
        "name": "Mouser Electronics — STM32H7 Availability",
        "supplier_url": "https://www.mouser.com/c/?q=STM32H7",
        "crawl_instructions": (
            "Search for STM32H7 series microcontrollers on Mouser Electronics. "
            "Extract: stock availability (in stock / out of stock), current unit price for 100-unit quantity, "
            "lead time in weeks, and any allocation notices. "
            "Look for price changes vs last week."
        ),
        "part_number": "STM32H743ZIT6",
        "category": "microcontrollers",
        "alert_emails": ["procurement@example.com"],
        "interval_minutes": 30,
        "tags": ["MCU", "STMicro", "stock-watch"],
    },
    {
        "name": "Flexport Ocean Freight — Asia Pacific Index",
        "supplier_url": "https://www.flexport.com/freight-rate-index/",
        "crawl_instructions": (
            "Navigate to the Flexport freight rate index. "
            "Extract current spot rates for Shanghai to Los Angeles (USD/FEU), "
            "week-over-week change percentage, and any carrier schedule reliability scores. "
            "Note any port congestion warnings."
        ),
        "category": "logistics",
        "alert_emails": ["logistics@example.com"],
        "interval_minutes": 120,
        "tags": ["freight", "logistics", "ocean"],
    },
    {
        "name": "LME Copper Spot Price",
        "supplier_url": "https://www.lme.com/Metals/Non-ferrous/LME-Copper",
        "crawl_instructions": (
            "Go to the LME Copper page. "
            "Extract the current official cash price (USD/tonne), 3-month forward price, "
            "daily change in USD and percentage, and open interest if visible. "
            "Note any market commentary or alerts."
        ),
        "part_number": "LME-COPPER-CASH",
        "category": "raw_materials",
        "alert_emails": ["commodities@example.com"],
        "interval_minutes": 15,
        "tags": ["copper", "commodities", "metals"],
    },
    {
        "name": "Digi-Key — Murata MLCC Capacitors 100nF",
        "supplier_url": "https://www.digikey.com/en/products/filter/capacitors/mlcc-multilayer-ceramic-capacitors/56",
        "crawl_instructions": (
            "Search Digi-Key for Murata 100nF MLCC capacitors (0402 package, 50V, X7R dielectric). "
            "Extract: best price per unit (1000-pcs quantity), available stock quantity, "
            "lead time for back-ordered items, and any factory allocation notices."
        ),
        "part_number": "GRM155R71H104KE14D",
        "category": "passive_components",
        "alert_emails": ["procurement@example.com"],
        "interval_minutes": 60,
        "tags": ["MLCC", "capacitors", "passives", "Murata"],
    },
]


async def seed_demo() -> None:
    await connect_db()
    col = monitors_collection()

    count = await col.count_documents({})
    if count > 0:
        logger.info("Monitors collection already has %d documents — skipping seed.", count)
        await disconnect_db()
        return

    docs = []
    now = datetime.utcnow()
    for m in DEMO_MONITORS:
        doc = MonitorDocument.__dataclass_fields__  # just for reference
        docs.append({
            **m,
            "status": "active",
            "created_at": now,
            "updated_at": now,
            "last_crawled_at": None,
            "total_crawls": 0,
            "total_alerts": 0,
        })

    result = await col.insert_many(docs)
    logger.info("Seeded %d demo monitors.", len(result.inserted_ids))
    await disconnect_db()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(seed_demo())
