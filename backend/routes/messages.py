from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from supabase_client import supabase
from auth import get_current_user

router = APIRouter()


class MessageCreate(BaseModel):
    title: str
    message: str
    is_active: Optional[bool] = True


class MessageUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    is_active: Optional[bool] = None


@router.get("/")
async def get_messages(user=Depends(get_current_user)):
    """Get all preset messages plus the user's custom messages."""
    presets = supabase.table("emergency_messages") \
        .select("*") \
        .is_("user_id", "null") \
        .eq("is_preset", True) \
        .execute()

    custom = supabase.table("emergency_messages") \
        .select("*") \
        .eq("user_id", user.id) \
        .execute()

    return {
        "presets": presets.data,
        "custom": custom.data
    }


@router.post("/")
async def create_message(body: MessageCreate, user=Depends(get_current_user)):
    """Create a custom emergency message."""
    result = supabase.table("emergency_messages").insert({
        "user_id":   user.id,
        "title":     body.title,
        "message":   body.message,
        "is_preset": False,
        "is_active": body.is_active,
    }).execute()

    return result.data[0]


@router.patch("/{message_id}")
async def update_message(message_id: str, body: MessageUpdate, user=Depends(get_current_user)):
    """Update a custom message (cannot edit presets)."""
    existing = supabase.table("emergency_messages") \
        .select("*") \
        .eq("id", message_id) \
        .eq("user_id", user.id) \
        .execute()

    if not existing.data:
        raise HTTPException(status_code=404, detail="Message not found or not yours")

    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    result = supabase.table("emergency_messages") \
        .update(updates) \
        .eq("id", message_id) \
        .execute()

    return result.data[0]


@router.delete("/{message_id}")
async def delete_message(message_id: str, user=Depends(get_current_user)):
    """Delete a custom message."""
    existing = supabase.table("emergency_messages") \
        .select("*") \
        .eq("id", message_id) \
        .eq("user_id", user.id) \
        .execute()

    if not existing.data:
        raise HTTPException(status_code=404, detail="Message not found or not yours")

    supabase.table("emergency_messages").delete().eq("id", message_id).execute()
    return {"success": True}
