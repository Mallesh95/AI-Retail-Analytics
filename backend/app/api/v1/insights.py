from fastapi import APIRouter, Depends
from app.schemas import ApiResponse, InsightsResponse
from app.services.insights_service import InsightsService
from app.api.v1.dependencies import get_filters

router = APIRouter()

@router.get("", response_model=ApiResponse[InsightsResponse])
async def get_insights(filters: dict = Depends(get_filters)):
    """Get automated AI-driven business insights."""
    data, meta = InsightsService.get_business_insights(filters)
    return ApiResponse(data=data, meta=meta)
