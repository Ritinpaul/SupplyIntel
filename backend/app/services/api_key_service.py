import secrets
import hashlib
from datetime import datetime, timedelta
from fastapi import HTTPException, Security
from fastapi.security.api_key import APIKeyHeader

from backend.app.db.mongo import get_database

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

API_KEYS_COLLECTION = "api_keys"

class RateLimitExceeded(HTTPException):
    def __init__(self):
        super().__init__(status_code=429, detail="Rate limit exceeded")

class InvalidAPIKey(HTTPException):
    def __init__(self):
        super().__init__(status_code=403, detail="Invalid API Key")

def hash_api_key(api_key: str) -> str:
    """Hash the API key for secure storage."""
    return hashlib.sha256(api_key.encode("utf-8")).hexdigest()

def generate_api_key() -> tuple[str, str]:
    """Generate a new API key and its hash."""
    raw_key = f"si_{secrets.token_urlsafe(32)}"
    key_hash = hash_api_key(raw_key)
    return raw_key, key_hash

async def verify_api_key(api_key: str = Security(api_key_header)):
    """Dependency to verify API key and apply rate limits."""
    if not api_key:
        raise InvalidAPIKey()

    db = await anext(get_database())
    coll = db[API_KEYS_COLLECTION]
    
    key_hash = hash_api_key(api_key)
    doc = await coll.find_one({"key_hash": key_hash, "revoked": False})
    
    if not doc:
        raise InvalidAPIKey()
        
    # Rate limit check (e.g., 1000 per day)
    limit = doc.get("daily_limit", 1000)
    
    now = datetime.utcnow()
    last_reset = doc.get("last_reset_at")
    
    if not last_reset or (now - last_reset) > timedelta(days=1):
        # Reset current usage
        await coll.update_one(
            {"_id": doc["_id"]},
            {"$set": {"current_usage": 1, "last_reset_at": now}}
        )
        return doc
        
    current_usage = doc.get("current_usage", 0)
    if current_usage >= limit:
        raise RateLimitExceeded()
        
    # Increment usage
    await coll.update_one(
        {"_id": doc["_id"]},
        {"$inc": {"current_usage": 1}}
    )
    
    return doc

async def create_api_key_for_account(account_id: str, name: str = "Default Key", limit: int = 1000) -> str:
    """Creates an API key and saves the hash."""
    db = await anext(get_database())
    coll = db[API_KEYS_COLLECTION]
    
    raw_key, key_hash = generate_api_key()
    
    doc = {
        "account_id": account_id,
        "name": name,
        "key_hash": key_hash,
        "daily_limit": limit,
        "current_usage": 0,
        "last_reset_at": datetime.utcnow(),
        "created_at": datetime.utcnow(),
        "revoked": False
    }
    await coll.insert_one(doc)
    
    return raw_key
