# Void - Fraud Detection Model Documentation

## Dataset: Kaggle Credit Card Fraud Detection

**Source**: [Credit Card Fraud Detection](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)

### Dataset Overview

| Metric                 | Value                   |
| ---------------------- | ----------------------- |
| **Total Transactions** | 284,807                 |
| **Fraud Cases**        | 492 (0.17%)             |
| **Legitimate Cases**   | 284,315 (99.83%)        |
| **Time Span**          | 2 days (September 2013) |
| **Source**             | European cardholders    |

This dataset is highly **imbalanced** - frauds account for only 0.17% of all transactions. This is realistic for production fraud detection systems.

---

## Column Descriptions

### Original Features

| Column   | Type    | Description                                        |
| -------- | ------- | -------------------------------------------------- |
| `Time`   | Float   | Seconds elapsed since first transaction in dataset |
| `Amount` | Float   | Transaction amount in Euros                        |
| `Class`  | Integer | Target variable: 0 = Legitimate, 1 = Fraud         |

### PCA-Transformed Features (V1-V28)

Due to **confidentiality**, the original features are not provided. Instead, 28 principal components (V1-V28) are given, obtained via PCA transformation.

| Column       | Description                   |
| ------------ | ----------------------------- |
| `V1` - `V28` | Principal components from PCA |

> **Note**: V1-V28 capture transaction patterns without revealing sensitive banking data like merchant names, locations, or card details.

### Feature Importance (from our trained model)

| Rank | Feature    | Importance | Interpretation                                                        |
| ---- | ---------- | ---------- | --------------------------------------------------------------------- |
| 1    | **V14**    | 53.07%     | Strongest fraud signal - likely captures unusual transaction patterns |
| 2    | **V4**     | 5.83%      | Secondary pattern indicator                                           |
| 3    | **V12**    | 4.04%      | Tertiary pattern                                                      |
| 4    | **V8**     | 2.82%      | -                                                                     |
| 5    | **V27**    | 2.22%      | -                                                                     |
| 6    | **V20**    | 2.21%      | -                                                                     |
| 7    | **Amount** | 2.19%      | Transaction size matters                                              |
| 8    | **V28**    | 2.04%      | -                                                                     |
| 9    | **V13**    | 1.98%      | -                                                                     |
| 10   | **V26**    | 1.69%      | -                                                                     |

---

## Model Architecture

### Algorithm: XGBoost (Extreme Gradient Boosting)

```
┌─────────────────────────────────────────────────────────┐
│                    XGBoost Classifier                   │
├─────────────────────────────────────────────────────────┤
│  Type: Gradient Boosted Decision Trees (GBDT)           │
│  Trees: 100 estimators                                  │
│  Max Depth: 6 levels                                    │
│  Learning Rate: 0.1                                     │
│  Objective: Binary logistic (fraud/not fraud)          │
└─────────────────────────────────────────────────────────┘
```

### Why XGBoost?

1. **Handles Imbalanced Data**: `scale_pos_weight` parameter adjusts for rare fraud cases
2. **Feature Importance**: Built-in importance scores
3. **Speed**: Parallelized training
4. **Regularization**: Prevents overfitting
5. **SHAP Compatible**: Explainable predictions

---

## Training Pipeline

### 1. Data Loading

```python
df = pd.read_csv('creditcard.csv')
# 284,807 transactions
# 492 fraud cases (0.17%)
```

### 2. Feature Preprocessing

```python
# Features: V1-V28 (already PCA-scaled) + Amount + Time
X = df[['V1', 'V2', ..., 'V28', 'Amount', 'Time']]
y = df['Class']  # 0 or 1

# Scale Amount and Time (V1-V28 already scaled)
scaler = StandardScaler()
X[:, -2:] = scaler.fit_transform(X[:, -2:])
```

### 3. Train/Test Split

```python
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,      # 20% for testing
    stratify=y,         # Maintain fraud ratio in both sets
    random_state=42     # Reproducibility
)
```

### 4. Class Imbalance Handling

```python
# Calculate weight ratio
fraud_ratio = sum(y_train) / len(y_train)  # ~0.0017
scale_pos_weight = (1 - fraud_ratio) / fraud_ratio  # ~578

# XGBoost weights positive (fraud) class 578x more
model = XGBClassifier(scale_pos_weight=scale_pos_weight)
```

### 5. Model Training

```python
model = XGBClassifier(
    n_estimators=100,        # 100 trees in ensemble
    max_depth=6,             # Tree depth limit
    learning_rate=0.1,       # Step size
    scale_pos_weight=578,    # Class imbalance weight
    eval_metric='aucpr'      # Optimize for PR-AUC
)

model.fit(
    X_train, y_train,
    eval_set=[(X_test, y_test)],  # Monitor validation
    verbose=True
)
```

