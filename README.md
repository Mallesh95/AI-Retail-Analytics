# AI-Powered Retail Customer Purchase Analytics and Sales Prediction Dashboard

![Status](https://img.shields.io/badge/Status-Complete-success)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-green)
![Machine Learning](https://img.shields.io/badge/ML-Scikit--Learn-orange)

An end-to-end, production-ready AI analytics platform designed for the Indian retail market. Built with clean architecture, React 18, Tailwind CSS, FastAPI, and Scikit-Learn.

## Features
- **Business Intelligence**: Interactive dashboards with Recharts for visualizing sales, profit, product metrics, and regional breakdowns.
- **Machine Learning**: 
  - **Sales Forecasting**: Linear Regression model utilizing 14+ engineered features (lags, rolling averages, CLV, seasonality).
  - **Customer Segmentation**: K-Means clustering algorithm segmenting users into 5 actionable groups (e.g., Champions, At Risk).
- **Production Ready**: 
  - Global error boundaries and API interceptors.
  - GZip Compression and SlowAPI Rate Limiting.
  - Asynchronous background CSV processing and caching.

## Architecture
See [Architecture Documentation](docs/ARCHITECTURE.md).

## Installation

### Prerequisites
- Node.js (v18+)
- Python 3.10+
- npm or yarn

### Backend Setup
1. `cd backend`
2. `python -m venv .venv`
3. `source .venv/bin/activate` (or `.venv\Scripts\activate` on Windows)
4. `pip install -r requirements.txt`
5. `python -m app.main` to start the server.

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## API Documentation
See [API Documentation](docs/API_DOCUMENTATION.md).

## Machine Learning Documentation
See [ML Documentation](docs/ML_DOCUMENTATION.md).

## Project Structure
```text
/
├── backend/            # FastAPI Backend
│   ├── app/            # Application Logic
│   │   ├── api/        # Routers
│   │   ├── core/       # Config, Exceptions, Middleware
│   │   ├── ml/         # ML Pipeline & Models
│   │   └── repositories# Data access layers
│   └── dataset/        # Generated Indian Retail Dataset
├── frontend/           # React Frontend
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── context/    # React Context (Theme)
│   │   ├── layouts/    # App shell
│   │   ├── pages/      # Route pages
│   │   └── services/   # API client and React Query
└── docs/               # Detailed documentation
```
