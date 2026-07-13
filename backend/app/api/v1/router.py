from fastapi import APIRouter
from . import dashboard, analytics, insights, ml_routes, filters, system

api_router = APIRouter()

api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
api_router.include_router(insights.router, prefix="/insights", tags=["Insights"])
api_router.include_router(filters.router, prefix="/filters", tags=["Filters"])
api_router.include_router(system.router, prefix="/system", tags=["System"])
api_router.include_router(ml_routes.router, tags=["Machine Learning"])
