import json
from pathlib import Path
from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter(prefix="/branding", tags=["Branding"])

BRANDING_FILE = Path(__file__).parent.parent.parent / "config" / "branding.json"

@router.get("/")
async def get_branding() -> Dict[str, Any]:
    """Get the white-label branding configuration."""
    if not BRANDING_FILE.exists():
        return {
          "company_name": "SupplyIntel Default",
          "logo_url": "https://supplyintel.example.com/logo.png",
          "primary_color": "#0F172A",
          "secondary_color": "#3B82F6",
          "support_email": "support@supplyintel.example.com"
        }
        
    with open(BRANDING_FILE, "r", encoding="utf-8") as f:
        branding_data = json.load(f)
        
    return branding_data
