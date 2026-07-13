from fastapi import APIRouter
from app.schemas import ApiResponse, SegmentationResponse
from app.services.ml_service import MlService

router = APIRouter()

@router.get("", response_model=ApiResponse[SegmentationResponse])
async def get_customer_segments():
    """Get customer segmentation using ML clustering."""
    data = MlService.get_customer_segments()
    return ApiResponse(data=data)
