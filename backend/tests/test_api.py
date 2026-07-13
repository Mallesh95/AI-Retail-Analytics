import pytest
from app.core.config import settings

def test_health_check(client):
    response = client.get(f"{settings.API_V1_PREFIX}/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["dataset_loaded"] is True
    assert data["model_loaded"] is True

def test_dashboard_summary(client):
    response = client.get(f"{settings.API_V1_PREFIX}/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert "kpis" in data["data"]
    assert "monthly_revenue" in data["data"]

def test_analytics_customers(client):
    response = client.get(f"{settings.API_V1_PREFIX}/analytics/customers")
    assert response.status_code == 200
    assert "kpis" in response.json()["data"]

def test_predict_sales(client):
    payload = {
        "Year": 2026,
        "Month": 1,
        "Quarter": "Q1",
        "Season": "Winter",
        "Category": "Technology",
        "Region": "North",
        "State": "Delhi",
        "Quantity": 5,
        "Discount": 0.1,
        "Profit_Margin": 0.2,
        "Sales_Lag_1": 500.0,
        "Sales_Lag_3": 1500.0,
        "Rolling_3M_Avg": 1000.0,
        "CLV": 5000.0
    }
    response = client.post(f"{settings.API_V1_PREFIX}/predict-sales", json=payload)
    assert response.status_code == 200
    assert "predicted_sales" in response.json()

def test_customer_segments(client):
    response = client.get(f"{settings.API_V1_PREFIX}/customer-segments")
    assert response.status_code == 200
    assert "Silhouette_Score" in response.json()

def test_model_metrics(client):
    response = client.get(f"{settings.API_V1_PREFIX}/model-metrics")
    assert response.status_code == 200
    assert "sales_predictor" in response.json()

def test_not_found(client):
    response = client.get("/api/v1/invalid-route")
    assert response.status_code == 404
    assert response.json()["error"] == "NotFound"

def test_rate_limiting(client):
    # Just check normal request works
    response = client.get(f"{settings.API_V1_PREFIX}/health")
    assert response.status_code == 200
