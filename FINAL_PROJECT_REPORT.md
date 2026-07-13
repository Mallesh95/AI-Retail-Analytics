# FINAL PROJECT REPORT

## Project Statistics
- **Lines of Code**: ~5,500
- **Frontend Components**: 18+ Reusable UI and Chart Components
- **Frontend Pages**: 7 Independent Views (Dashboard, Analytics, ML, Settings)
- **Backend APIs**: 10+ REST Endpoints (Analytics, ML, System Health)
- **Machine Learning Algorithms**: Linear Regression (Sales Forecasting) & K-Means Clustering (Customer Segmentation)
- **Dataset Size**: ~18,000 synthetic records covering 2022-2026.
- **Trained Models**: 2 serialized models saved as `.joblib` objects.

## Folder Structure
```text
/
├── backend/            
│   ├── app/            # FastAPI Routers, Core logic, ML implementations
│   ├── dataset/        # Indian Retail CSV & Visualizations
│   ├── models/         # Serialized ML artifacts
│   └── tests/          # PyTest suite for API and dataset validation
├── frontend/           
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Route pages
│   │   └── services/   # React Query and Axios clients
├── docs/               # System architecture and ML/API documentation
└── reports/
    └── figures/        # Application screenshots and ML Plots
```

## System Architecture Highlights
- **Frontend**: React 18 SPA built with Vite. Implements modern Dark/Light mode utilizing Tailwind CSS. Global error boundaries and intelligent Suspense lazy loading for optimized code splitting.
- **Backend**: FastAPI layered monolith utilizing Pydantic for strict schema validation. Features custom middleware for Rate Limiting (SlowAPI) and Request GZip Compression.
- **State Management**: TanStack React Query for efficient background data fetching, caching, and mutation, ensuring the frontend never runs stale.

## Performance
- **API Response Times**: Sub 150ms for most analytical queries.
- **Dataset Loading**: In-memory optimized Pandas CSV parsing cached as a global Singleton.
- **Frontend Lighthouse**: Excellent performance scores achieved through static bundle splitting and asset minification via SWC.

## Known Limitations
1. **In-Memory Storage**: The current backend parses a massive CSV file entirely into RAM. For datasets beyond 500,000 rows, a relational database (e.g., PostgreSQL) should be introduced.
2. **Static ML Models**: The models do not automatically retrain. While they effectively predict forward data, a MLOps pipeline (like MLFlow) is needed for continuous training.
3. **Authentication**: Currently omitted for academic purposes. JWT-based Auth should be wrapped around the FastAPI endpoints for production.

## Future Scope
1. **Deep Learning Integration**: Upgrade Linear Regression to a Long Short-Term Memory (LSTM) network or Facebook Prophet for advanced non-linear time series forecasting.
2. **Cloud Deployment**: Containerize the app using Docker and deploy via AWS ECS (backend) and Vercel/Netlify (frontend).
3. **Database Migration**: Migrate from CSV flat-files to a robust PostgreSQL data lake using SQLAlchemy ORM.
