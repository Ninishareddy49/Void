"""
Enhanced Transaction Generator with Indian Market Standards
Currency: INR (₹), Merchants: Indian, Amounts: Realistic for India
FIXED: Balanced income vs expenses to prevent massive debt
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timedelta
from enum import Enum
import random
import uuid

router = APIRouter()

# ============================================
# INDIAN MARKET CONFIGURATION
# ============================================

class SpendingProfile(str, Enum):
    FRUGAL = "frugal"
    MODERATE = "moderate"
    LAVISH = "lavish"
    IRREGULAR = "irregular"

class IncomeLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    VERY_HIGH = "very_high"

# Indian Category configuration - REALISTIC DAILY TRANSACTION AMOUNTS
# These are per-transaction amounts, not totals
CATEGORIES = {
    "Food & Dining": {
        "min": 50, "max": 800,  # ₹50 to ₹800 per transaction
        "merchants": ["Swiggy", "Zomato", "Starbucks India", "McDonald's", "Domino's", 
                     "KFC", "Pizza Hut", "Haldiram's", "Cafe Coffee Day", "Chaayos",
                     "Burger King", "Subway", "Local Restaurant", "Street Food"],
        "weight": 0.30,
        "weekend_boost": 1.2,
        "evening_boost": 1.1
    },
    "Groceries": {
        "min": 200, "max": 2500,  # ₹200 to ₹2500 per trip
        "merchants": ["BigBasket", "Blinkit", "Zepto", "JioMart", "DMart", 
                     "Reliance Fresh", "More Supermarket", "Local Kirana Store"],
        "weight": 0.15,
        "weekend_boost": 1.3,
        "evening_boost": 1.0
    },
    "Shopping": {
        "min": 300, "max": 5000,  # ₹300 to ₹5000 per purchase (lowered from 50k)
        "merchants": ["Amazon India", "Flipkart", "Myntra", "Ajio", "Nykaa", 
                     "Croma", "Lifestyle", "Pantaloons", "Decathlon", "Local Shop"],
        "weight": 0.12,
        "weekend_boost": 1.4,
        "evening_boost": 1.0
    },
    "Transportation": {
        "min": 30, "max": 500,  # ₹30 to ₹500 per ride/fuel
        "merchants": ["Uber India", "Ola", "Rapido", "Indian Oil", "HP Petrol", 
                     "Bharat Petroleum", "Delhi Metro", "Mumbai Local", "Yulu"],
        "weight": 0.15,
        "weekend_boost": 0.8,
        "evening_boost": 1.2
    },
    "Entertainment": {
        "min": 99, "max": 1000,  # ₹99 to ₹1000
        "merchants": ["Netflix India", "Amazon Prime", "Disney+ Hotstar", "PVR Cinemas",
                     "INOX", "BookMyShow", "Spotify India", "YouTube Premium"],
        "weight": 0.08,
        "weekend_boost": 1.5,
        "evening_boost": 1.3
    },
    "Utilities": {
        "min": 200, "max": 3000,  # ₹200 to ₹3000 per bill
        "merchants": ["BESCOM", "BSES", "Tata Power", "Jio Fiber", "Airtel", 
                     "BSNL", "ACT Fibernet", "Mahanagar Gas"],
        "weight": 0.08,
        "weekend_boost": 1.0,
        "evening_boost": 1.0
    },
    "Healthcare": {
        "min": 100, "max": 2000,  # ₹100 to ₹2000 (routine visits, not major)
        "merchants": ["Apollo Pharmacy", "MedPlus", "Netmeds", "PharmEasy", "1mg",
                     "Doctor Consultation", "Lab Test"],
        "weight": 0.05,
        "weekend_boost": 0.5,
        "evening_boost": 0.5
    },
    "UPI & Transfers": {
        "min": 50, "max": 2000,  # ₹50 to ₹2000 small transfers
        "merchants": ["Google Pay", "PhonePe", "Paytm", "Amazon Pay", "BHIM"],
        "weight": 0.07,
        "weekend_boost": 1.0,
        "evening_boost": 1.1
    }
}

# Indian Income Ranges (Monthly in ₹)
INCOME_RANGES = {
    IncomeLevel.LOW: (25000, 40000),
    IncomeLevel.MEDIUM: (50000, 80000),
    IncomeLevel.HIGH: (100000, 150000),
    IncomeLevel.VERY_HIGH: (200000, 400000)
}

SPENDING_MULTIPLIERS = {
    SpendingProfile.FRUGAL: 0.35,     # Spend 35% of income
    SpendingProfile.MODERATE: 0.50,    # Spend 50% of income
    SpendingProfile.LAVISH: 0.70,      # Spend 70% of income
    SpendingProfile.IRREGULAR: 0.55
}

# Indian Subscriptions with realistic prices
SUBSCRIPTIONS_INR = [
    ("Netflix India", 199),
    ("Amazon Prime", 179),
    ("Disney+ Hotstar", 299),
    ("Spotify Premium", 119),
    ("YouTube Premium", 129),
    ("JioCinema Premium", 89),
]

# ============================================
# MODELS
# ============================================

class UserProfile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    income_level: IncomeLevel = IncomeLevel.MEDIUM
    spending_profile: SpendingProfile = SpendingProfile.MODERATE
    monthly_income: float = 0
    preferred_categories: List[str] = []
    risk_tolerance: float = 0.5
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class Transaction(BaseModel):
    id: str
    user_id: str
    amount: float
    type: str
    category: str
    merchant: str
    description: Optional[str] = None
    timestamp: str
    day_of_week: int
    hour_of_day: int
    is_fraud: bool
    fraud_score: float
    fraud_reasons: List[str] = []
    is_recurring: bool = False
    is_generated: bool = True

class GeneratorConfig(BaseModel):
    user_id: str
    days: int = 30
    transactions_per_day: int = 5
    fraud_rate: float = 0.03
    include_income: bool = True
    include_subscriptions: bool = True
    volatility: float = 0.2
    spending_profile: SpendingProfile = SpendingProfile.MODERATE
    income_level: IncomeLevel = IncomeLevel.MEDIUM
    stress_scenario: bool = False

class BatchGeneratorConfig(BaseModel):
    user_count: int = 10
    days_per_user: int = 30
    transactions_per_day: int = 5
    fraud_rate: float = 0.03

class GeneratorResponse(BaseModel):
    transactions: List[Transaction]
    stats: dict
    user_profile: Optional[UserProfile] = None

class BatchResponse(BaseModel):
    users: List[UserProfile]
    total_transactions: int
    stats: dict

# ============================================
# GENERATOR LOGIC
# ============================================

class TransactionGenerator:
    def __init__(self, config: GeneratorConfig):
        self.config = config
        self.user_profile = self._create_user_profile()
        self.total_spent = 0  # Track spending to stay within budget
        
    def _create_user_profile(self) -> UserProfile:
        income_range = INCOME_RANGES[self.config.income_level]
        monthly_income = random.uniform(*income_range)
        
        all_categories = list(CATEGORIES.keys())
        if self.config.spending_profile == SpendingProfile.FRUGAL:
            preferred = ["Food & Dining", "Utilities", "Groceries"]
        elif self.config.spending_profile == SpendingProfile.LAVISH:
            preferred = ["Shopping", "Entertainment"]
        else:
            preferred = random.sample(all_categories, 3)
        
        return UserProfile(
            id=self.config.user_id,
            name=f"User_{self.config.user_id[:8]}",
            email=f"user_{self.config.user_id[:8]}@void.io",
            income_level=self.config.income_level,
            spending_profile=self.config.spending_profile,
            monthly_income=round(monthly_income, 2),
            preferred_categories=preferred,
            risk_tolerance=random.uniform(0.3, 0.8)
        )
    
    def generate(self) -> GeneratorResponse:
        transactions = []
        
        # Calculate budget for the period
        spending_mult = SPENDING_MULTIPLIERS[self.config.spending_profile]
        days_ratio = self.config.days / 30
        total_budget = self.user_profile.monthly_income * spending_mult * days_ratio
        daily_budget = total_budget / self.config.days
        
        self.total_spent = 0
        
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=self.config.days)
        
        current_date = start_date
        while current_date <= end_date:
            day_of_week = current_date.weekday()
            
            # Vary transactions per day
            base_tx_count = self.config.transactions_per_day
            if day_of_week >= 5:  # Weekend
                tx_count = int(base_tx_count * random.uniform(1.0, 1.4))
            else:
                tx_count = int(base_tx_count * random.uniform(0.8, 1.2))
            
            # Generate daily transactions (respecting budget)
            daily_spent = 0
            for _ in range(tx_count):
                # Stop if we've spent too much for today
                if daily_spent > daily_budget * 1.5:
                    break
                    
                tx = self._generate_transaction(current_date, daily_budget - daily_spent)
                if tx:
                    transactions.append(tx)
                    daily_spent += abs(tx.amount)
                    self.total_spent += abs(tx.amount)
            
            # Add income (on 1st and 15th - typical Indian salary days)
            if self.config.include_income:
                if current_date.day == 1:
                    income_tx = self._generate_income(current_date, full_month=True)
                    transactions.append(income_tx)
                elif current_date.day == 15:
                    # Some bonus/allowance mid-month
                    if random.random() > 0.7:
                        income_tx = self._generate_income(current_date, full_month=False)
                        transactions.append(income_tx)
            
            # Add subscriptions (beginning of month)
            if self.config.include_subscriptions and current_date.day <= 5:
                sub_tx = self._generate_subscription(current_date)
                if sub_tx:
                    transactions.append(sub_tx)
            
            current_date += timedelta(days=1)
        
        transactions.sort(key=lambda x: x.timestamp, reverse=True)
        stats = self._calculate_stats(transactions)
        
        return GeneratorResponse(
            transactions=transactions,
            stats=stats,
            user_profile=self.user_profile
        )
    
    def _generate_transaction(self, date: datetime, remaining_budget: float) -> Optional[Transaction]:
        """Generate a single expense transaction respecting budget"""
        category = self._weighted_category_selection(date)
        cat_info = CATEGORIES[category]
        
        hour = self._generate_hour(date.weekday())
        timestamp = date.replace(hour=hour, minute=random.randint(0, 59))
        
        # Generate realistic INR amount within budget
        max_amount = min(cat_info["max"], remaining_budget * 0.6)  # Don't use more than 60% of remaining
        if max_amount < cat_info["min"]:
            return None  # Skip if budget too low
            
        base_amount = random.uniform(cat_info["min"], max_amount)
        
        # Round to realistic Indian amounts
        if base_amount > 100:
            base_amount = round(base_amount, -1)  # Round to nearest 10
        
        # Apply small variations
        volatility_factor = 1 + random.uniform(-0.1, 0.1)
        amount = -abs(base_amount * volatility_factor)
        
        # Determine fraud
        is_fraud = random.random() < self.config.fraud_rate
        fraud_reasons = []
        
        if is_fraud:
            amount, fraud_reasons = self._apply_fraud_pattern(amount, category, hour)
        
        fraud_score = self._calculate_fraud_score(is_fraud, amount, hour, fraud_reasons)
        
        return Transaction(
            id=str(uuid.uuid4()),
            user_id=self.config.user_id,
            amount=round(amount, 2),
            type="DEBIT",
            category=category,
            merchant=random.choice(cat_info["merchants"]),
            description=f"{category} purchase",
            timestamp=timestamp.isoformat(),
            day_of_week=date.weekday(),
            hour_of_day=hour,
            is_fraud=is_fraud,
            fraud_score=round(fraud_score, 4),
            fraud_reasons=fraud_reasons
        )
    
    def _generate_income(self, date: datetime, full_month: bool = True) -> Transaction:
        """Generate income transaction"""
        if full_month:
            # Full salary
            amount = self.user_profile.monthly_income
            merchant = "Salary Credit - NEFT"
            description = "Monthly salary credit"
        else:
            # Bonus/allowance (10-30% of salary)
            amount = self.user_profile.monthly_income * random.uniform(0.1, 0.3)
            merchant = "Bonus/Allowance"
            description = "Performance bonus"
        
        timestamp = date.replace(hour=10, minute=0)
        
        return Transaction(
            id=str(uuid.uuid4()),
            user_id=self.config.user_id,
            amount=round(amount, 2),
            type="CREDIT",
            category="Income",
            merchant=merchant,
            description=description,
            timestamp=timestamp.isoformat(),
            day_of_week=date.weekday(),
            hour_of_day=10,
            is_fraud=False,
            fraud_score=0.01,
            is_recurring=True
        )
    
    def _generate_subscription(self, date: datetime) -> Optional[Transaction]:
        if random.random() > 0.4:  # 40% chance
            return None
        
        name, amount = random.choice(SUBSCRIPTIONS_INR)
        timestamp = date.replace(hour=3, minute=0)
        
        return Transaction(
            id=str(uuid.uuid4()),
            user_id=self.config.user_id,
            amount=-amount,
            type="SUBSCRIPTION",
            category="Subscriptions",
            merchant=name,
            description=f"Monthly {name} subscription",
            timestamp=timestamp.isoformat(),
            day_of_week=date.weekday(),
            hour_of_day=3,
            is_fraud=False,
            fraud_score=0.01,
            is_recurring=True
        )
    
    def _weighted_category_selection(self, date: datetime) -> str:
        weights = []
        categories = list(CATEGORIES.keys())
        
        for cat in categories:
            weight = CATEGORIES[cat]["weight"]
            if cat in self.user_profile.preferred_categories:
                weight *= 1.3
            if date.weekday() >= 5:
                weight *= CATEGORIES[cat]["weekend_boost"]
            weights.append(weight)
        
        total = sum(weights)
        weights = [w/total for w in weights]
        return random.choices(categories, weights=weights)[0]
    
    def _generate_hour(self, day_of_week: int) -> int:
        if day_of_week >= 5:
            # Weekend - more spread out
            hour_weights = [0.01] * 7 + [0.04] * 5 + [0.08] * 6 + [0.06] * 6
        else:
            # Weekday - morning, lunch, evening peaks
            hour_weights = (
                [0.01] * 7 +   # 0-6: early
                [0.04] * 2 +   # 7-8: morning
                [0.06] * 3 +   # 9-11: work
                [0.10] * 2 +   # 12-13: lunch
                [0.04] * 4 +   # 14-17: afternoon
                [0.08] * 3 +   # 18-20: evening
                [0.04] * 3     # 21-23: night
            )
        return random.choices(range(24), weights=hour_weights)[0]
    
    def _apply_fraud_pattern(self, amount: float, category: str, hour: int) -> tuple:
        fraud_reasons = []
        pattern = random.choice(["high_amount", "unusual_time", "suspicious"])
        
        if pattern == "high_amount":
            amount *= random.uniform(3, 8)  # 3-8x normal (not too extreme)
            fraud_reasons.append("Unusually high transaction amount")
        elif pattern == "unusual_time":
            fraud_reasons.append(f"Transaction at unusual hour ({hour}:00)")
        else:
            fraud_reasons.append("Suspicious merchant pattern")
        
        if random.random() > 0.6:
            fraud_reasons.append("Deviation from normal spending")
        
        return amount, fraud_reasons
    
    def _calculate_fraud_score(self, is_fraud: bool, amount: float, hour: int, reasons: List[str]) -> float:
        if is_fraud:
            base_score = random.uniform(0.65, 0.90)
        else:
            base_score = random.uniform(0.01, 0.12)
        
        if abs(amount) > 10000:
            base_score += 0.05
        if hour < 6 or hour > 22:
            base_score += 0.03
        
        return min(base_score + len(reasons) * 0.03, 0.95)
    
    def _calculate_stats(self, transactions: List[Transaction]) -> dict:
        if not transactions:
            return {}
        
        expenses = [t for t in transactions if t.type == "DEBIT"]
        income = [t for t in transactions if t.type == "CREDIT"]
        subscriptions = [t for t in transactions if t.type == "SUBSCRIPTION"]
        fraud = [t for t in transactions if t.is_fraud]
        
        total_expenses = abs(sum(t.amount for t in expenses))
        total_income = sum(t.amount for t in income)
        total_subscriptions = abs(sum(t.amount for t in subscriptions))
        
        category_spending = {}
        for t in expenses:
            if t.category not in category_spending:
                category_spending[t.category] = 0
            category_spending[t.category] += abs(t.amount)
        
        net_cashflow = total_income - total_expenses - total_subscriptions
        
        return {
            "total_transactions": len(transactions),
            "total_expenses": round(total_expenses, 2),
            "total_income": round(total_income, 2),
            "net_cashflow": round(net_cashflow, 2),
            "monthly_subscription_burn": round(total_subscriptions, 2),
            "fraud_count": len(fraud),
            "avg_transaction_size": round(total_expenses / len(expenses), 2) if expenses else 0,
            "category_breakdown": {k: round(v, 2) for k, v in sorted(
                category_spending.items(), key=lambda x: x[1], reverse=True
            )[:5]},
            "days_covered": self.config.days,
            "currency": "INR",
            "savings_rate": round((net_cashflow / total_income) * 100, 1) if total_income > 0 else 0
        }

# ============================================
# API ENDPOINTS
# ============================================

@router.post("/generate", response_model=GeneratorResponse)
async def generate_transactions(config: GeneratorConfig):
    """Generate realistic Indian transactions for a user"""
    generator = TransactionGenerator(config)
    return generator.generate()

@router.post("/generate-batch", response_model=BatchResponse)
async def generate_batch(config: BatchGeneratorConfig):
    users = []
    total_transactions = 0
    
    for i in range(config.user_count):
        user_config = GeneratorConfig(
            user_id=str(uuid.uuid4()),
            days=config.days_per_user,
            transactions_per_day=config.transactions_per_day,
            fraud_rate=config.fraud_rate,
            spending_profile=random.choice(list(SpendingProfile)),
            income_level=random.choice(list(IncomeLevel))
        )
        
        generator = TransactionGenerator(user_config)
        result = generator.generate()
        
        users.append(result.user_profile)
        total_transactions += len(result.transactions)
    
    return BatchResponse(
        users=users,
        total_transactions=total_transactions,
        stats={
            "users_generated": len(users),
            "total_transactions": total_transactions,
            "currency": "INR"
        }
    )

@router.get("/categories")
async def get_categories():
    return {
        "categories": list(CATEGORIES.keys()),
        "currency": "INR",
        "details": {
            k: {
                "merchants": v["merchants"],
                "amount_range": {"min": v["min"], "max": v["max"]},
                "weight": v["weight"]
            } for k, v in CATEGORIES.items()
        }
    }

@router.get("/profiles")
async def get_profile_options():
    return {
        "spending_profiles": [p.value for p in SpendingProfile],
        "income_levels": [l.value for l in IncomeLevel],
        "currency": "INR",
        "descriptions": {
            "spending_profiles": {
                "frugal": "Low spending, saves 65% of income",
                "moderate": "Balanced, saves 50% of income",
                "lavish": "High spending, saves 30% of income",
                "irregular": "Unpredictable patterns"
            },
            "income_levels": {
                "low": "₹25,000 - ₹40,000/month",
                "medium": "₹50,000 - ₹80,000/month",
                "high": "₹1,00,000 - ₹1,50,000/month",
                "very_high": "₹2,00,000+/month"
            }
        }
    }