---

## Model Performance

### Metrics Achieved

| Metric        | Value  | Meaning                         |
| ------------- | ------ | ------------------------------- |
| **ROC-AUC**   | 97.58% | Excellent discrimination        |
| **PR-AUC**    | 86.75% | Strong precision-recall balance |
| **Precision** | 76%    | 76% of fraud flags are correct  |
| **Recall**    | 84%    | Catches 84% of actual frauds    |

### Confusion Matrix

```
                    Predicted
                 Legit    Fraud
Actual  Legit    56,838     26    ← Only 26 false alarms
        Fraud       16     82    ← Caught 82 of 98 frauds
```

### Why These Metrics Matter

- **Low False Positives (26)**: Customers aren't wrongly blocked
- **High True Positives (82/98)**: Most fraud is caught
- **Acceptable False Negatives (16)**: 16 frauds slipped through

---

## Explainability: SHAP Values

### What is SHAP?

**SH**apley **A**dditive ex**P**lanations - a game theory approach to explain individual predictions.

```
        Base Value (average prediction)
              │
              ▼
    ┌─────────────────────────┐
    │   0.5 (50% fraud chance)│
    └─────────────────────────┘
              │
    ┌─────────┴─────────┐
    │   Feature Effects  │
    ├───────────────────┤
    │ V14 = -2.3  → -0.35│  (lowers fraud score)
    │ Amount = $500 → +0.15│  (raises fraud score)
    │ V4 = 1.2   → +0.08 │
    └───────────────────┘
              │
              ▼
    ┌─────────────────────────┐
    │  Final: 0.38 (38% fraud)│
    └─────────────────────────┘
```

### SHAP in Our Model

```python
import shap

# Create explainer
explainer = shap.TreeExplainer(model)

# Get SHAP values for a prediction
shap_values = explainer.shap_values(transaction_features)

# Convert to human-readable reasons
reasons = []
for feature, value in sorted(shap_values, key=abs, reverse=True):
    if value > 0:
        reasons.append(f"{feature} increased fraud risk")
    else:
        reasons.append(f"{feature} decreased fraud risk")
```

### Example Output

```json
{
  "fraud_score": 0.87,
  "is_fraud": true,
  "reasons": [
    "Unusual V14 pattern (+0.42)",
    "High transaction amount (+0.18)",
    "Abnormal time of day (+0.11)"
  ],
  "feature_importance": {
    "V14": 0.42,
    "Amount": 0.18,
    "Time": 0.11,
    "V4": -0.05
  }
}
```

---

## Inference Pipeline

### Real-Time Fraud Scoring

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Transaction │────▶│   Feature   │────▶│   XGBoost   │
│   Input     │     │  Extraction │     │   Predict   │
└─────────────┘     └─────────────┘     └─────────────┘
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐     ┌─────────────┐
                    │   Scaling   │     │    SHAP     │
                    │   (Amount)  │     │  Explain    │
                    └─────────────┘     └─────────────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │   Response  │
                                        │ score + why │
                                        └─────────────┘
```

### API Endpoint

```http
POST /api/fraud/score
Content-Type: application/json

{
  "amount": 500.00,
  "merchant": "Unknown Store",
  "category": "Shopping",
  "type": "DEBIT"
}
```

### Response

```json
{
  "fraud_score": 0.12,
  "is_fraud": false,
  "risk_level": "LOW",
  "reasons": ["Normal transaction amount", "Regular business hours"]
}
```

---

## Model Files

| File                   | Location                 | Size | Purpose                        |
| ---------------------- | ------------------------ | ---- | ------------------------------ |
| `trained_model.joblib` | `services/ml/app/fraud/` | ~2MB | XGBoost model weights          |
| `scaler.joblib`        | `services/ml/app/fraud/` | ~1KB | StandardScaler for Amount/Time |

### Loading the Model

```python
import joblib

model = joblib.load('trained_model.joblib')
scaler = joblib.load('scaler.joblib')

# Scale input
scaled_features = scaler.transform(features)

# Predict
fraud_probability = model.predict_proba(scaled_features)[0, 1]
```

---

## Limitations

1. **PCA Features**: We can't interpret V1-V28 directly
2. **European Data**: Trained on EU transactions, may differ for other regions
3. **2013 Data**: Fraud patterns may have evolved
4. **No Sequence**: Doesn't consider transaction history

## Future Improvements

1. **LSTM/Transformer**: Sequence-aware models
2. **Real-time Retraining**: Adapt to new fraud patterns
3. **Federated Learning**: Train across banks without sharing data
4. **Graph Neural Networks**: Detect fraud rings
