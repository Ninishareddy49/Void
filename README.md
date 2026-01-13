# 🌌 Visnova 2.0

> **The Next-Generation AI-Powered Financial Operating System**

Visnova 2.0 is a futuristic, high-performance financial dashboard designed to merge personal finance management with enterprise-grade security and AI insights. It features a unified "Glassmorphic" aesthetic, real-time data visualization, and a hybrid AI/Rule-based security engine.

---

## 🚀 Key Features

### 1. 🛡️ Security Command Center (Fraud Monitor)

A military-grade interface for monitoring and neutralizing financial threats in real-time.

- **Global Threat Map**: Live interactive world map visualizing transaction origins and threat levels (Red/Orange/Green) using `react-simple-maps`.
- **Hybrid Defense Engine**: Combines a Python **Random Forest ML Model** with a custom **Rule Engine**.
- **Smart Strategy Panel**:
  - **Velocity Breaker**: Auto-blocks rapid-fire transactions (>5 in 1 hour).
  - **New Merchant Guard**: Flags first-time interactions.
  - **High Value Shield**: scrutinizes heavy transactions.
- **Live Incident Feed**: Real-time log of all network activity with "Review" capabilities.

### 2. 🧾 Smart Subscriptions Manager

Complete control over recurring expenses with automated projections.

- **CRUD Operations**: Add, Edit, Pause, or Delete subscriptions instantly.
- **Smart Analytics**: Auto-calculates **Monthly** vs **Yearly** spend based on billing frequency.
- **Category Visualization**: Interactive Pie Chart using `recharts` to track spending habits (Entertainment, Cloud, Fitness, etc.).
- **Bill Alert System**: Visual indicators for "Due Today" or "Overdue" payments.

### 3. 💳 AI Credit Intelligence

Beyond distinct credit scores—a holistic view of financial health.

- **ML Scoring**: Python-based service predicts creditworthiness based on spending patterns, reliable payments, and debt-to-income ratio.
- **Credit DNA**: Breakdown of factors affecting the score (Payment History, Credit Mix, Age).
- **Simulations**: "What-If" scenarios to see how actions impact the score.

### 4. 📈 Wealth & Portfolio

- **Real-Time Asset Tracking**: Monitoring Stocks, Crypto, and Cash.
- **Cash Flow Analytics**: Beautiful area charts visualizing income vs. expenses over time.
- **Net Worth Aggregator**: Centralized view of all user assets.

---

## 🛠️ Technology Stack

### Frontend (`/apps/web`)

- **Framework**: React 19 (Vite)
- **Styling**: TailwindCSS v4 + Vanilla CSS Variables for theming.
- **UI Library**: Custom Glassmorphism System, `lucide-react` icons.
- **Animation**: `framer-motion` for fluid transitions.
- **Visualization**: `recharts`, `react-simple-maps`, `d3-scale`.

### Backend API (`/apps/api`)

- **Runtime**: Node.js (Express)
- **Database**: PostgreSQL
- **ORM**: Prisma (with automated migrations).
- **Language**: TypeScript.

### AI/ML Service (`/services/ml`)

- **Framework**: FastAPI (Python).
- **Libraries**: `scikit-learn` (Random Forest, Isolation Forest), `pandas`, `numpy`.
- **Function**: Provides real-time Fraud Scores and Credit Risk assessments via HTTP.

---

## ⚡ Quick Start

### Prerequisites

- Node.js v18+
- Python 3.9+
- PostgreSQL running locally.

### 1. Database Setup

```bash
cd apps/api
npx prisma db push
npx prisma generate
```

### 2. Start Services (Run in 3 separate terminals)

**Frontend (Port 3000)**

```bash
cd apps/web
npm run dev
```

**Backend API (Port 3001)**

```bash
cd apps/api
npm run dev
```

**ML Service (Port 8000)**

```bash
cd services/ml
python -m uvicorn app.main:app --reload --port 8000
```

---

## 📂 Project Structure

```mermaid
graph TD
    A[User Browser] -->|HTTP| B(Frontend - React/Vite)
    B -->|REST API| C(Backend - Express)
    C -->|SQL| D[(PostgreSQL DB)]
    C -->|HTTP| E(AI Service - FastAPI)
    E -->|Predict| F[ML Models]
```

---

_Built with ❤️ by the Visnova Team_
