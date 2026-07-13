"""
Pydantic schemas for the Business Insights API endpoint.
"""
from typing import List, Optional
from pydantic import BaseModel


class InsightItem(BaseModel):
    """A single AI-generated business insight."""
    id: str
    type: str          # "opportunity" | "alert" | "insight" | "ai" | "goal"
    priority: str      # "high" | "medium" | "low"
    title: str
    body: str
    time_ago: str      # Human-readable e.g. "2 hours ago"
    metric: Optional[str] = None     # Associated metric name
    value: Optional[float] = None    # Associated metric value


class InsightKpi(BaseModel):
    title: str
    value: float
    formatted_value: str
    change: Optional[float] = None
    change_label: Optional[str] = None


class WeeklyTrend(BaseModel):
    week: str
    revenue: float
    profit: float
    customers: int


class InsightsResponse(BaseModel):
    kpis: List[InsightKpi]
    weekly_trends: List[WeeklyTrend]
    insights: List[InsightItem]
