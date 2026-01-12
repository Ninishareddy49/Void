"""Behavioral Credit Scoring API"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import random

router = APIRouter()

class UserFinancialProfile(BaseModel):
    user_id: str
    monthly_income: float
    monthly_expenses: float
    total_transactions: int = 100
    fraud_incidents: int = 0
    account_age_months: int = 24
    subscription_count: int = 5
    subscription_total: float = 100

class CreditScoreResult(BaseModel):
    user_id: str
    score: int  # 300-850
    risk_tier: str  # EXCELLENT, GOOD, FAIR, POOR, VERY_POOR
    explanation: str
    factors: List[dict]
    recommendations: List[str]

@router.post("/calculate", response_model=CreditScoreResult)
async def calculate_credit_score(profile: UserFinancialProfile):
    """Calculate behavioral credit score based on financial profile"""
    
    factors = []
    base_score = 550  # Start at middle
    
    # Factor 1: Income Stability (up to +100)
    income_ratio = profile.monthly_income / max(profile.monthly_expenses, 1)
    if income_ratio >= 2:
        income_bonus = 100
        factors.append({
            "name": "Income Stability",
            "status": "Excellent",
            "impact": "+100",
            "description": "Strong income-to-expense ratio indicates financial stability"
        })
    elif income_ratio >= 1.5:
        income_bonus = 70
        factors.append({
            "name": "Income Stability",
            "status": "Good",
            "impact": "+70",
            "description": "Healthy income-to-expense ratio"
        })
    elif income_ratio >= 1:
        income_bonus = 30
        factors.append({
            "name": "Income Stability",
            "status": "Fair",
            "impact": "+30",
            "description": "Income covers expenses but limited savings potential"
        })
    else:
        income_bonus = -50
        factors.append({
            "name": "Income Stability",
            "status": "Poor",
            "impact": "-50",
            "description": "Expenses exceed income - financial stress indicator"
        })
    
    # Factor 2: Expense Control (up to +50)
    expense_ratio = profile.monthly_expenses / max(profile.monthly_income, 1)
    if expense_ratio <= 0.5:
        expense_bonus = 50
        factors.append({
            "name": "Expense Management",
            "status": "Excellent",
            "impact": "+50",
            "description": "Low expense ratio shows excellent financial discipline"
        })
    elif expense_ratio <= 0.7:
        expense_bonus = 30
        factors.append({
            "name": "Expense Management",
            "status": "Good",
            "impact": "+30",
            "description": "Reasonable expense management"
        })
    else:
        expense_bonus = 0
        factors.append({
            "name": "Expense Management",
            "status": "Needs Improvement",
            "impact": "+0",
            "description": "High expense ratio may limit financial flexibility"
        })
    
    # Factor 3: Account Age (up to +50)
    if profile.account_age_months >= 60:
        age_bonus = 50
    elif profile.account_age_months >= 24:
        age_bonus = 30
    elif profile.account_age_months >= 12:
        age_bonus = 15
    else:
        age_bonus = 0
    
    factors.append({
        "name": "Account History",
        "status": f"{profile.account_age_months} months",
        "impact": f"+{age_bonus}",
        "description": f"Account age of {profile.account_age_months} months"
    })
    
    # Factor 4: Fraud History (up to -100)
    if profile.fraud_incidents == 0:
        fraud_penalty = 50  # Bonus for clean record
        factors.append({
            "name": "Security Record",
            "status": "Clean",
            "impact": "+50",
            "description": "No fraud incidents on record"
        })
    else:
        fraud_penalty = -min(profile.fraud_incidents * 50, 100)
        factors.append({
            "name": "Security Record",
            "status": "Issues Found",
            "impact": str(fraud_penalty),
            "description": f"{profile.fraud_incidents} fraud incident(s) detected"
        })
    
    # Factor 5: Subscription Load (up to +30 or -30)
    sub_ratio = profile.subscription_total / max(profile.monthly_income, 1)
    if sub_ratio <= 0.05:
        sub_bonus = 30
        sub_status = "Low"
    elif sub_ratio <= 0.1:
        sub_bonus = 15
        sub_status = "Moderate"
    elif sub_ratio <= 0.2:
        sub_bonus = 0
        sub_status = "High"
    else:
        sub_bonus = -30
        sub_status = "Excessive"
    
    factors.append({
        "name": "Subscription Load",
        "status": sub_status,
        "impact": f"+{sub_bonus}" if sub_bonus >= 0 else str(sub_bonus),
        "description": f"${profile.subscription_total:.2f}/month in recurring charges ({profile.subscription_count} subscriptions)"
    })
    
    # Calculate final score
    final_score = base_score + income_bonus + expense_bonus + age_bonus + fraud_penalty + sub_bonus
    final_score = max(300, min(850, final_score))  # Clamp to valid range
    
    # Determine risk tier
    if final_score >= 750:
        risk_tier = "EXCELLENT"
    elif final_score >= 700:
        risk_tier = "GOOD"
    elif final_score >= 650:
        risk_tier = "FAIR"
    elif final_score >= 550:
        risk_tier = "POOR"
    else:
        risk_tier = "VERY_POOR"
    
    # Generate recommendations
    recommendations = []
    if expense_ratio > 0.7:
        recommendations.append("Reduce monthly expenses to improve financial flexibility")
    if profile.subscription_total > profile.monthly_income * 0.1:
        recommendations.append("Review and optimize recurring subscriptions")
    if profile.account_age_months < 24:
        recommendations.append("Continue building account history for better score")
    if profile.fraud_incidents > 0:
        recommendations.append("Enable additional security measures to prevent fraud")
    if not recommendations:
        recommendations.append("Maintain current financial habits to preserve excellent score")
    
    explanation = f"Your behavioral credit score of {final_score} places you in the {risk_tier} tier. "
    explanation += f"This score is based on {len(factors)} key financial factors."
    
    return CreditScoreResult(
        user_id=profile.user_id,
        score=int(final_score),
        risk_tier=risk_tier,
        explanation=explanation,
        factors=factors,
        recommendations=recommendations
    )

@router.get("/tiers")
async def get_credit_tiers():
    """Get credit score tier information"""
    return {
        "tiers": [
            {"name": "EXCELLENT", "range": "750-850", "description": "Exceptional creditworthiness"},
            {"name": "GOOD", "range": "700-749", "description": "Above average creditworthiness"},
            {"name": "FAIR", "range": "650-699", "description": "Average creditworthiness"},
            {"name": "POOR", "range": "550-649", "description": "Below average creditworthiness"},
            {"name": "VERY_POOR", "range": "300-549", "description": "Significant credit challenges"}
        ]
    }
