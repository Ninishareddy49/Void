# Void - Database Schema Documentation

## Overview

The Void FinTech Intelligence Platform uses **PostgreSQL** as its primary database, managed through **Prisma ORM**. The schema is designed to support real-time fraud detection, behavioral credit scoring, and comprehensive financial analytics.

---

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Transaction : has
    User ||--o{ CreditScore : has
    User ||--o{ Subscription : has
    User ||--o{ Portfolio : owns
    User ||--o{ Alert : receives
    User ||--o{ AuditLog : generates
    Portfolio ||--o{ Holding : contains
```

---

## Tables

### 1. `users` - User Management

| Column      | Type     | Description                 |
| ----------- | -------- | --------------------------- |
| `id`        | UUID     | Primary key, auto-generated |
| `email`     | String   | Unique email address        |
| `name`      | String   | Display name                |
| `role`      | Enum     | USER or ADMIN               |
| `avatarUrl` | String?  | Profile picture URL         |
| `createdAt` | DateTime | Account creation timestamp  |
| `updatedAt` | DateTime | Last modification timestamp |

**Purpose**: Central user identity for the platform. All financial data is linked to a user.

**When Used**:

- User registration/authentication
- Profile management
- Access control (USER vs ADMIN roles)

---

### 2. `transactions` - Financial Transactions

| Column        | Type          | Description                                       |
| ------------- | ------------- | ------------------------------------------------- |
| `id`          | UUID          | Primary key                                       |
| `userId`      | UUID          | Foreign key → users                               |
| `amount`      | Decimal(12,2) | Transaction amount                                |
| `type`        | Enum          | CREDIT, DEBIT, TRANSFER, SUBSCRIPTION, INVESTMENT |
| `category`    | String        | Spending category (Food, Shopping, etc.)          |
| `merchant`    | String?       | Merchant/vendor name                              |
| `description` | String?       | Transaction notes                                 |
| `timestamp`   | DateTime      | When transaction occurred                         |
| `isFraud`     | Boolean       | ML fraud flag                                     |
| `fraudScore`  | Float?        | Probability score (0-1)                           |
| `fraudReason` | String?       | Explanation from SHAP                             |
| `isGenerated` | Boolean       | True if ML-generated for demo                     |
| `metadata`    | JSON?         | Additional features (day_of_week, etc.)           |

**Purpose**: Core financial data store. Every transaction flows through fraud detection before storage.

**When Used**:

- Dashboard statistics calculation
- Cash flow charts
- Fraud detection pipeline
- Category spending analysis

**Indexes**:

- `userId` - Fast user transaction lookups
- `timestamp` - Time-range queries
- `category` - Category filtering

---

### 3. `credit_scores` - Behavioral Credit Scoring

| Column              | Type     | Description                            |
| ------------------- | -------- | -------------------------------------- |
| `id`                | UUID     | Primary key                            |
| `userId`            | UUID     | Foreign key → users                    |
| `score`             | SmallInt | Credit score (300-850)                 |
| `riskTier`          | Enum     | EXCELLENT, GOOD, FAIR, POOR, VERY_POOR |
| `paymentHistory`    | Float    | Payment reliability (0-100%)           |
| `creditUtilization` | Float    | Credit usage ratio (0-100%)            |
| `accountAge`        | Float    | Account age in years                   |
| `creditMix`         | Float    | Diversity score (0-100%)               |
| `recentInquiries`   | SmallInt | Hard inquiries count                   |
| `explanation`       | String   | Human-readable explanation             |
| `factors`           | JSON     | SHAP feature importance array          |
| `calculatedAt`      | DateTime | Score calculation timestamp            |

**Purpose**: Store ML-generated credit scores with explainability. Each score includes the factors that influenced it.

**When Used**:

- Credit score gauge on dashboard
- Loan/credit eligibility checks
- Risk assessment for new features
- Historical credit tracking

---

### 4. `subscriptions` - Recurring Payment Detection

| Column            | Type          | Description                                  |
| ----------------- | ------------- | -------------------------------------------- |
| `id`              | UUID          | Primary key                                  |
| `userId`          | UUID          | Foreign key → users                          |
| `name`            | String        | Subscription name (Netflix, Spotify)         |
| `amount`          | Decimal(10,2) | Recurring amount                             |
| `frequency`       | Enum          | WEEKLY, BIWEEKLY, MONTHLY, QUARTERLY, YEARLY |
| `category`        | String        | Service category                             |
| `nextBillingDate` | DateTime      | Predicted next charge                        |
| `isActive`        | Boolean       | Currently active                             |
| `detectedAt`      | DateTime      | When ML detected this pattern                |

**Purpose**: ML-detected recurring payments from transaction patterns.

**When Used**:

- Subscription management dashboard
- Spending prediction
- Budget planning
- Cancellation reminders

---

### 5. `portfolios` & `holdings` - Investment Tracking

#### portfolios

| Column        | Type          | Description                        |
| ------------- | ------------- | ---------------------------------- |
| `id`          | UUID          | Primary key                        |
| `userId`      | UUID          | Foreign key → users                |
| `name`        | String        | Portfolio name                     |
| `totalValue`  | Decimal(15,2) | Current total value                |
| `riskProfile` | Enum          | CONSERVATIVE, MODERATE, AGGRESSIVE |

#### holdings

| Column         | Type          | Description                           |
| -------------- | ------------- | ------------------------------------- |
| `id`           | UUID          | Primary key                           |
| `portfolioId`  | UUID          | Foreign key → portfolios              |
| `symbol`       | String        | Ticker symbol (AAPL, BTC)             |
| `name`         | String        | Asset name                            |
| `quantity`     | Decimal(15,6) | Amount owned                          |
| `avgCost`      | Decimal(15,2) | Average purchase price                |
| `currentPrice` | Decimal(15,2) | Current market price                  |
| `assetType`    | Enum          | STOCK, ETF, BOND, CRYPTO, MUTUAL_FUND |

**Purpose**: Track investment portfolios for wealth management features.

**When Used**:

- Portfolio performance charts
- Asset allocation visualization
- Profit/loss calculations
- Risk analysis

---

### 6. `alerts` - Fraud & System Notifications

| Column      | Type     | Description                                                                   |
| ----------- | -------- | ----------------------------------------------------------------------------- |
| `id`        | UUID     | Primary key                                                                   |
| `userId`    | UUID     | Foreign key → users                                                           |
| `type`      | Enum     | FRAUD_DETECTED, CREDIT_CHANGE, SUBSCRIPTION_RENEWAL, INVESTMENT_ALERT, SYSTEM |
| `title`     | String   | Alert headline                                                                |
| `message`   | String   | Detailed message                                                              |
| `severity`  | Enum     | LOW, MEDIUM, HIGH, CRITICAL                                                   |
| `isRead`    | Boolean  | User acknowledged                                                             |
| `createdAt` | DateTime | Alert timestamp                                                               |

**Purpose**: Real-time notification system for security and financial events.

**When Used**:

- Fraud alerts page
- Notification bell icon
- Email/push notifications (future)
- Compliance logging

---

### 7. `audit_logs` - Blockchain-Style Audit Trail

| Column         | Type     | Description                                                     |
| -------------- | -------- | --------------------------------------------------------------- |
| `id`           | UUID     | Primary key                                                     |
| `userId`       | UUID?    | Who performed action                                            |
| `action`       | Enum     | CREATE, UPDATE, DELETE, FRAUD_FLAG, CREDIT_UPDATE, VERIFICATION |
| `entityType`   | String   | Table name affected                                             |
| `entityId`     | String   | Record ID affected                                              |
| `dataHash`     | String   | SHA-256 hash of data                                            |
| `previousHash` | String?  | Previous record's hash                                          |
| `merkleRoot`   | String?  | Merkle tree root                                                |
| `blockNumber`  | Int?     | Logical block number                                            |
| `metadata`     | JSON?    | Additional context                                              |
| `timestamp`    | DateTime | Action timestamp                                                |

**Purpose**: Immutable audit trail using hash chains for regulatory compliance.

**When Used**:

- Compliance reporting
- Fraud investigation
- Data integrity verification
- Admin activity monitoring

---

## Design Decisions

### Why UUID Primary Keys?

- Distributed generation (no central counter)
- No sequential ID exposure (security)
- Merge-friendly for multi-region

### Why Decimal for Money?

- `Decimal(12,2)` prevents floating-point errors
- Exact representation of currency values
- Supports up to $9,999,999,999.99

### Why JSON for Metadata?

- Flexible schema for ML features
- Future-proof for new data points
- Easy to add without migrations

### Why Cascade Delete?

- When user deleted, all their data goes
- GDPR compliance: right to erasure
- Data consistency guaranteed
