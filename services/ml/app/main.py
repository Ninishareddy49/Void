"""
Visnova ML Service - FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health, generator, fraud, credit

app = FastAPI(
    title="Visnova ML Service",
    description="ML-powered transaction generation, fraud detection, and credit scoring",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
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
