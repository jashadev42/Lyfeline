from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from twilio.rest import Client as TwilioClient
from supabase_client import supabase
from auth import get_current_user
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

twilio = TwilioClient(
    os.environ.get("TWILIO_ACCOUNT_SID"),
    os.environ.get("TWILIO_AUTH_TOKEN"),
)
TWILIO_PHONE = os.environ.get("TWILIO_PHONE_NUMBER")


class AlertRequest(BaseModel):
    message_id: str
    latitude:   Optional[float] = None
    longitude:  Optional[float] = None


@router.post("/trigger")
async def trigger_alert(body: AlertRequest, user=Depends(get_current_user)):
    # ── 1. Get the emergency message ─────────────────────────────────────────
    msg_result = supabase.table("emergency_messages") \
        .select("*") \
        .eq("id", body.message_id) \
        .execute()

    if not msg_result.data:
        raise HTTPException(status_code=404, detail="Emergency message not found")

    emergency = msg_result.data[0]

    if emergency["user_id"] and emergency["user_id"] != user.id:
        raise HTTPException(status_code=403, detail="Not your message")

    # ── 2. Get all contacts ───────────────────────────────────────────────────
    contacts_result = supabase.table("emergency_contacts") \
        .select("*") \
        .eq("user_id", user.id) \
        .execute()

    contacts = contacts_result.data
    logger.info(f"Found {len(contacts)} contacts: {contacts}")

    if not contacts:
        raise HTTPException(status_code=400, detail="No emergency contacts set up")

    # ── 3. Build SMS body ─────────────────────────────────────────────────────
    sms_body = emergency["message"]

    if body.latitude and body.longitude:
        maps_url = f"https://maps.google.com/?q={body.latitude},{body.longitude}"
        sms_body += f"\n\n📍 My location: {maps_url}"

    logger.info(f"Sending from: {TWILIO_PHONE}")
    logger.info(f"SMS body: {sms_body}")

    # ── 4. Send SMS to all contacts ───────────────────────────────────────────
    sent_count = 0
    errors     = []

    for contact in contacts:
        try:
            logger.info(f"Sending to {contact['name']} at {contact['phone']}")
            message = twilio.messages.create(
                body=sms_body,
                from_=TWILIO_PHONE,
                to=contact["phone"],
            )
            logger.info(f"Twilio response SID: {message.sid}, status: {message.status}")
            sent_count += 1
        except Exception as e:
            logger.error(f"Failed to send to {contact['name']}: {str(e)}")
            errors.append({"contact": contact["name"], "error": str(e)})

    # ── 5. Log the alert ──────────────────────────────────────────────────────
    supabase.table("alert_logs").insert({
        "user_id":            user.id,
        "message_id":         body.message_id,
        "latitude":           body.latitude,
        "longitude":          body.longitude,
        "contacts_notified":  sent_count,
    }).execute()

    logger.info(f"Alert complete. Sent: {sent_count}, Errors: {errors}")

    return {
        "success":            True,
        "contacts_notified":  sent_count,
        "errors":             errors,
    }


@router.get("/logs")
async def get_alert_logs(user=Depends(get_current_user)):
    result = supabase.table("alert_logs") \
        .select("*, emergency_messages(title)") \
        .eq("user_id", user.id) \
        .order("sent_at", desc=True) \
        .limit(20) \
        .execute()
    return result.data
