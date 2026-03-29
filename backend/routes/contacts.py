from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from supabase_client import supabase
from auth import get_current_user

router = APIRouter()


class ContactCreate(BaseModel):
    name: str
    phone: str


class ContactUpdate(BaseModel):
    name: str = None
    phone: str = None


@router.get("/")
async def get_contacts(user=Depends(get_current_user)):
    result = supabase.table("emergency_contacts") \
        .select("*") \
        .eq("user_id", user.id) \
        .order("created_at") \
        .execute()
    return result.data


@router.post("/")
async def create_contact(body: ContactCreate, user=Depends(get_current_user)):
    result = supabase.table("emergency_contacts").insert({
        "user_id": user.id,
        "name":    body.name,
        "phone":   body.phone,
    }).execute()
    return result.data[0]


@router.patch("/{contact_id}")
async def update_contact(contact_id: str, body: ContactUpdate, user=Depends(get_current_user)):
    existing = supabase.table("emergency_contacts") \
        .select("*") \
        .eq("id", contact_id) \
        .eq("user_id", user.id) \
        .execute()

    if not existing.data:
        raise HTTPException(status_code=404, detail="Contact not found or not yours")

    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    result = supabase.table("emergency_contacts") \
        .update(updates) \
        .eq("id", contact_id) \
        .execute()
    return result.data[0]


@router.delete("/{contact_id}")
async def delete_contact(contact_id: str, user=Depends(get_current_user)):
    existing = supabase.table("emergency_contacts") \
        .select("*") \
        .eq("id", contact_id) \
        .eq("user_id", user.id) \
        .execute()

    if not existing.data:
        raise HTTPException(status_code=404, detail="Contact not found or not yours")

    supabase.table("emergency_contacts").delete().eq("id", contact_id).execute()
    return {"success": True}
