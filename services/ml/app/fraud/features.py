"""
Fraud Detection Feature Engineering
Extracts fraud-related features from transaction data
"""

import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass

@dataclass
class FraudFeatures:
    """Features extracted for fraud detection"""
    # Amount features
    amount: float
    amount_zscore: float
    amount_percentile: float
    is_round_amount: bool
    
    # Velocity features
    txn_count_1h: int
    txn_count_24h: int
    txn_count_7d: int
    velocity_ratio: float  # 1h count / avg hourly
    
    # Time features
    hour_of_day: int
    is_weekend: bool
    is_night: bool  # 11pm - 5am
    day_of_week: int
    
    # Merchant features
    is_new_merchant: bool
    merchant_risk_score: float
    category_risk_score: float
    
    # Sequence features
    time_since_last_txn: float  # in hours
    amount_change_ratio: float
    is_location_change: bool
    
    # User profile features
    days_since_account: int
    avg_daily_spend: float
    max_single_txn: float
    spending_deviation: float


class FeatureExtractor:
    """Extract fraud detection features from transactions"""
    
    # High-risk merchant categories
    HIGH_RISK_CATEGORIES = {
        'gambling': 0.9,
        'crypto': 0.8,
        'wire_transfer': 0.7,
        'atm_withdrawal': 0.6,
        'cash_advance': 0.7,
        'money_order': 0.6,
        'unknown': 0.5
    }
    
    # Base risk by category
    CATEGORY_RISK = {
        'Shopping': 0.15,
        'Food & Dining': 0.1,
        'Entertainment': 0.2,
        'Travel': 0.3,
        'Transportation': 0.15,
        'Utilities': 0.05,
        'Healthcare': 0.1,
        'Education': 0.05,
        'Groceries': 0.05,
        'Electronics': 0.35,
        'Jewelry': 0.5,
        'Cash': 0.6
    }
    
    def __init__(self):
        self.user_profiles: Dict[str, Dict[str, Any]] = {}
        self.merchant_history: Dict[str, Dict[str, Any]] = {}
    
    def extract_features(
        self, 
        transaction: Dict[str, Any],
        user_history: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, float]:
        """
        Extract features from a single transaction
        
        Args:
            transaction: The transaction to analyze
            user_history: Previous transactions for this user
            
        Returns:
            Dictionary of feature name -> value
        """
        user_history = user_history or []
        
        features = {}
        
        # === Amount Features ===
        amount = abs(transaction.get('amount', 0))
        features['amount'] = amount
        features['amount_log'] = np.log1p(amount)
        
        # Z-score compared to user's history
        if user_history:
            amounts = [abs(t.get('amount', 0)) for t in user_history]
            mean_amt = np.mean(amounts) if amounts else amount
            std_amt = np.std(amounts) if len(amounts) > 1 else 1
            features['amount_zscore'] = (amount - mean_amt) / max(std_amt, 1)
            features['amount_percentile'] = np.percentile(amounts + [amount], 
                                                           (amounts + [amount]).index(amount) / len(amounts + [amount]) * 100) if amounts else 50
        else:
            features['amount_zscore'] = 0
            features['amount_percentile'] = 50
        
        # Round amount detection (fraud often uses round numbers)
        features['is_round_amount'] = 1.0 if amount % 100 == 0 and amount > 0 else 0.0
        features['is_very_round'] = 1.0 if amount % 1000 == 0 and amount > 0 else 0.0
        
        # === Velocity Features ===
        now = datetime.fromisoformat(transaction.get('timestamp', datetime.now().isoformat()).replace('Z', '+00:00'))
        
        # Count transactions in time windows
        features['txn_count_1h'] = self._count_in_window(user_history, now, hours=1)
        features['txn_count_6h'] = self._count_in_window(user_history, now, hours=6)
        features['txn_count_24h'] = self._count_in_window(user_history, now, hours=24)
        features['txn_count_7d'] = self._count_in_window(user_history, now, hours=168)
        
        # Velocity ratio
        avg_hourly = len(user_history) / max((168 if user_history else 1), 1) * 168  # Normalize to 7 days
        features['velocity_ratio'] = features['txn_count_1h'] / max(avg_hourly / 168, 0.1)
        
        # === Time Features ===
        features['hour_of_day'] = now.hour
        features['is_weekend'] = 1.0 if now.weekday() >= 5 else 0.0
        features['is_night'] = 1.0 if now.hour >= 23 or now.hour <= 5 else 0.0
        features['day_of_week'] = now.weekday()
        
        # Hour risk (higher risk at unusual hours)
        hour_risk = {0: 0.8, 1: 0.9, 2: 0.95, 3: 0.95, 4: 0.9, 5: 0.7, 
                     6: 0.3, 7: 0.2, 8: 0.1, 9: 0.1, 10: 0.1, 11: 0.1,
                     12: 0.15, 13: 0.1, 14: 0.1, 15: 0.1, 16: 0.15, 17: 0.2,
                     18: 0.25, 19: 0.3, 20: 0.35, 21: 0.4, 22: 0.5, 23: 0.7}
        features['hour_risk'] = hour_risk.get(now.hour, 0.5)
        
        # === Merchant Features ===
        merchant = transaction.get('merchant', 'Unknown')
        category = transaction.get('category', 'Unknown')
        
        # Check if new merchant for user
        user_merchants = set(t.get('merchant', '') for t in user_history)
        features['is_new_merchant'] = 1.0 if merchant not in user_merchants else 0.0
        
        # Merchant risk based on keywords
        merchant_lower = merchant.lower()
        features['merchant_risk'] = 0.1
        for keyword, risk in self.HIGH_RISK_CATEGORIES.items():
            if keyword in merchant_lower:
                features['merchant_risk'] = max(features['merchant_risk'], risk)
        
        # Category risk
        features['category_risk'] = self.CATEGORY_RISK.get(category, 0.3)
        
        # === Sequence Features ===
        if user_history:
            # Sort by timestamp
            sorted_history = sorted(user_history, 
                                   key=lambda x: x.get('timestamp', ''), 
                                   reverse=True)
            
            if sorted_history:
                last_txn = sorted_history[0]
                last_time = datetime.fromisoformat(
                    last_txn.get('timestamp', now.isoformat()).replace('Z', '+00:00')
                )
                time_diff = (now - last_time).total_seconds() / 3600  # hours
                features['time_since_last'] = min(time_diff, 168)  # Cap at 7 days
                
                last_amount = abs(last_txn.get('amount', amount))
                features['amount_change_ratio'] = amount / max(last_amount, 1)
            else:
                features['time_since_last'] = 168
                features['amount_change_ratio'] = 1.0
        else:
            features['time_since_last'] = 168
            features['amount_change_ratio'] = 1.0
        
        # === Aggregated Risk Score ===
        # Combine multiple risk factors
        risk_components = [
            features['amount_zscore'] * 0.2 if features['amount_zscore'] > 2 else 0,
            features['is_night'] * 0.15,
            features['is_new_merchant'] * 0.1,
            features['merchant_risk'] * 0.2,
            features['category_risk'] * 0.15,
            min(features['velocity_ratio'], 5) / 5 * 0.2
        ]
        features['combined_risk'] = sum(risk_components)
        
        return features
    
    def _count_in_window(
        self, 
        history: List[Dict[str, Any]], 
        now: datetime, 
        hours: int
    ) -> int:
        """Count transactions within a time window"""
        cutoff = now - timedelta(hours=hours)
        count = 0
        for txn in history:
            try:
                txn_time = datetime.fromisoformat(
                    txn.get('timestamp', '').replace('Z', '+00:00')
                )
                if txn_time >= cutoff:
                    count += 1
            except:
                pass
        return count
    
    def get_feature_names(self) -> List[str]:
        """Get list of all feature names"""
        return [
            'amount', 'amount_log', 'amount_zscore', 'amount_percentile',
            'is_round_amount', 'is_very_round',
            'txn_count_1h', 'txn_count_6h', 'txn_count_24h', 'txn_count_7d',
            'velocity_ratio',
            'hour_of_day', 'is_weekend', 'is_night', 'day_of_week', 'hour_risk',
            'is_new_merchant', 'merchant_risk', 'category_risk',
            'time_since_last', 'amount_change_ratio',
            'combined_risk'
        ]


# Singleton instance
feature_extractor = FeatureExtractor()
