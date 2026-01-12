"""
Fraud Detection Model
XGBoost-based fraud classifier with training and inference
"""

import numpy as np
import joblib
from pathlib import Path
from typing import Dict, List, Any, Tuple, Optional
from dataclasses import dataclass
import json

# Try to import ML libraries, provide fallback
try:
    from xgboost import XGBClassifier
    XGBOOST_AVAILABLE = True
except ImportError:
    XGBOOST_AVAILABLE = False
    print("Warning: XGBoost not installed. Using rule-based fallback.")

try:
    import shap
    SHAP_AVAILABLE = True
except ImportError:
    SHAP_AVAILABLE = False
    print("Warning: SHAP not installed. Explanations will be rule-based.")

from .features import feature_extractor


@dataclass
class FraudPrediction:
    """Result of fraud detection"""
    fraud_score: float
    is_fraud: bool
    risk_level: str  # LOW, MEDIUM, HIGH, CRITICAL
    reasons: List[str]
    feature_importance: Dict[str, float]


class FraudDetector:
    """XGBoost-based fraud detection with SHAP explanations"""
    
    MODEL_PATH = Path(__file__).parent / "trained_model.joblib"
    
    def __init__(self):
        self.model: Optional[XGBClassifier] = None
        self.explainer = None
        self.feature_names = feature_extractor.get_feature_names()
        self.threshold = 0.5
        
        # Try to load existing model
        self._load_model()
    
    def _load_model(self):
        """Load trained model if exists"""
        if self.MODEL_PATH.exists() and XGBOOST_AVAILABLE:
            try:
                self.model = joblib.load(self.MODEL_PATH)
                if SHAP_AVAILABLE:
                    self.explainer = shap.TreeExplainer(self.model)
                print(f"Loaded fraud detection model from {self.MODEL_PATH}")
            except Exception as e:
                print(f"Failed to load model: {e}")
                self.model = None
    
    def train(
        self, 
        transactions: List[Dict[str, Any]], 
        labels: List[int]
    ) -> Dict[str, float]:
        """
        Train the fraud detection model
        
        Args:
            transactions: List of transaction dicts
            labels: 1 for fraud, 0 for legitimate
            
        Returns:
            Training metrics
        """
        if not XGBOOST_AVAILABLE:
            return {"error": "XGBoost not installed"}
        
        # Extract features
        X = []
        for txn in transactions:
            features = feature_extractor.extract_features(txn)
            X.append([features.get(name, 0) for name in self.feature_names])
        
        X = np.array(X)
        y = np.array(labels)
        
        # Handle class imbalance
        fraud_ratio = sum(labels) / len(labels)
        scale_pos_weight = (1 - fraud_ratio) / max(fraud_ratio, 0.01)
        
        # Train XGBoost
        self.model = XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            scale_pos_weight=scale_pos_weight,
            random_state=42,
            use_label_encoder=False,
            eval_metric='logloss'
        )
        
        self.model.fit(X, y)
        
        # Setup SHAP explainer
        if SHAP_AVAILABLE:
            self.explainer = shap.TreeExplainer(self.model)
        
        # Save model
        self.MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.model, self.MODEL_PATH)
        
        # Calculate metrics
        predictions = self.model.predict(X)
        proba = self.model.predict_proba(X)[:, 1]
        
        from sklearn.metrics import precision_score, recall_score, f1_score, roc_auc_score
        
        return {
            "precision": float(precision_score(y, predictions)),
            "recall": float(recall_score(y, predictions)),
            "f1": float(f1_score(y, predictions)),
            "auc": float(roc_auc_score(y, proba)),
            "samples": len(y),
            "fraud_count": int(sum(y))
        }
    
    def predict(
        self, 
        transaction: Dict[str, Any],
        user_history: Optional[List[Dict[str, Any]]] = None
    ) -> FraudPrediction:
        """
        Predict fraud probability for a transaction
        
        Args:
            transaction: Transaction to score
            user_history: User's previous transactions
            
        Returns:
            FraudPrediction with score, reasons, and explanations
        """
        # Extract features
        features = feature_extractor.extract_features(transaction, user_history)
        feature_vector = [features.get(name, 0) for name in self.feature_names]
        X = np.array([feature_vector])
        
        # Get prediction
        if self.model is not None and XGBOOST_AVAILABLE:
            fraud_score = float(self.model.predict_proba(X)[0, 1])
            
            # Get SHAP values for explanation
            if self.explainer is not None and SHAP_AVAILABLE:
                shap_values = self.explainer.shap_values(X)
                feature_importance = {
                    name: float(shap_values[0, i]) 
                    for i, name in enumerate(self.feature_names)
                }
            else:
                feature_importance = self._rule_based_importance(features)
        else:
            # Rule-based fallback
            fraud_score = self._rule_based_score(features)
            feature_importance = self._rule_based_importance(features)
        
        # Determine risk level
        if fraud_score >= 0.8:
            risk_level = "CRITICAL"
        elif fraud_score >= 0.6:
            risk_level = "HIGH"
        elif fraud_score >= 0.4:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
        
        # Generate human-readable reasons
        reasons = self._generate_reasons(features, feature_importance)
        
        return FraudPrediction(
            fraud_score=fraud_score,
            is_fraud=fraud_score >= self.threshold,
            risk_level=risk_level,
            reasons=reasons,
            feature_importance=feature_importance
        )
    
    def _rule_based_score(self, features: Dict[str, float]) -> float:
        """Fallback rule-based scoring when model not available"""
        score = 0.0
        
        # Amount anomaly
        if features.get('amount_zscore', 0) > 3:
            score += 0.3
        elif features.get('amount_zscore', 0) > 2:
            score += 0.15
        
        # Night transaction
        if features.get('is_night', 0):
            score += 0.15
        
        # High velocity
        if features.get('txn_count_1h', 0) > 5:
            score += 0.25
        elif features.get('txn_count_1h', 0) > 3:
            score += 0.1
        
        # New merchant
        if features.get('is_new_merchant', 0):
            score += 0.1
        
        # Merchant risk
        score += features.get('merchant_risk', 0) * 0.2
        
        # Category risk
        score += features.get('category_risk', 0) * 0.1
        
        # Round amount
        if features.get('is_very_round', 0):
            score += 0.1
        
        return min(score, 1.0)
    
    def _rule_based_importance(self, features: Dict[str, float]) -> Dict[str, float]:
        """Generate feature importance without SHAP"""
        importance = {}
        
        for name in self.feature_names:
            value = features.get(name, 0)
            
            # Assign importance based on deviation from normal
            if name == 'amount_zscore':
                importance[name] = min(abs(value) * 0.1, 0.5)
            elif name == 'is_night':
                importance[name] = value * 0.15
            elif name == 'is_new_merchant':
                importance[name] = value * 0.1
            elif name == 'merchant_risk':
                importance[name] = value * 0.2
            elif name == 'velocity_ratio':
                importance[name] = min(value * 0.05, 0.3)
            else:
                importance[name] = 0.01
        
        return importance
    
    def _generate_reasons(
        self, 
        features: Dict[str, float], 
        importance: Dict[str, float]
    ) -> List[str]:
        """Generate human-readable fraud reasons"""
        reasons = []
        
        # Sort by importance
        sorted_features = sorted(importance.items(), key=lambda x: -abs(x[1]))
        
        for name, imp in sorted_features[:5]:
            if abs(imp) < 0.05:
                continue
                
            value = features.get(name, 0)
            
            if name == 'amount_zscore' and value > 2:
                reasons.append(f"Transaction amount is {value:.1f}x above your average")
            elif name == 'is_night' and value:
                hour = features.get('hour_of_day', 0)
                reasons.append(f"Unusual transaction time ({hour}:00)")
            elif name == 'is_new_merchant' and value:
                reasons.append("First transaction with this merchant")
            elif name == 'merchant_risk' and value > 0.5:
                reasons.append("Merchant has elevated risk profile")
            elif name == 'txn_count_1h' and value > 3:
                reasons.append(f"High transaction frequency ({int(value)} in last hour)")
            elif name == 'is_round_amount' and value:
                reasons.append("Suspicious round transaction amount")
            elif name == 'category_risk' and value > 0.4:
                reasons.append("High-risk transaction category")
            elif name == 'velocity_ratio' and value > 3:
                reasons.append("Unusual spending velocity detected")
        
        if not reasons:
            reasons.append("Multiple minor risk factors detected")
        
        return reasons[:5]  # Max 5 reasons


# Singleton instance
fraud_detector = FraudDetector()
