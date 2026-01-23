# 🌌 Visnova 2.0

> **The Next-Generation AI-Powered Financial Operating System**

Visnova 2.0 is a futuristic, high-performance financial dashboard merging personal finance management with enterprise-grade security and AI insights. Built with a unified "Glassmorphic Dark" aesthetic, real-time ML-powered fraud detection, and comprehensive financial analytics.

![Tech Stack](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![Node](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js) ![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql) ![XGBoost](https://img.shields.io/badge/XGBoost-ML-orange)

---

## 🚀 Key Features

### 1. 🛡️ Enterprise Fraud Operations Platform (EFOP)

A Bloomberg Terminal-inspired interface for investigating and neutralizing financial threats in real-time.

- **Investigation Blade**: Deep-dive panel for selected fraud alerts with:
  - **Entity Network Graph**: Radial visualization of User ↔ Device ↔ IP ↔ Card relationships with risk highlighting
  - **Velocity Matrix**: Hourly/Daily/Weekly transaction velocity with sparkline trends
  - **Geo Intelligence**: Location-based threat analysis
- **Alert Queue**: High-density alert grid with risk scores, timestamps, and one-click investigation
- **Defense Engine**: Hybrid ML + Rule-based fraud detection:
  - XGBoost classifier trained on 500K synthetic Indian transactions
  - **95% Recall** on fraud detection with ROC-AUC of 0.997
  - SHAP-based explainability for feature importance
- **Smart Rules**: Velocity Breaker, New Merchant Guard, High Value Shield

### 2. 📊 Intelligent Dashboard

Premium command center with real-time financial insights.

- **Net Worth Ring**: Animated dual-ring visualization of income vs expenses
- **Balance & Expenses Chart**: 90-day trend with running balance calculation
- **Credit Score Gauge**: Animated arc with risk tier classification (300-850)
- **Category Donut**: Top spending categories with interactive hover
- **Stats Grid**: Avg daily spend, savings rate, fraud alerts, transaction counts
- **Time Range Filters**: 7D / 30D / 1Y views

### 3. 🧾 Smart Subscriptions Manager

Complete control over recurring expenses with automated projections.

- **CRUD Operations**: Add, Edit, Pause, or Delete subscriptions instantly
- **Smart Analytics**: Auto-calculates Monthly vs Yearly burn based on billing frequency
- **Category Visualization**: Interactive Pie Chart (Entertainment, Cloud, Fitness, etc.)
- **Bill Alert System**: Visual indicators for upcoming and overdue payments

### 4. 💳 AI Credit Intelligence

ML-powered credit scoring with explainable insights.

- **XGBoost Scoring**: Predicts creditworthiness from spending patterns, payment history, debt ratios
- **Credit DNA**: Breakdown of factors (Payment History, Credit Utilization, Account Age, Credit Mix)
- **Feature Importance**: SHAP values for transparent scoring explanations

### 5. 📈 Wealth & Portfolio

- **Real-Time Asset Tracking**: Stocks, ETFs, Bonds, Crypto holdings
- **Cash Flow Analytics**: Area charts visualizing income vs expenses over time
- **Net Worth Aggregator**: Centralized view of all user assets

### 6. 🔔 Intelligent Alerts

- **Multi-Type Alerts**: Fraud Detection, Credit Changes, Subscription Renewals, Investment Alerts
- **Severity Levels**: LOW, MEDIUM, HIGH, CRITICAL with visual indicators
- **Email Notifications**: SMTP integration for real-time fraud alerts (with console fallback)

---

## 🛠️ Technology Stack

### Frontend (`/apps/web`)

| Technology        | Purpose                            |
| ----------------- | ---------------------------------- |
| **React 19**      | UI Framework with Vite bundler     |
| **TypeScript**    | Type-safe development              |
| **Framer Motion** | Fluid animations and transitions   |
| **Recharts**      | Charts and data visualization      |
| **Zustand**       | Lightweight state management       |
| **Lucide React**  | Modern icon system                 |
| **Vanilla CSS**   | Custom Glassmorphism design system |

### Backend API (`/apps/api`)

| Technology            | Purpose                        |
| --------------------- | ------------------------------ |
| **Node.js + Express** | REST API server                |
| **TypeScript**        | Type-safe backend              |
| **Prisma ORM**        | Database access and migrations |
| **PostgreSQL**        | Primary database               |
| **Nodemailer**        | Email notifications            |
| **JWT**               | Authentication tokens          |

### AI/ML Service (`/services/ml`)

| Technology         | Purpose                     |
| ------------------ | --------------------------- |
| **FastAPI**        | High-performance Python API |
| **XGBoost**        | Fraud detection classifier  |
| **SHAP**           | Model explainability        |
| **Pandas + NumPy** | Data processing             |
| **Joblib**         | Model persistence           |

---

## ⚡ Quick Start

### Prerequisites

- Node.js v18+
- Python 3.9+
- PostgreSQL 15+ running locally
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/your-repo/visnova-2.0.git
cd visnova-2.0

# Install frontend dependencies
cd apps/web && npm install

# Install backend dependencies
cd ../api && npm install

# Install ML service dependencies
cd ../../services/ml
pip install -r requirements.txt
```

### 2. Database Setup

```bash
cd apps/api

# Configure database URL in .env
# DATABASE_URL="postgresql://user:password@localhost:5432/visnova"

npx prisma db push
npx prisma generate

# Seed sample data
node seed_arjun_visnova.js
```

### 3. Environment Variables

Create `.env` files:

**`apps/api/.env`**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/visnova"
JWT_SECRET="your-secret-key"
ML_SERVICE_URL="http://127.0.0.1:8000"

# Optional: Email notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=your-app-password
```

**`apps/web/.env`**

```env
VITE_API_URL=http://localhost:3001
VITE_ML_URL=http://localhost:8000
```

### 4. Start Services (3 terminals)

```bash
# Terminal 1: Frontend (Port 5173)
cd apps/web
npm run dev

# Terminal 2: Backend API (Port 3001)
cd apps/api
npm run dev

# Terminal 3: ML Service (Port 8000)
cd services/ml
python -m uvicorn app.main:app --reload --port 8000
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **API**: http://localhost:3001
- **ML Docs**: http://localhost:8000/docs
- **Prisma Studio**: `npx prisma studio` (Port 5555)

---

## 📂 Project Structure

```
visnova-2.0/
├── apps/
│   ├── web/                    # React Frontend
│   │   ├── src/
│   │   │   ├── pages/          # Dashboard, Fraud, Credit, etc.
│   │   │   ├── components/     # Reusable UI components
│   │   │   ├── context/        # Auth, Theme providers
│   │   │   └── services/       # API client
│   │   └── package.json
│   │
│   └── api/                    # Express Backend
│       ├── src/
│       │   ├── routes/         # API endpoints
│       │   └── services/       # Business logic
│       ├── prisma/             # Database schema
│       └── package.json
│
├── services/
│   └── ml/                     # Python ML Service
│       ├── app/
│       │   ├── api/            # FastAPI routes
│       │   └── fraud/          # XGBoost model
│       └── requirements.txt
│
└── README.md
```

---

## 🧠 ML Model Details

### Fraud Detection (XGBoost)

**Training Data**: 500,000 synthetic Indian banking transactions

**Performance Metrics**:
| Metric | Value |
|--------|-------|
| ROC-AUC | 0.9972 |
| PR-AUC | 0.9660 |
| Fraud Recall | 95% |
| Fraud Precision | 65% |

**Top Features**:

1. `is_round_amount` (79.3%) - Round amounts are fraud indicators
2. `hour_risk` (7.7%) - Night transactions are riskier
3. `amount` (7.0%) - Transaction amount
4. `category_risk` (2.7%) - High-risk categories
5. `merchant_risk` (0.6%) - Suspicious merchant keywords

### Retrain the Model

```bash
cd services/ml
python -m app.fraud.train
```

---

## 🔐 Default Credentials

| User        | Email             | Password    |
| ----------- | ----------------- | ----------- |
| Arjun Mehta | arjun@visnova.com | password123 |
| Admin       | admin@visnova.com | admin123    |

---

## 📝 API Endpoints

### Transactions

- `GET /api/transactions` - List transactions
- `POST /api/transactions` - Create transaction (with fraud detection)
- `GET /api/transactions/stats` - Transaction statistics

### Fraud

- `POST /api/fraud/check` - Check transaction for fraud
- `GET /api/fraud/rules/:userId` - Get user's fraud rules
- `POST /api/fraud/seed` - Generate test fraud data

### ML Service

- `POST /api/fraud/score` - Get fraud probability
- `POST /api/fraud/batch` - Batch fraud scoring
- `GET /api/fraud/features` - List detection features

---

## 🎨 Design System

- **Theme**: Dark mode with blue accent (#0096FF)
- **Aesthetic**: Glassmorphism with subtle blur effects
- **Typography**: System fonts with tabular numerics
- **Animations**: Framer Motion with spring physics
- **Charts**: Gradient fills with hover interactions

---

## 📄 License

MIT License - Built with ❤️ by the Visnova Team

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
