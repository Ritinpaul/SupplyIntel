from fastapi import APIRouter, Depends, HTTPException
from typing import Dict, Any, List
from backend.app.db.mongo import get_database
from backend.app.services.api_key_service import create_api_key_for_account, API_KEYS_COLLECTION

router = APIRouter(prefix="/api-keys", tags=["API Keys"])

@router.post("/")
async def create_key(account_id: str, name: str = "Default Key", db=Depends(get_database)) -> Dict[str, Any]:
    """Create a new API key."""
    raw_key = await create_api_key_for_account(account_id, name)
    return {"status": "success", "api_key": raw_key}

@router.get("/")
async def list_keys(account_id: str, db=Depends(get_database)) -> Dict[str, Any]:
    """List API keys for an account."""
    coll = db[API_KEYS_COLLECTION]
    cursor = coll.find({"account_id": account_id}, {"key_hash": 0})
    keys = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        keys.append(doc)
    return {"api_keys": keys}

@router.delete("/{key_id}")
async def revoke_key(key_id: str, account_id: str, db=Depends(get_database)) -> Dict[str, Any]:
    """Revoke an API key."""
    from bson import ObjectId
    coll = db[API_KEYS_COLLECTION]
    
    result = await coll.update_one(
        {"_id": ObjectId(key_id), "account_id": account_id},
        {"$set": {"revoked": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Key not found or already revoked")
        
    return {"status": "success", "message": "Key revoked successfully"}
