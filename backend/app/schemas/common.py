"""
Common shared Pydantic schemas used across multiple response types.
"""
from typing import Generic, List, Optional, TypeVar
from pydantic import BaseModel, Field

DataT = TypeVar("DataT")


class MetaData(BaseModel):
    filtered_records: int = 0
    total_records: int = 0

class ApiResponse(BaseModel, Generic[DataT]):
    """Standard API envelope for all successful responses."""
    success: bool = True
    data: DataT
    message: str = "OK"
    meta: Optional[MetaData] = None


class PaginationMeta(BaseModel):
    """Metadata for paginated list responses."""
    page: int = Field(ge=1, description="Current page (1-indexed)")
    page_size: int = Field(ge=1, le=500)
    total: int = Field(ge=0)
    total_pages: int = Field(ge=0)


class TrendPoint(BaseModel):
    """A single (label, value) pair used in trend / chart data."""
    label: str
    value: float


class ChangeMetric(BaseModel):
    """Represents a KPI value with optional period-over-period change."""
    value: float
    change: Optional[float] = None          # percentage change vs prior period
    change_label: Optional[str] = None      # e.g. "vs last month"
    formatted: Optional[str] = None         # pre-formatted display string


class HealthResponse(BaseModel):
    status: str
    version: str
    message: str
    dataset_loaded: bool
    model_loaded: bool
