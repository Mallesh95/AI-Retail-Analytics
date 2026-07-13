import os
import sys

# Add backend to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.repositories.csv_repository import csv_repo
from app.services.analytics_service import AnalyticsService
from app.services.insights_service import InsightsService
from app.services.ml_service import MlService
from app.schemas.prediction import PredictRequest

# Initialize repo
csv_repo.load_data()

try:
    print("Testing Analytics Customers...")
    c = AnalyticsService.get_customer_analytics()
    print("Success")
except Exception as e:
    import traceback
    traceback.print_exc()

try:
    print("Testing Analytics Regions...")
    r = AnalyticsService.get_regional_analytics()
    print("Success")
except Exception as e:
    import traceback
    traceback.print_exc()

try:
    print("Testing Insights...")
    i = InsightsService.get_business_insights()
    print("Success")
except Exception as e:
    import traceback
    traceback.print_exc()
    
try:
    print("Testing ML...")
    req = PredictRequest(months_ahead=3, category="Electronics", region="North")
    p = MlService.predict_sales(req)
    print("Success")
except Exception as e:
    import traceback
    traceback.print_exc()
