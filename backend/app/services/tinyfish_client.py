"""
backend/app/services/tinyfish_client.py
TinyFish Web Agent SDK client.
Provides async session management and data extraction helpers.
"""
from __future__ import annotations

import asyncio
import json
import logging
from contextlib import asynccontextmanager
from typing import Any, AsyncGenerator, Dict, Optional

import httpx

from backend.config import get_settings

logger = logging.getLogger(__name__)


class TinyFishClient:
    """
    Async client for the TinyFish Web Agent API.

    TinyFish provides an AI-powered web browsing/extraction API.
    We create a session per crawl, navigate to supplier URLs, and
    ask the agent to extract structured supply chain data.
    """

    def __init__(self) -> None:
        settings = get_settings()
        self._api_key = settings.tinyfish_api_key
        self._base_url = settings.tinyfish_base_url.rstrip("/")
        self._client: Optional[httpx.AsyncClient] = None

    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(
                base_url=self._base_url,
                headers={
                    "Authorization": f"Bearer {self._api_key}",
                    "Content-Type": "application/json",
                },
                timeout=httpx.Timeout(120.0, connect=10.0),
            )
        return self._client

    async def close(self) -> None:
        if self._client and not self._client.is_closed:
            await self._client.aclose()

    # ──────────────────────────────────────────────────────────
    # Core API methods
    # ──────────────────────────────────────────────────────────

    async def create_session(self) -> str:
        """Create a new TinyFish browser session. Returns session ID."""
        client = await self._get_client()
        resp = await client.post("/sessions")
        resp.raise_for_status()
        data = resp.json()
        session_id = data.get("id") or data.get("session_id")
        logger.debug("TinyFish session created: %s", session_id)
        return session_id

    async def navigate(self, session_id: str, url: str) -> Dict[str, Any]:
        """Navigate to a URL and return page metadata."""
        client = await self._get_client()
        resp = await client.post(
            f"/sessions/{session_id}/navigate",
            json={"url": url},
        )
        resp.raise_for_status()
        return resp.json()

    async def execute_instruction(
        self,
        session_id: str,
        instruction: str,
        schema: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Execute a natural-language extraction instruction.
        Optionally pass a JSON Schema to get structured output.
        """
        client = await self._get_client()
        payload: Dict[str, Any] = {"instruction": instruction}
        if schema:
            payload["output_schema"] = schema
        resp = await client.post(
            f"/sessions/{session_id}/execute",
            json=payload,
        )
        resp.raise_for_status()
        return resp.json()

    async def get_page_content(self, session_id: str) -> Dict[str, Any]:
        """Return the current page's text content and metadata."""
        client = await self._get_client()
        resp = await client.get(f"/sessions/{session_id}/content")
        resp.raise_for_status()
        return resp.json()

    async def take_screenshot(self, session_id: str) -> Optional[str]:
        """Take a screenshot; returns base64 PNG or None on failure."""
        try:
            client = await self._get_client()
            resp = await client.post(f"/sessions/{session_id}/screenshot")
            resp.raise_for_status()
            return resp.json().get("screenshot")
        except Exception as exc:
            logger.warning("Screenshot failed: %s", exc)
            return None

    async def close_session(self, session_id: str) -> None:
        """Close and clean up a TinyFish session."""
        try:
            client = await self._get_client()
            await client.delete(f"/sessions/{session_id}")
            logger.debug("TinyFish session closed: %s", session_id)
        except Exception as exc:
            logger.warning("Error closing session %s: %s", session_id, exc)

    # ──────────────────────────────────────────────────────────
    # High-level extraction
    # ──────────────────────────────────────────────────────────

    @asynccontextmanager
    async def session(self) -> AsyncGenerator[str, None]:
        """Context manager that creates and auto-closes a session."""
        session_id = await self.create_session()
        try:
            yield session_id
        finally:
            await self.close_session(session_id)

    async def extract_supply_data(
        self,
        url: str,
        instructions: str,
        part_number: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Full extraction flow:
        1. Create session
        2. Navigate to URL
        3. Execute natural-language instructions
        4. Capture screenshot
        5. Close session
        Returns extracted data dict.
        """
        if self._api_key == "your_tinyfish_api_key_here" or not self._api_key:
            logger.info("Using MOCK TinyFish extraction for %s", url)
            return {
                "price": 1250.00,
                "currency": "USD",
                "availability": "in_stock",
                "lead_time_days": 14,
                "moq": 100,
                "raw_text": f"Mock data for {url} part {part_number}",
                "data_points": [{"key": "status", "value": "normal"}],
                "_session_id": "mock_session_123",
                "_screenshot": None,
            }

        # Build a structured extraction schema for common supply fields
        extraction_schema = {
            "type": "object",
            "properties": {
                "price": {"type": ["number", "null"], "description": "Unit price in local currency"},
                "currency": {"type": ["string", "null"], "description": "ISO 4217 currency code"},
                "availability": {
                    "type": ["string", "null"],
                    "description": "Availability status (in_stock / out_of_stock / limited / unknown)",
                },
                "lead_time_days": {
                    "type": ["integer", "null"],
                    "description": "Lead time in calendar days",
                },
                "moq": {
                    "type": ["integer", "null"],
                    "description": "Minimum order quantity",
                },
                "raw_text": {
                    "type": "string",
                    "description": "Key text extracted from the page relevant to the instructions",
                },
                "data_points": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "key": {"type": "string"},
                            "value": {},
                            "unit": {"type": ["string", "null"]},
                        },
                    },
                    "description": "Additional structured data points",
                },
            },
        }

        full_instruction = instructions
        if part_number:
            full_instruction = (
                f"Focus on part number {part_number}. {instructions}"
            )

        async with self.session() as session_id:
            logger.info("TinyFish %s — navigating to %s", session_id, url)
            await self.navigate(session_id, url)

            logger.info("TinyFish %s — executing extraction", session_id)
            result = await self.execute_instruction(
                session_id,
                full_instruction,
                schema=extraction_schema,
            )

            screenshot = await self.take_screenshot(session_id)

        extracted: Dict[str, Any] = {}
        # TinyFish may return the data under various keys
        if isinstance(result, dict):
            extracted = result.get("data") or result.get("result") or result
        
        if screenshot:
            extracted["_screenshot"] = screenshot

        extracted["_session_id"] = session_id
        logger.info("TinyFish extraction complete. Keys: %s", list(extracted.keys()))
        return extracted


# ──────────────────────────────────────────────────────────────
# Singleton
# ──────────────────────────────────────────────────────────────

_client_instance: Optional[TinyFishClient] = None


def get_tinyfish_client() -> TinyFishClient:
    global _client_instance
    if _client_instance is None:
        _client_instance = TinyFishClient()
    return _client_instance
