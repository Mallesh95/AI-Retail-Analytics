from fastapi import APIRouter, HTTPException
from app.ml.ml_manager import ml_manager
from app.schemas.ml import (
    SalesPredictionRequest, 
    SalesPredictionResponse, 
    CustomerSegmentRequest, 
    CustomerSegmentResponse,
    MLMetricsResponse,
    MLRetrainResponse
)
from app.services.dashboard_service import format_currency

router = APIRouter()

@router.post("/predict-sales", response_model=SalesPredictionResponse)
def predict_sales(request: SalesPredictionRequest):
    try:
        prediction = ml_manager.sales_predictor.predict(request.model_dump())
        return SalesPredictionResponse(
            predicted_sales=prediction,
            formatted_sales=format_currency(prediction)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/customer-segments")
def get_customer_segments():
    try:
        metrics = ml_manager.customer_segmenter.get_metrics()
        return metrics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/retrain-model", response_model=MLRetrainResponse)
def retrain_models():
    try:
        metrics = ml_manager.retrain_models()
        return MLRetrainResponse(
            message="Models retrained successfully.",
            metrics=MLMetricsResponse(**metrics)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/model-metrics", response_model=MLMetricsResponse)
def get_model_metrics():
    try:
        metrics = ml_manager.get_metrics()
        return MLMetricsResponse(**metrics)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
