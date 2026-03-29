from fastapi import Header, HTTPException
from supabase_client import supabase


async def get_current_user(authorization: str = Header(...)):
    """
    Extract and verify the Supabase JWT from the Authorization header.
    Returns the user dict if valid, raises 401 otherwise.
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.replace("Bearer ", "")

    try:
        response = supabase.auth.get_user(token)
        if not response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return response.user
    except Exception:
        raise HTTPException(status_code=401, detail="Could not validate token")
