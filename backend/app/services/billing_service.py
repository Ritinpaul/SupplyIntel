"""
backend/app/services/billing_service.py
Service for integrating with Stripe for subscription billing.
"""
import logging
from typing import Optional, Any

try:
    import stripe
except ImportError:
    stripe = None

from backend.config import get_settings
from backend.app.db.mongo import accounts_collection

logger = logging.getLogger(__name__)

class BillingService:
    def __init__(self):
        settings = get_settings()
        self.api_key = settings.stripe_api_key
        self.webhook_secret = settings.stripe_webhook_secret
        if stripe and self.api_key:
            stripe.api_key = self.api_key

    async def create_checkout_session(self, account_id: str, success_url: str, cancel_url: str) -> str:
        if not stripe or not self.api_key:
            raise ValueError("Stripe is not configured.")

        # Ensure account exists
        accounts = accounts_collection()
        account = await accounts.find_one({"name": account_id})
        if not account:
            account = {
                "name": account_id,
                "paid_tier": False,
                "stripe_customer_id": None
            }
            await accounts.insert_one(account)

        customer_id = account.get("stripe_customer_id")
        
        session_params = {
            "payment_method_types": ["card"],
            "line_items": [{
                "price_data": {
                    "currency": "usd",
                    "recurring": {"interval": "month"},
                    "product_data": {"name": "SupplyIntel Pro Tier"},
                    "unit_amount": 9900,  # $99.00/month
                },
                "quantity": 1,
            }],
            "mode": "subscription",
            "success_url": success_url,
            "cancel_url": cancel_url,
            "client_reference_id": account_id,
        }

        if customer_id:
            session_params["customer"] = customer_id
        else:
            session_params["customer_email"] = f"{account_id}@placeholder.com" # Simplification for MVP

        try:
            session = stripe.checkout.Session.create(**session_params)
            return session.url
        except Exception as exc:
            logger.error("Failed to create Stripe checkout session: %s", exc)
            raise

    async def create_customer_portal(self, account_id: str, return_url: str) -> str:
        if not stripe or not self.api_key:
            raise ValueError("Stripe is not configured.")

        accounts = accounts_collection()
        account = await accounts.find_one({"name": account_id})
        if not account or not account.get("stripe_customer_id"):
            raise ValueError("Account does not have a Stripe customer ID.")

        try:
            session = stripe.billing_portal.Session.create(
                customer=account["stripe_customer_id"],
                return_url=return_url
            )
            return session.url
        except Exception as exc:
            logger.error("Failed to create billing portal session: %s", exc)
            raise

    async def handle_webhook(self, payload: bytes, sig_header: str) -> None:
        if not stripe or not self.webhook_secret:
            logger.warning("Stripe webhook received but stripe is not configured.")
            return

        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, self.webhook_secret
            )
        except ValueError as e:
            # Invalid payload
            raise ValueError("Invalid payload") from e
        except stripe.error.SignatureVerificationError as e:
            # Invalid signature
            raise ValueError("Invalid signature") from e

        # Handle the event
        logger.info("Received Stripe webhook event: %s", event.type)
        if event.type == "checkout.session.completed":
            session = event.data.object
            account_id = session.get("client_reference_id")
            customer_id = session.get("customer")
            if account_id and customer_id:
                accounts = accounts_collection()
                await accounts.update_one(
                    {"name": account_id},
                    {"$set": {"stripe_customer_id": customer_id, "paid_tier": True}},
                    upsert=True
                )
                logger.info("Account %s granted paid tier.", account_id)
        elif event.type == "customer.subscription.deleted":
            subscription = event.data.object
            customer_id = subscription.get("customer")
            if customer_id:
                accounts = accounts_collection()
                await accounts.update_one(
                    {"stripe_customer_id": customer_id},
                    {"$set": {"paid_tier": False}}
                )
                logger.info("Account associated with customer %s had paid tier revoked.", customer_id)

_billing_service_instance: Optional[BillingService] = None

def get_billing_service() -> BillingService:
    global _billing_service_instance
    if _billing_service_instance is None:
        _billing_service_instance = BillingService()
    return _billing_service_instance
