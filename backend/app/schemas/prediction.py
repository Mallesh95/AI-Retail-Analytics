"""
Pydantic schemas for the Sales Prediction API endpoint.
"""
from typing import List, Optional
from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    """Input parameters for the sales prediction model."""
    months_ahead: int = Field(default=3, ge=1, le=12, description="Number of months to forecast")
    category: Optional[str] = Field(default=None, description="Filter by product category")
    region: Optional[str] = Field(default=None, description="Filter by region")


class MonthForecast(BaseModel):
    """Predicted revenue for a single future month."""
    month: str                    # e.g. "Jan 2025"
    month_index: int              # 1–12
    year: int
    forecast: float               # Predicted revenue
    lower_bound: float            # 80% CI lower
    upper_bound: float            # 80% CI upper
    is_actual: bool = False       # True for historical data points


class ModelInfo(BaseModel):
    """Metadata about the active prediction model."""
    algorithm: str
    version: str
    features_count: int
    training_records: int
    last_trained: str
    r2_score: Optional[float] = None
    rmse: Optional[float] = None
    mae: Optional[float] = None
    is_loaded: bool


class PredictResponse(BaseModel):
    """Complete sales prediction response."""
    forecast_accuracy: float        # e.g. 91.4 (percentage)
    predicted_total: float          # Sum of all forecast months
    formatted_total: str
    mape: float
    model_info: ModelInfo
    historical: List[MonthForecast]
    forecast: List[MonthForecast]
