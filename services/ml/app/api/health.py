"""Health check endpoint"""
from fastapi import APIRouter
from datetime import datetime

router = APIRouter()

@router.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": "visnova-ml",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "models": {
            "transaction_generator": "ready",
            "fraud_detection": "ready",
            "credit_scoring": "ready"
        }
    }
