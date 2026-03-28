"""
backend/app/utils/object_id.py
Helpers for MongoDB ObjectId ↔ string conversion.
"""
from bson import ObjectId
from fastapi import HTTPException


def parse_oid(raw: str) -> ObjectId:
    try:
        return ObjectId(raw)
    except Exception:
        raise HTTPException(status_code=400, detail=f"Invalid ObjectId: {raw!r}")


def doc_to_response(doc: dict) -> dict:
    """Convert a MongoDB document to a JSON-serialisable dict."""
    if doc is None:
        return {}
    result = {}
    for k, v in doc.items():
        if k == "_id":
            result["id"] = str(v)
        elif isinstance(v, ObjectId):
            result[k] = str(v)
        else:
            result[k] = v
    return result
