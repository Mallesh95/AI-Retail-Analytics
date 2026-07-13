from fastapi import APIRouter, Depends
from app.schemas import ApiResponse, DashboardResponse
from app.services.dashboard_service import DashboardService
from app.api.v1.dependencies import get_filters

router = APIRouter()

@router.get("", response_model=ApiResponse[DashboardResponse])
async def get_dashboard(filters: dict = Depends(get_filters)):
    """Get all dashboard data: KPIs, charts, and recent orders."""
    data, meta = DashboardService.get_dashboard_data(filters)
    return ApiResponse(data=data, meta=meta)
