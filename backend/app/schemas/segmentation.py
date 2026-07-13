"""
Pydantic schemas for the Customer Segmentation API endpoint.
"""
from typing import List, Optional
from pydantic import BaseModel


class SegmentKpi(BaseModel):
    title: str
    value: float
    formatted_value: str
    change: Optional[float] = None
    change_label: Optional[str] = None


class SegmentSummary(BaseModel):
    """Summary statistics for one customer segment."""
    segment_id: str              # "champions" | "loyal" | "at_risk" | "lost"
    label: str                   # Display name e.g. "Champions"
    count: int
    percentage: float            # % of total customer base
    total_revenue: float
    formatted_revenue: str
    avg_spend: float
    avg_recency_days: float
    avg_frequency: float
    description: str
    color: str                   # Tailwind color variant hint


class CustomerRecord(BaseModel):
    """An individual customer in the segment table."""
    customer_id: str
    customer_name: str
    segment: str
    recency: int                 # Days since last purchase
    frequency: int               # Total orders
    monetary: float              # Total spend
    formatted_monetary: str
    rfm_score: str               # e.g. "R:1 F:5 M:5"
    last_purchase_date: str


class SegmentationResponse(BaseModel):
    """Complete customer segmentation response."""
    kpis: List[SegmentKpi]
    segments: List[SegmentSummary]
    customers: List[CustomerRecord]
    model_is_loaded: bool
    silhouette_score: Optional[float] = None
