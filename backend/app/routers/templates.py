import json
from pathlib import Path
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends

from backend.app.models.schemas import MonitorCreate
from backend.app.db.mongo import get_database, MONITORS_COLLECTION
from backend.app.services.api_key_service import verify_api_key

router = APIRouter(prefix="/templates", tags=["Templates"])

TEMPLATES_DIR = Path(__file__).parent.parent.parent / "templates"

@router.get("/")
async def list_templates() -> Dict[str, Any]:
    """List available industry templates."""
    if not TEMPLATES_DIR.exists():
        return {"templates": []}
        
    templates = []
    for file_path in TEMPLATES_DIR.glob("*.json"):
        templates.append(file_path.stem)
        
    return {"templates": templates}

@router.get("/{template_name}")
async def get_template(template_name: str) -> List[Dict[str, Any]]:
    """Get monitors in a specific template."""
    file_path = TEMPLATES_DIR / f"{template_name}.json"
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Template not found")
        
    with open(file_path, "r", encoding="utf-8") as f:
        monitors = json.load(f)
        
    return monitors

@router.post("/{template_name}/install")
async def install_template(template_name: str, db=Depends(get_database)) -> Dict[str, Any]:
    """Install a template (create its monitors)."""
    file_path = TEMPLATES_DIR / f"{template_name}.json"
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Template not found")
        
    with open(file_path, "r", encoding="utf-8") as f:
        monitors_data = json.load(f)
        
    created_count = 0
    coll = db[MONITORS_COLLECTION]
    
    for monitor_data in monitors_data:
        # Simple installation: just insert
        monitor_doc = MonitorCreate(**monitor_data)
        doc = monitor_doc.model_dump()
        doc["status"] = "active"
        doc["total_crawls"] = 0
        doc["total_alerts"] = 0
        
        await coll.insert_one(doc)
        created_count += 1
        
    return {"status": "success", "installed": created_count, "template": template_name}
