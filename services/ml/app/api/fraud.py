"""
Fraud Detection API Routes
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

from ..fraud import fraud_detector, feature_extractor

router = APIRouter(prefix="/api/fraud", tags=["Fraud Detection"])


class TransactionInput(BaseModel):
    """Input for fraud scoring"""
    id: Optional[str] = None
    amount: float = Field(..., description="Transaction amount")
    merchant: str = Field(..., description="Merchant name")
    category: str = Field(default="Unknown", description="Transaction category")
    timestamp: Optional[str] = Field(default=None, description="ISO timestamp")
    type: str = Field(default="DEBIT", description="CREDIT, DEBIT, or SUBSCRIPTION")
    
    class Config:
        json_schema_extra = {
            "example": {
                "amount": 5000.00,
                "merchant": "Unknown ATM",
                "category": "Cash",
                "timestamp": "2024-01-15T03:30:00Z",
                "type": "DEBIT"
            }
        }


class UserHistoryInput(BaseModel):
    """User's transaction history for context"""
    transactions: List[TransactionInput] = Field(default=[])


class FraudScoreResponse(BaseModel):
    """Fraud detection response"""
    fraud_score: float = Field(..., ge=0, le=1, description="Fraud probability 0-1")
    is_fraud: bool = Field(..., description="Whether flagged as fraud")
    risk_level: str = Field(..., description="LOW, MEDIUM, HIGH, CRITICAL")
    reasons: List[str] = Field(..., description="Human-readable fraud reasons")
    feature_importance: Dict[str, float] = Field(..., description="Feature contributions")
    
    class Config:
        json_schema_extra = {
            "example": {
                "fraud_score": 0.87,
                "is_fraud": True,
                "risk_level": "HIGH",
                "reasons": [
                    "Transaction amount is 3.2x above your average",
                    "Unusual transaction time (3:00)",
                    "First transaction with this merchant"
                ],
                "feature_importance": {
                    "amount_zscore": 0.35,
                    "is_night": 0.15,
                    "is_new_merchant": 0.12
                }
            }
        }


class BatchScoreRequest(BaseModel):
    """Batch scoring request"""
    transactions: List[TransactionInput]
    user_history: Optional[List[TransactionInput]] = []


class BatchScoreResponse(BaseModel):
    """Batch scoring response"""
    results: List[FraudScoreResponse]
    summary: Dict[str, Any]


class FraudAlert(BaseModel):
    """A fraud alert for display"""
    transaction_id: str
    amount: float
    merchant: str
    category: str
    timestamp: str
    fraud_score: float
    risk_level: str
    reasons: List[str]
    status: str = "pending"  # pending, reviewed, dismissed


@router.post("/score", response_model=FraudScoreResponse)
async def score_transaction(
    transaction: TransactionInput,
    user_history: Optional[UserHistoryInput] = None
):
    """
    Score a single transaction for fraud risk
    
    Returns fraud probability, risk level, and explainable reasons
    """
    try:
        # Prepare transaction dict
        txn_dict = {
            "id": transaction.id or "txn_" + str(hash(transaction.merchant + str(transaction.amount))),
            "amount": transaction.amount,
            "merchant": transaction.merchant,
            "category": transaction.category,
            "timestamp": transaction.timestamp or datetime.now().isoformat(),
            "type": transaction.type
        }
        
        # Prepare history
        history = []
        if user_history:
            history = [
                {
                    "amount": t.amount,
                    "merchant": t.merchant,
                    "category": t.category,
                    "timestamp": t.timestamp or datetime.now().isoformat(),
                    "type": t.type
                }
                for t in user_history.transactions
            ]
        
        # Get prediction
        prediction = fraud_detector.predict(txn_dict, history)
        
        return FraudScoreResponse(
            fraud_score=round(prediction.fraud_score, 4),
            is_fraud=prediction.is_fraud,
            risk_level=prediction.risk_level,
            reasons=prediction.reasons,
            feature_importance={
                k: round(v, 4) 
                for k, v in sorted(
                    prediction.feature_importance.items(),
                    key=lambda x: -abs(x[1])
                )[:10]  # Top 10 features
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fraud scoring failed: {str(e)}")


@router.post("/batch", response_model=BatchScoreResponse)
async def batch_score_transactions(request: BatchScoreRequest):
    """
    Score multiple transactions for fraud risk
    
    Returns individual scores plus summary statistics
    """
    try:
        results = []
        fraud_count = 0
        total_risk = 0.0
        
        history = [
            {
                "amount": t.amount,
                "merchant": t.merchant,
                "category": t.category,
                "timestamp": t.timestamp or datetime.now().isoformat(),
                "type": t.type
            }
            for t in request.user_history
        ]
        
        for txn in request.transactions:
            txn_dict = {
                "id": txn.id or f"txn_{hash(txn.merchant + str(txn.amount))}",
                "amount": txn.amount,
                "merchant": txn.merchant,
                "category": txn.category,
                "timestamp": txn.timestamp or datetime.now().isoformat(),
                "type": txn.type
            }
            
            prediction = fraud_detector.predict(txn_dict, history)
            
            results.append(FraudScoreResponse(
                fraud_score=round(prediction.fraud_score, 4),
                is_fraud=prediction.is_fraud,
                risk_level=prediction.risk_level,
                reasons=prediction.reasons,
                feature_importance={
                    k: round(v, 4) for k, v in 
                    sorted(prediction.feature_importance.items(), key=lambda x: -abs(x[1]))[:5]
                }
            ))
            
            if prediction.is_fraud:
                fraud_count += 1
            total_risk += prediction.fraud_score
        
        return BatchScoreResponse(
            results=results,
            summary={
                "total_transactions": len(results),
                "fraud_detected": fraud_count,
                "fraud_rate": round(fraud_count / max(len(results), 1), 4),
                "average_risk_score": round(total_risk / max(len(results), 1), 4)
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch scoring failed: {str(e)}")


@router.get("/features")
async def get_feature_list():
    """
    Get list of features used for fraud detection
    """
    return {
        "features": feature_extractor.get_feature_names(),
        "total": len(feature_extractor.get_feature_names()),
        "categories": {
            "amount": ["amount", "amount_log", "amount_zscore", "amount_percentile", "is_round_amount", "is_very_round"],
            "velocity": ["txn_count_1h", "txn_count_6h", "txn_count_24h", "txn_count_7d", "velocity_ratio"],
            "time": ["hour_of_day", "is_weekend", "is_night", "day_of_week", "hour_risk"],
            "merchant": ["is_new_merchant", "merchant_risk", "category_risk"],
            "sequence": ["time_since_last", "amount_change_ratio"],
            "combined": ["combined_risk"]
        }
    }
