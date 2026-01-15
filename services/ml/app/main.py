"""
Visnova ML Service - FastAPI Application
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health, generator, fraud, credit

app = FastAPI(
    title="Visnova ML Service",
    description="ML-powered transaction generation, fraud detection, and credit scoring",
    version="1.0.0"
)

# CORS Configuration - Allow production and dev origins
allowed_origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "https://visnova-web.onrender.com",
    "https://visnova-api.onrender.com",
]

# Add production URLs from environment
if os.getenv("FRONTEND_URL"):
    allowed_origins.append(os.getenv("FRONTEND_URL"))
if os.getenv("API_URL"):
    allowed_origins.append(os.getenv("API_URL"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(health.router, tags=["Health"])
app.include_router(generator.router, prefix="/api/generator", tags=["Transaction Generator"])
app.include_router(fraud.router, prefix="/api/fraud", tags=["Fraud Detection"])
app.include_router(credit.router, prefix="/api/credit", tags=["Credit Scoring"])

@app.on_event("startup")
async def startup_event():
    print("""
    🤖 Visnova ML Service
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    ➜  Local:   http://localhost:8000
    ➜  Docs:    http://localhost:8000/docs
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    """)
