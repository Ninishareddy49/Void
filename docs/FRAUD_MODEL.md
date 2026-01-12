# Void - Fraud Detection Model Documentation

## Overview

The Void Fraud Detection System now uses a **custom-trained XGBoost model** trained on **synthetic data** tailored for the Indian financial market. This replaces the generic Kaggle dataset to ensure full compatibility with the application's real-time input features.

---

## Dataset: Synthetic Indian Banking Data

**Source**: Generated via `services/ml/app/fraud/data_generator.py`

### Characteristics

- **Volume**: **500,000 Transactions** (High-scale Training)
- **Context**: INR (₹) currency, Indian Merchants (Swiggy, Zomato, Jio, etc.)
- **Fraud Ratio**: ~3% (Realistic mix of legitimate vs fraud)

### Transaction Types

| Category          | Examples                  | Amount Range (₹) |
| ----------------- | ------------------------- | ---------------- |
| **Food & Dining** | Swiggy, Zomato, Starbucks | ₹50 - ₹2,500     |
| **Groceries**     | Blinkit, Zepto, DMart     | ₹100 - ₹5,000    |
| **Travel**        | Uber, Ola, IRCTC, Indigo  | ₹50 - ₹15,000    |
| **Shopping**      | Amazon, Flipkart, Myntra  | ₹500 - ₹50,000   |
| **Utilities**     | Jio, BESCOM, Airtel       | ₹200 - ₹5,000    |
| **UPI**           | GPay, PhonePe, Paytm      | ₹10 - ₹10,000    |

### Fraud Scenarios Simulated

1.  **Late Night HVC**: High-value electronics purchase (₹40k+) at 3 AM.
2.  **UPI Burst**: Rapid succession of ₹9,000 payments (just under limits).
3.  **Sudden International**: Large purchase from "Unknown International" sources.
4.  **Jewelry Max-out**: Maxing credit limit at Tanishq/Malabar Gold.

---

## Model Architecture

### Algorithm: XGBoost Classifier

```
┌─────────────────────────────────────────────────────────┐
│                    XGBoost Classifier                   │
├─────────────────────────────────────────────────────────┤
│  Type: Gradient Boosted Decision Trees (GBDT)           │
│  Trees: 200 estimators                                  │
│  Max Depth: 6 levels                                    │
│  Learning Rate: 0.05                                    │
│  Optimization: PR-AUC (Precision-Recall)               │
└─────────────────────────────────────────────────────────┘
```

### Measured Performance (Test Set)

| Metric        | Value      | Meaning                                               |
| ------------- | ---------- | ----------------------------------------------------- |
| **ROC-AUC**   | **99.66%** | Exceptional separation ability                        |
| **PR-AUC**    | **95.92%** | High reliability detecting fraud                      |
| **Precision** | **64%**    | 64% of flagged transactions are actual fraud (Strict) |
| **Recall**    | **95%**    | Catches 95% of all attempted fraud                    |

---

## Feature Engineering

Unlike the opaque "V1-V28" features of Kaggle, our model uses **explainable features**:

| Feature             | Importance | Description                                        |
| ------------------- | ---------- | -------------------------------------------------- |
| **is_round_amount** | High       | Fraudsters often use round numbers (e.g., ₹50,000) |
| **amount**          | High       | Transaction value                                  |
| **category_risk**   | Med        | Risk score of category (e.g., Jewelry > Groceries) |
| **hour_of_day**     | Med        | 3 AM is riskier than 2 PM                          |
| **merchant_risk**   | Med        | Known risky merchants (Gambling, Crypto)           |
| **time_since_last** | Low        | Velocity check (rapid transactions)                |

---

## How It Works in Production

1.  **Input**: User makes a transaction (e.g., ₹45,000 at Croma).
2.  **Feature Extraction**: System calculates Z-Score, Hour Risk, Velocity.
3.  **Prediction**: XGBoost model predicts probability (e.g., 0.85).
4.  **SHAP Explanation**:
    - "+0.40: High amount for Electronics"
    - "+0.20: High velocity (3rd txn in 1 hour)"
5.  **Result**: Transaction Flagged (High Risk).
