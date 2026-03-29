from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from routes import messages, contacts, alerts

app = FastAPI(title="Lyfeline API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        os.environ.get("FRONTEND_URL", ""),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(messages.router, prefix="/messages", tags=["messages"])
app.include_router(contacts.router, prefix="/contacts", tags=["contacts"])
app.include_router(alerts.router,   prefix="/alerts",   tags=["alerts"])


@app.get("/")
def root():
    return {"status": "Lyfeline API is running"}
