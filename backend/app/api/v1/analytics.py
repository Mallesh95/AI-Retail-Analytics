from fastapi import APIRouter, Depends
from app.schemas import (
    ApiResponse, CustomerAnalyticsResponse, ProductAnalyticsResponse, RegionalAnalyticsResponse
)
from app.services.analytics_service import AnalyticsService
from app.api.v1.dependencies import get_filters

router = APIRouter()

@router.get("/customers", response_model=ApiResponse[CustomerAnalyticsResponse])
async def get_customer_analytics(filters: dict = Depends(get_filters)):
    """Get customer analytics: LTV, demographics, top customers."""
    data, meta = AnalyticsService.get_customer_analytics(filters)
    return ApiResponse(data=data, meta=meta)

@router.get("/products", response_model=ApiResponse[ProductAnalyticsResponse])
async def get_product_analytics(filters: dict = Depends(get_filters)):
    """Get product analytics: top products, category split."""
    data, meta = AnalyticsService.get_product_analytics(filters)
    return ApiResponse(data=data, meta=meta)

@router.get("/regions", response_model=ApiResponse[RegionalAnalyticsResponse])
async def get_regional_analytics(filters: dict = Depends(get_filters)):
    """Get regional analytics: region breakdown, growth."""
    data, meta = AnalyticsService.get_regional_analytics(filters)
    return ApiResponse(data=data, meta=meta)
