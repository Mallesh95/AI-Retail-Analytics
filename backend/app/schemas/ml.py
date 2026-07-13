from typing import Optional, Dict, Any
from pydantic import BaseModel

class SalesPredictionRequest(BaseModel):
    Year: int
    Month: int
    Quarter: str
    Season: str
    Category: str
    Region: str
    State: str
    Quantity: int
    Discount: float
    Profit_Margin: float
    Sales_Lag_1: float
    Sales_Lag_3: float
    Rolling_3M_Avg: float
    CLV: float

class SalesPredictionResponse(BaseModel):
    predicted_sales: float
    formatted_sales: str
    
class CustomerSegmentRequest(BaseModel):
    Recency: int
    Frequency: int
    Monetary: float
    CLV: float
    Average_Order_Value: float
    Order_Count: int

class CustomerSegmentResponse(BaseModel):
    cluster_id: int
    segment_name: str

class MLMetricsResponse(BaseModel):
    sales_predictor: Dict[str, Any]
    customer_segmenter: Dict[str, Any]

class MLRetrainResponse(BaseModel):
    message: str
    metrics: MLMetricsResponse
