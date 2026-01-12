"""
Fraud Detection Model Training Script
Uses Kaggle Credit Card Fraud Dataset
https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud

INSTRUCTIONS:
1. Download creditcard.csv from Kaggle
2. Place it in services/ml/data/creditcard.csv
3. Run: python -m app.fraud.train
"""

import os
import sys
import numpy as np
import pandas as pd
import joblib
from pathlib import Path
from datetime import datetime

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    classification_report, 
    confusion_matrix, 
    roc_auc_score,
    precision_recall_curve,
    average_precision_score
)
from xgboost import XGBClassifier
import shap

# Paths
DATA_DIR = Path(__file__).parent.parent.parent / "data"
MODEL_PATH = Path(__file__).parent / "trained_model.joblib"
SCALER_PATH = Path(__file__).parent / "scaler.joblib"


def load_kaggle_data():
    """Load Kaggle Credit Card Fraud dataset"""
    csv_path = DATA_DIR / "creditcard.csv"
    
    if not csv_path.exists():
        print(f"""
╔══════════════════════════════════════════════════════════════╗
║  KAGGLE DATASET NOT FOUND                                    ║
╠══════════════════════════════════════════════════════════════╣
║  1. Download from:                                           ║
║     https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud  ║
║                                                              ║
║  2. Extract and place creditcard.csv in:                     ║
║     {str(DATA_DIR):<50} ║
╚══════════════════════════════════════════════════════════════╝
        """)
        sys.exit(1)
    
    print(f"📂 Loading data from {csv_path}")
    df = pd.read_csv(csv_path)
    print(f"   Loaded {len(df):,} transactions")
    print(f"   Fraud cases: {df['Class'].sum():,} ({df['Class'].mean()*100:.2f}%)")
    
    return df


def preprocess_data(df: pd.DataFrame):
    """Preprocess the dataset"""
    print("\n🔄 Preprocessing data...")
    
    # Features are already PCA-transformed in Kaggle dataset
    # V1-V28 are anonymized features, 'Amount' and 'Time' are original
    feature_cols = [f'V{i}' for i in range(1, 29)] + ['Amount', 'Time']
    
    X = df[feature_cols].values
    y = df['Class'].values
    
    # Scale Amount and Time (V1-V28 are already scaled)
    scaler = StandardScaler()
    X[:, -2:] = scaler.fit_transform(X[:, -2:])  # Scale last 2 columns
    
    # Save scaler for inference
    joblib.dump(scaler, SCALER_PATH)
    print(f"   Saved scaler to {SCALER_PATH}")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"   Train set: {len(X_train):,} samples ({sum(y_train):,} fraud)")
    print(f"   Test set:  {len(X_test):,} samples ({sum(y_test):,} fraud)")
    
    return X_train, X_test, y_train, y_test, feature_cols


def train_model(X_train, y_train, X_test, y_test):
    """Train XGBoost model with class imbalance handling"""
    print("\n🤖 Training XGBoost model...")
    
    # Calculate class weight for imbalanced data
    fraud_ratio = sum(y_train) / len(y_train)
    scale_pos_weight = (1 - fraud_ratio) / fraud_ratio
    print(f"   Class imbalance ratio: 1:{int(scale_pos_weight)}")
    
    model = XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        scale_pos_weight=scale_pos_weight,
        random_state=42,
        use_label_encoder=False,
        eval_metric='aucpr',  # Area under PR curve - better for imbalanced
        n_jobs=-1
    )
    
    # Train with early stopping
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=True
    )
    
    return model


def evaluate_model(model, X_test, y_test, feature_names):
    """Evaluate model performance"""
    print("\n📊 Model Evaluation")
    print("=" * 50)
    
    # Predictions
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    
    # Metrics
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Legitimate', 'Fraud']))
    
    print("\nConfusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    print(f"  TN: {cm[0,0]:,}  FP: {cm[0,1]:,}")
    print(f"  FN: {cm[1,0]:,}  TP: {cm[1,1]:,}")
    
    roc_auc = roc_auc_score(y_test, y_prob)
    pr_auc = average_precision_score(y_test, y_prob)
    
    print(f"\nROC-AUC Score: {roc_auc:.4f}")
    print(f"PR-AUC Score:  {pr_auc:.4f}")
    
    # Feature Importance
    print("\n🔍 Top 10 Important Features:")
    importance = model.feature_importances_
    indices = np.argsort(importance)[::-1][:10]
    for i, idx in enumerate(indices):
        print(f"   {i+1}. {feature_names[idx]}: {importance[idx]:.4f}")
    
    return {
        'roc_auc': roc_auc,
        'pr_auc': pr_auc,
        'precision': cm[1,1] / (cm[1,1] + cm[0,1]),  # TP / (TP + FP)
        'recall': cm[1,1] / (cm[1,1] + cm[1,0]),     # TP / (TP + FN)
    }


def create_shap_explainer(model, X_train):
    """Create SHAP explainer for interpretability"""
    print("\n🧠 Creating SHAP explainer...")
    explainer = shap.TreeExplainer(model)
    
    # Compute SHAP values for a sample
    sample_size = min(1000, len(X_train))
    shap_values = explainer.shap_values(X_train[:sample_size])
    
    print(f"   SHAP explainer ready (computed on {sample_size} samples)")
    
    return explainer


def main():
    print("""
╔══════════════════════════════════════════════════════════════╗
║         VISNOVA FRAUD DETECTION MODEL TRAINING               ║
║                     XGBoost + SHAP                           ║
╚══════════════════════════════════════════════════════════════╝
    """)
    
    # Create data directory
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    
    # Load data
    df = load_kaggle_data()
    
    # Preprocess
    X_train, X_test, y_train, y_test, feature_names = preprocess_data(df)
    
    # Train
    model = train_model(X_train, y_train, X_test, y_test)
    
    # Evaluate
    metrics = evaluate_model(model, X_test, y_test, feature_names)
    
    # Save model
    print(f"\n💾 Saving model to {MODEL_PATH}")
    joblib.dump(model, MODEL_PATH)
    
    # SHAP explainer
    explainer = create_shap_explainer(model, X_train)
    
    print("""
╔══════════════════════════════════════════════════════════════╗
║                    TRAINING COMPLETE ✓                       ║
╠══════════════════════════════════════════════════════════════╣
║  Model saved to: services/ml/app/fraud/trained_model.joblib  ║
║  Scaler saved to: services/ml/app/fraud/scaler.joblib        ║
╚══════════════════════════════════════════════════════════════╝
    """)
    
    return model, metrics


if __name__ == "__main__":
    main()
