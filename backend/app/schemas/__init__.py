"""
Export all schemas for easy importing.
"""
from .common import (
    ApiResponse, PaginationMeta, TrendPoint, ChangeMetric, HealthResponse
)
from .dashboard import (
    KpiCard, RecentOrder, CategorySplit, MonthlyRevenue, DashboardResponse
)
from .analytics import (
    CustomerKpi, AgeGroupSplit, GenderSplit, TopCustomer, CustomerAnalyticsResponse,
    TopProduct, CategoryRevenue, ProductAnalyticsResponse,
    RegionSummary, StateSummary, RegionalAnalyticsResponse
)
from .insights import (
    InsightItem, InsightKpi, WeeklyTrend, InsightsResponse
)
from .prediction import (
    PredictRequest, MonthForecast, ModelInfo, PredictResponse
)
from .segmentation import (
    SegmentKpi, SegmentSummary, CustomerRecord, SegmentationResponse
)
