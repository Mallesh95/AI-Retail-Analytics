from fastapi import APIRouter
from app.schemas import ApiResponse, PredictRequest, PredictResponse
from app.services.ml_service import MlService

router = APIRouter()

@router.post("", response_model=ApiResponse[PredictResponse])
async def predict_sales(request: PredictRequest):
    """Predict future sales using ML models."""
    data = MlService.predict_sales(request)
    return ApiResponse(data=data)
