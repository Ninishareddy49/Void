"""
Enhanced Transaction Generator with User Profiles and Behavioral Patterns
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timedelta
from enum import Enum
import random
import uuid
import math

router = APIRouter()

# ============================================
# CONFIGURATION
# ============================================

class SpendingProfile(str, Enum):
    FRUGAL = "frugal"           # Low spending, high savings
    MODERATE = "moderate"        # Average spending
    LAVISH = "lavish"           # High spending
    IRREGULAR = "irregular"      # Unpredictable patterns

class IncomeLevel(str, Enum):
    LOW = "low"                  # $2,000-4,000/month
    MEDIUM = "medium"            # $4,000-8,000/month
    HIGH = "high"                # $8,000-15,000/month
    VERY_HIGH = "very_high"      # $15,000+/month

# Category configuration with day-of-week patterns
CATEGORIES = {
    "Food & Dining": {
        "min": 5, "max": 150,
        "merchants": ["McDonald's", "Starbucks", "Chipotle", "Pizza Hut", "Subway", 
                     "Uber Eats", "DoorDash", "Grubhub", "Panera Bread", "Wendy's"],
        "weight": 0.25,  # 25% of transactions
        "weekend_boost": 1.3,  # 30% more on weekends
        "evening_boost": 1.2   # 20% more in evening
    },
    "Shopping": {
        "min": 10, "max": 500,
        "merchants": ["Amazon", "Walmart", "Target", "Best Buy", "Nike", "Apple Store", 
                     "IKEA", "Costco", "Home Depot", "Nordstrom"],
        "weight": 0.20,
        "weekend_boost": 1.5,
        "evening_boost": 1.0
    },
    "Transportation": {
        "min": 5, "max": 100,
        "merchants": ["Uber", "Lyft", "Shell", "Chevron", "BP", "Exxon", 
                     "Metro Transit", "Parking Services"],
        "weight": 0.15,
        "weekend_boost": 0.7,  # Less on weekends
        "evening_boost": 1.3
    },
    "Entertainment": {
        "min": 10, "max": 200,
        "merchants": ["Netflix", "Spotify", "Steam", "PlayStation Store", "AMC Theaters", 
                     "Disney+", "HBO Max", "Twitch", "Apple TV+"],
        "weight": 0.10,
        "weekend_boost": 2.0,
        "evening_boost": 1.5
    },
    "Utilities": {
        "min": 50, "max": 300,
        "merchants": ["Electric Company", "Water Services", "Gas Company", 
                     "Internet Provider", "Phone Bill"],
        "weight": 0.08,
        "weekend_boost": 1.0,
        "evening_boost": 1.0
    },
    "Healthcare": {
        "min": 20, "max": 500,
        "merchants": ["CVS Pharmacy", "Walgreens", "Hospital", "Doctor's Office", 
                     "Dental Care", "Vision Center", "Lab Services"],
        "weight": 0.05,
        "weekend_boost": 0.3,
        "evening_boost": 0.5
    },
    "Subscriptions": {
        "min": 5, "max": 50,
        "merchants": ["Netflix", "Spotify", "YouTube Premium", "Adobe", "Microsoft 365", 
                     "ChatGPT Plus", "Gym Membership", "News Subscription"],
        "weight": 0.07,
        "weekend_boost": 1.0,
        "evening_boost": 1.0
    },
    "Travel": {
        "min": 100, "max": 2000,
        "merchants": ["United Airlines", "Delta", "Marriott", "Hilton", "Airbnb", 
                     "Expedia", "Booking.com"],
        "weight": 0.03,
        "weekend_boost": 1.2,
        "evening_boost": 0.8
    },
    "Education": {
        "min": 20, "max": 500,
        "merchants": ["Udemy", "Coursera", "Skillshare", "Books Store", "University"],
        "weight": 0.04,
        "weekend_boost": 0.8,
        "evening_boost": 1.2
    },
    "Personal Care": {
        "min": 15, "max": 150,
        "merchants": ["Salon", "Spa", "Gym", "Supplement Store", "Beauty Shop"],
        "weight": 0.03,
        "weekend_boost": 1.4,
        "evening_boost": 1.1
    }
}

INCOME_RANGES = {
    IncomeLevel.LOW: (2000, 4000),
    IncomeLevel.MEDIUM: (4000, 8000),
    IncomeLevel.HIGH: (8000, 15000),
    IncomeLevel.VERY_HIGH: (15000, 30000)
}

SPENDING_MULTIPLIERS = {
    SpendingProfile.FRUGAL: 0.4,
    SpendingProfile.MODERATE: 0.6,
    SpendingProfile.LAVISH: 0.85,
    SpendingProfile.IRREGULAR: 0.65
}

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
    risk_tolerance: float = 0.5  # 0-1 scale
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
    day_of_week: int  # 0=Monday, 6=Sunday
    hour_of_day: int  # 0-23
    is_fraud: bool
    fraud_score: float
    fraud_reasons: List[str] = []
    is_recurring: bool = False
    is_generated: bool = True

class GeneratorConfig(BaseModel):
    user_id: str
    days: int = 30  # Generate transactions for X days
    transactions_per_day: int = 5
    fraud_rate: float = 0.03
    include_income: bool = True
    include_subscriptions: bool = True
    volatility: float = 0.3
    spending_profile: SpendingProfile = SpendingProfile.MODERATE
    income_level: IncomeLevel = IncomeLevel.MEDIUM
    stress_scenario: bool = False  # Simulate financial stress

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
        
    def _create_user_profile(self) -> UserProfile:
        """Create a user profile based on config"""
        income_range = INCOME_RANGES[self.config.income_level]
        monthly_income = random.uniform(*income_range)
        
        # Select preferred categories based on spending profile
        all_categories = list(CATEGORIES.keys())
        if self.config.spending_profile == SpendingProfile.FRUGAL:
            preferred = ["Food & Dining", "Utilities", "Transportation"]
        elif self.config.spending_profile == SpendingProfile.LAVISH:
            preferred = ["Shopping", "Entertainment", "Travel", "Personal Care"]
        else:
            preferred = random.sample(all_categories, 4)
        
        return UserProfile(
            id=self.config.user_id,
            name=f"User_{self.config.user_id[:8]}",
            email=f"user_{self.config.user_id[:8]}@visnova.io",
            income_level=self.config.income_level,
            spending_profile=self.config.spending_profile,
            monthly_income=round(monthly_income, 2),
            preferred_categories=preferred,
            risk_tolerance=random.uniform(0.3, 0.8)
        )
    
    def generate(self) -> GeneratorResponse:
        """Generate all transactions for the user"""
        transactions = []
        
        # Calculate total spending budget
        spending_mult = SPENDING_MULTIPLIERS[self.config.spending_profile]
        monthly_budget = self.user_profile.monthly_income * spending_mult
        daily_budget = monthly_budget / 30
        
        # Generate for each day
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=self.config.days)
        
        current_date = start_date
        while current_date <= end_date:
            day_of_week = current_date.weekday()
            
            # Vary transactions per day
            base_tx_count = self.config.transactions_per_day
            if day_of_week >= 5:  # Weekend
                tx_count = int(base_tx_count * random.uniform(1.2, 1.8))
            else:
                tx_count = int(base_tx_count * random.uniform(0.7, 1.3))
            
            # Generate daily transactions
            for _ in range(tx_count):
                tx = self._generate_transaction(current_date, daily_budget)
                if tx:
                    transactions.append(tx)
            
            # Add income (on specific days of the month)
            if self.config.include_income:
                if current_date.day in [1, 15]:  # Bi-weekly pay
                    income_tx = self._generate_income(current_date)
                    transactions.append(income_tx)
            
            # Add subscriptions (on their typical billing dates)
            if self.config.include_subscriptions and current_date.day in [1, 5, 10, 15]:
                sub_tx = self._generate_subscription(current_date)
                if sub_tx:
                    transactions.append(sub_tx)
            
            current_date += timedelta(days=1)
        
        # Sort by timestamp
        transactions.sort(key=lambda x: x.timestamp, reverse=True)
        
        # Calculate stats
        stats = self._calculate_stats(transactions)
        
        return GeneratorResponse(
            transactions=transactions,
            stats=stats,
            user_profile=self.user_profile
        )
    
    def _generate_transaction(self, date: datetime, daily_budget: float) -> Optional[Transaction]:
        """Generate a single expense transaction"""
        # Select category based on weights
        category = self._weighted_category_selection(date)
        cat_info = CATEGORIES[category]
        
        # Determine hour based on category patterns
        hour = self._generate_hour(cat_info, date.weekday())
        timestamp = date.replace(hour=hour, minute=random.randint(0, 59))
        
        # Calculate amount with day/time modifiers
        base_amount = random.uniform(cat_info["min"], cat_info["max"])
        
        # Apply weekend/evening boosts
        if date.weekday() >= 5:
            base_amount *= cat_info["weekend_boost"]
        if hour >= 18 or hour <= 6:
            base_amount *= cat_info["evening_boost"]
        
        # Apply volatility
        volatility_factor = 1 + random.uniform(-self.config.volatility, self.config.volatility)
        amount = -abs(base_amount * volatility_factor)
        
        # Stress scenario increases spending
        if self.config.stress_scenario:
            amount *= random.uniform(1.2, 1.6)
        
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
    
    def _generate_income(self, date: datetime) -> Transaction:
        """Generate income transaction"""
        income_types = [
            ("Salary Deposit", self.user_profile.monthly_income / 2),
            ("Direct Deposit", self.user_profile.monthly_income / 2),
        ]
        
        income_type, amount = random.choice(income_types)
        # Add some variance
        amount *= random.uniform(0.95, 1.05)
        
        timestamp = date.replace(hour=9, minute=0)
        
        return Transaction(
            id=str(uuid.uuid4()),
            user_id=self.config.user_id,
            amount=round(amount, 2),
            type="CREDIT",
            category="Income",
            merchant=income_type,
            description="Regular income deposit",
            timestamp=timestamp.isoformat(),
            day_of_week=date.weekday(),
            hour_of_day=9,
            is_fraud=False,
            fraud_score=0.01,
            is_recurring=True
        )
    
    def _generate_subscription(self, date: datetime) -> Optional[Transaction]:
        """Generate subscription transaction"""
        subscriptions = [
            ("Netflix", 15.99),
            ("Spotify", 10.99),
            ("ChatGPT Plus", 20.00),
            ("Gym Membership", 49.99),
            ("Cloud Storage", 9.99),
            ("YouTube Premium", 13.99),
        ]
        
        if random.random() > 0.3:  # 30% chance per eligible day
            return None
        
        name, amount = random.choice(subscriptions)
        timestamp = date.replace(hour=3, minute=0)  # Early morning billing
        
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
        """Select category based on weights and preferences"""
        weights = []
        categories = list(CATEGORIES.keys())
        
        for cat in categories:
            weight = CATEGORIES[cat]["weight"]
            
            # Boost preferred categories
            if cat in self.user_profile.preferred_categories:
                weight *= 1.5
            
            # Weekend adjustments
            if date.weekday() >= 5:
                weight *= CATEGORIES[cat]["weekend_boost"]
            
            weights.append(weight)
        
        # Normalize weights
        total = sum(weights)
        weights = [w/total for w in weights]
        
        return random.choices(categories, weights=weights)[0]
    
    def _generate_hour(self, cat_info: dict, day_of_week: int) -> int:
        """Generate realistic hour for transaction"""
        if day_of_week >= 5:  # Weekend
            # More spread out, later hours
            hour_weights = [0.01] * 6 + [0.03] * 4 + [0.08] * 8 + [0.05] * 6
        else:  # Weekday
            # Morning, lunch, evening peaks
            hour_weights = (
                [0.01] * 6 +   # 0-5: minimal
                [0.03] * 2 +   # 6-7: early morning
                [0.08] * 2 +   # 8-9: morning commute
                [0.03] * 2 +   # 10-11: mid-morning
                [0.10] * 2 +   # 12-13: lunch
                [0.03] * 4 +   # 14-17: afternoon
                [0.10] * 3 +   # 18-20: evening peak
                [0.05] * 3     # 21-23: late evening
            )
        
        return random.choices(range(24), weights=hour_weights)[0]
    
    def _apply_fraud_pattern(self, amount: float, category: str, hour: int) -> tuple:
        """Apply fraud patterns and return modified amount with reasons"""
        fraud_reasons = []
        
        pattern = random.choice(["high_amount", "unusual_time", "rapid_succession", "new_merchant"])
        
        if pattern == "high_amount":
            amount *= random.uniform(5, 15)
            fraud_reasons.append("Unusually high transaction amount")
        elif pattern == "unusual_time":
            fraud_reasons.append(f"Transaction at unusual hour ({hour}:00)")
        elif pattern == "rapid_succession":
            fraud_reasons.append("Multiple transactions in short timeframe")
        elif pattern == "new_merchant":
            fraud_reasons.append("First transaction with this merchant")
        
        # Sometimes add multiple reasons
        if random.random() > 0.5:
            fraud_reasons.append("Deviation from normal spending pattern")
        
        return amount, fraud_reasons
    
    def _calculate_fraud_score(self, is_fraud: bool, amount: float, hour: int, reasons: List[str]) -> float:
        """Calculate fraud score based on various factors"""
        if is_fraud:
            base_score = random.uniform(0.65, 0.95)
        else:
            base_score = random.uniform(0.01, 0.15)
        
        # Adjust based on factors
        if abs(amount) > 1000:
            base_score += 0.1
        if hour < 6 or hour > 22:
            base_score += 0.05
        
        base_score += len(reasons) * 0.05
        
        return min(base_score, 0.99)
    
    def _calculate_stats(self, transactions: List[Transaction]) -> dict:
        """Calculate comprehensive statistics"""
        if not transactions:
            return {}
        
        expenses = [t for t in transactions if t.type == "DEBIT"]
        income = [t for t in transactions if t.type == "CREDIT"]
        subscriptions = [t for t in transactions if t.type == "SUBSCRIPTION"]
        fraud = [t for t in transactions if t.is_fraud]
        
        total_expenses = abs(sum(t.amount for t in expenses))
        total_income = sum(t.amount for t in income)
        total_subscriptions = abs(sum(t.amount for t in subscriptions))
        
        # Category breakdown
        category_spending = {}
        for t in expenses:
            if t.category not in category_spending:
                category_spending[t.category] = 0
            category_spending[t.category] += abs(t.amount)
        
        return {
            "total_transactions": len(transactions),
            "total_expenses": round(total_expenses, 2),
            "total_income": round(total_income, 2),
            "net_cashflow": round(total_income - total_expenses - total_subscriptions, 2),
            "monthly_subscription_burn": round(total_subscriptions, 2),
            "fraud_count": len(fraud),
            "fraud_rate": round(len(fraud) / len(transactions), 4) if transactions else 0,
            "avg_transaction_size": round(total_expenses / len(expenses), 2) if expenses else 0,
            "category_breakdown": {k: round(v, 2) for k, v in sorted(
                category_spending.items(), key=lambda x: x[1], reverse=True
            )[:5]},
            "days_covered": self.config.days,
            "spending_profile": self.config.spending_profile.value,
            "income_level": self.config.income_level.value
        }

# ============================================
# API ENDPOINTS
# ============================================

@router.post("/generate", response_model=GeneratorResponse)
async def generate_transactions(config: GeneratorConfig):
    """Generate realistic transactions for a user over a time period"""
    generator = TransactionGenerator(config)
    return generator.generate()

@router.post("/generate-batch", response_model=BatchResponse)
async def generate_batch(config: BatchGeneratorConfig):
    """Generate transactions for multiple users"""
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
            "avg_transactions_per_user": total_transactions / len(users) if users else 0
        }
    )

@router.post("/generate-user-profile")
async def generate_user_profile(
    spending_profile: SpendingProfile = SpendingProfile.MODERATE,
    income_level: IncomeLevel = IncomeLevel.MEDIUM
):
    """Generate a standalone user profile"""
    config = GeneratorConfig(
        user_id=str(uuid.uuid4()),
        spending_profile=spending_profile,
        income_level=income_level
    )
    generator = TransactionGenerator(config)
    return generator.user_profile

@router.get("/categories")
async def get_categories():
    """Get available transaction categories with details"""
    return {
        "categories": list(CATEGORIES.keys()),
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
    """Get available spending profiles and income levels"""
    return {
        "spending_profiles": [p.value for p in SpendingProfile],
        "income_levels": [l.value for l in IncomeLevel],
        "descriptions": {
            "spending_profiles": {
                "frugal": "Low spending, high savings rate",
                "moderate": "Balanced spending and saving",
                "lavish": "High spending on lifestyle",
                "irregular": "Unpredictable spending patterns"
            },
            "income_levels": {
                "low": "$2,000 - $4,000/month",
                "medium": "$4,000 - $8,000/month",
                "high": "$8,000 - $15,000/month",
                "very_high": "$15,000+/month"
            }
        }
    }
