"""
backend/app/routers/billing.py
Endpoints for Stripe billing integration.
"""
from typing import Any, Dict

from fastapi import APIRouter, HTTPException, Request
from backend.app.models.schemas import (
    CheckoutSessionRequest,
    BillingPortalRequest,
    BillingUrlResponse
)
from backend.app.services.billing_service import get_billing_service

router = APIRouter(prefix="/billing", tags=["billing"])

@router.post("/subscribe", response_model=BillingUrlResponse, summary="Create a Checkout Session")
async def create_checkout_session(req: CheckoutSessionRequest) -> Dict[str, Any]:
    billing = get_billing_service()
    try:
        url = await billing.create_checkout_session(req.account_id, req.success_url, req.cancel_url)
        return {"url": url}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.post("/portal", response_model=BillingUrlResponse, summary="Create a Customer Portal Session")
async def create_portal_session(req: BillingPortalRequest) -> Dict[str, Any]:
    billing = get_billing_service()
    try:
        url = await billing.create_customer_portal(req.account_id, return_url="http://localhost:3000/dashboard")
        return {"url": url}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.post("/webhook", summary="Stripe Webhook handler")
async def stripe_webhook(request: Request) -> Dict[str, Any]:
    billing = get_billing_service()
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing Stripe signature header")
        
    try:
        await billing.handle_webhook(payload, sig_header)
        return {"status": "success"}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
