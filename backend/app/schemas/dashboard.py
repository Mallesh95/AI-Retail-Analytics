"""
Pydantic schemas for the Dashboard API endpoint.
"""
from typing import List, Optional
from pydantic import BaseModel
from .common import TrendPoint, ChangeMetric


class KpiCard(BaseModel):
    """A single KPI tile displayed on the dashboard."""
    title: str
    value: float
    formatted_value: str             # Display string e.g. "₹32.1L"
    change: Optional[float] = None   # % change vs previous period
    change_label: Optional[str] = None
    icon: Optional[str] = None       # Icon name hint for the frontend


class RecentOrder(BaseModel):
    """A row in the recent-orders table."""
    order_id: str
    customer_name: str
    category: str
    amount: float
    formatted_amount: str
    status: str
    date: str                        # ISO date string YYYY-MM-DD


class CategorySplit(BaseModel):
    """Revenue share for one product category."""
    category: str
    value: float
    percentage: float


class MonthlyRevenue(BaseModel):
    """Revenue + profit for a single month."""
    month: str                       # e.g. "Jan", "Feb"
    revenue: float
    profit: float
    orders: int


class DashboardResponse(BaseModel):
    """Complete dashboard payload."""
    kpis: List[KpiCard]
    monthly_revenue: List[MonthlyRevenue]
    category_split: List[CategorySplit]
    recent_orders: List[RecentOrder]
    top_regions: List[TrendPoint]
