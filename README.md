# Visnova 2.0 - FinTech Intelligence Platform

> A modular FinTech Intelligence Sandbox demonstrating realistic financial systems with ML-powered insights, blockchain audit trails, and world-class UI.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                       │
│              User Dashboard  │  Admin Dashboard                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Backend API (Express + TypeScript)             │
│                        PostgreSQL Database                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   ML Service (Python + FastAPI)                  │
│    Transaction Generator  │  Fraud Detection  │  Credit Scoring  │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- PostgreSQL 16+
- Docker (optional)

### Development

```bash
# Install dependencies
npm install

# Start all services
npm run dev

# Or start individually
npm run dev:web   # Frontend at http://localhost:3000
npm run dev:api   # Backend at http://localhost:3001
npm run dev:ml    # ML Service at http://localhost:8000
```

### With Docker

```bash
docker-compose up --build
```

## 📁 Project Structure

```
visnova/
├── apps/
│   ├── web/          # React + Vite + Tailwind
│   └── api/          # Express + Prisma
├── services/
│   └── ml/           # Python + FastAPI
├── packages/
│   └── shared/       # Shared types
└── docker-compose.yml
```

## 🎨 Design System

**Theme**: VOID (Dark Black + Cyan)

| Token          | Value     |
| -------------- | --------- |
| `void-black`   | `#0a0a0a` |
| `void-surface` | `#151515` |
| `cyan`         | `#00d4ff` |

## 📦 Tech Stack

| Layer      | Technology                            |
| ---------- | ------------------------------------- |
| Frontend   | React 18, Vite 5, Tailwind CSS v4     |
| Backend    | Express.js, TypeScript, Prisma        |
| Database   | PostgreSQL 16                         |
| ML         | Python 3.11, FastAPI, scikit-learn    |
| Blockchain | Merkle Tree (upgradeable to Ethereum) |

## 📄 License

MIT
