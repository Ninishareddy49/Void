"""
Fraud Detection Model Training Script
Uses Synthetic Indian Transaction Data
Optimized with Parallel Processing
"""

import sys
import numpy as np
import pandas as pd
import joblib
from pathlib import Path
from tqdm import tqdm
from xgboost import XGBClassifier
import shap
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score, average_precision_score, confusion_matrix
from joblib import Parallel, delayed

# Add parent directory to path to allow imports
sys.path.append(str(Path(__file__).parent.parent.parent))

from app.fraud.features import feature_extractor
from app.fraud.data_generator import IndianDataGenerator

# Paths
MODEL_PATH = Path(__file__).parent / "trained_model.joblib"

def process_customer_group(item):
    """Process a single customer's transactions to extract features"""
    customer_id, group = item
    history = []
    X_local = []
    y_local = []
    feature_names = feature_extractor.get_feature_names()
    
    for _, row in group.iterrows():
        txn = row.to_dict()
        txn['timestamp'] = txn['timestamp'].isoformat()
        
        # Extract features based on history up to this point
        features = feature_extractor.extract_features(txn, history)
        
        # Convert feature dict to vector in correct order
        vec = [features.get(name, 0) for name in feature_names]
        
        X_local.append(vec)
        y_local.append(row['is_fraud'])
        
        # Update history
        history.append(txn)
        
    return X_local, y_local

def generate_training_data(n_samples=500000):
    """Generate synthetic data and extract features using parallel processing"""
    print("🏭 Generating synthetic Indian banking data...")
    gen = IndianDataGenerator(n_customers=5000) # Increased customers for larger dataset
    df = gen.generate_transactions(n_samples, fraud_ratio=0.03)
    
    # Sort by timestamp to simulate history correctly
    df = df.sort_values('timestamp')
    
    print("⛏️  Extracting features (Parallel Processing)...")
    
    # Group by customer
    grouped = list(df.groupby('customer_id'))
    
    # Parallel execution
    # n_jobs=-1 uses all available cores
    results = Parallel(n_jobs=-1)(
        delayed(process_customer_group)(item) 
        for item in tqdm(grouped, desc="Processing customers")
    )
    
    # Combine results
    X = []
    y = []
    for x_res, y_res in results:
        X.extend(x_res)
        y.extend(y_res)
            
    return np.array(X), np.array(y), feature_extractor.get_feature_names()

def train_model(X, y, feature_names):
    """Train XGBoost model"""
    print("\n🤖 Training XGBoost model...")
    
    # Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Class weights for imbalance
    fraud_ratio = sum(y_train) / len(y_train)
    scale_pos_weight = (1 - fraud_ratio) / max(fraud_ratio, 0.01)
    
    model = XGBClassifier(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.05,
        scale_pos_weight=scale_pos_weight,
        random_state=42,
        use_label_encoder=False,
        eval_metric='aucpr',
        n_jobs=-1
    )
    
    model.fit(X_train, y_train, eval_set=[(X_test, y_test)], verbose=False)
    
    # Evaluate
    print("\n📊 Evaluation Results:")
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    
    print(classification_report(y_test, y_pred, target_names=['Legit', 'Fraud']))
    print(f"ROC-AUC: {roc_auc_score(y_test, y_prob):.4f}")
    print(f"PR-AUC:  {average_precision_score(y_test, y_prob):.4f}")
    
    # Feature Importance
    print("\n🔍 Top Features:")
    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1][:10]
    for i in indices:
        print(f"   {feature_names[i]}: {importances[i]:.4f}")
        
    return model, X_train

def main():
    print("""
    ╔════════════════════════════════════════════════════╗
    ║   VISNOVA SYNTHETIC FRAUD MODEL TRAINER (INR)      ║
    ║             (Parallel Optimized)                   ║
    ╚════════════════════════════════════════════════════╝
    """)
    
    # Use 500k samples as requested
    X, y, feature_names = generate_training_data(500000)
    
    model, X_train = train_model(X, y, feature_names)
    
    print(f"\n💾 Saving model to {MODEL_PATH}")
    joblib.dump(model, MODEL_PATH)
    
    print("🧠 Creating SHAP explainer...")
    try:
        # Pass a subset to SHAP to avoid memory issues with 500k rows
        background_sample = X_train[np.random.choice(X_train.shape[0], 1000, replace=False)]
        explainer = shap.TreeExplainer(model, background_sample)
    except Exception as e:
        print(f"Skipping SHAP init: {e}")

    print("\n✅ Training Complete! The model now understands Indian transaction patterns.")

if __name__ == "__main__":
    main()
