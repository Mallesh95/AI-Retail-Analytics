"""
Pydantic schemas for Customer, Product, and Regional analytics endpoints.
"""
from typing import List, Optional
from pydantic import BaseModel
from .common import TrendPoint


# ── Customer Analytics ──────────────────────────────────────────────────────

class CustomerKpi(BaseModel):
    title: str
    value: float
    formatted_value: str
    change: Optional[float] = None
    change_label: Optional[str] = None


class AgeGroupSplit(BaseModel):
    age_group: str
    count: int
    percentage: float


class GenderSplit(BaseModel):
    gender: str
    count: int
    percentage: float


class TopCustomer(BaseModel):
    customer_id: str
    customer_name: str
    total_orders: int
    total_spend: float
    formatted_spend: str
    avg_order_value: float
    last_order_date: str
    segment: str


class CustomerAnalyticsResponse(BaseModel):
    kpis: List[CustomerKpi]
    monthly_new_customers: List[TrendPoint]
    age_groups: List[AgeGroupSplit]
    gender_split: List[GenderSplit]
    top_customers: List[TopCustomer]


# ── Product Analytics ───────────────────────────────────────────────────────

class TopProduct(BaseModel):
    product_name: str
    category: str
    sub_category: str
    units_sold: int
    revenue: float
    formatted_revenue: str
    avg_rating: Optional[float] = None
    profit_margin: float


class CategoryRevenue(BaseModel):
    category: str
    revenue: float
    units: int
    profit: float
    margin: float


class ProductAnalyticsResponse(BaseModel):
    top_products: List[TopProduct]
    category_revenue: List[CategoryRevenue]
    monthly_units: List[TrendPoint]
    sub_category_split: List[TrendPoint]


# ── Regional Analytics ──────────────────────────────────────────────────────

class RegionSummary(BaseModel):
    region: str
    revenue: float
    formatted_revenue: str
    orders: int
    customers: int
    growth: float
    top_city: str
    top_state: str
    status: str          # "Growing" | "Stable" | "Emerging"


class StateSummary(BaseModel):
    state: str
    region: str
    revenue: float
    orders: int


class RegionalAnalyticsResponse(BaseModel):
    regions: List[RegionSummary]
    state_breakdown: List[StateSummary]
    monthly_by_region: List[dict]    # [{month, North, South, East, West, Central}]
