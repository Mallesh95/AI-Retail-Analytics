import sys
import os
import json
from fastapi.testclient import TestClient
from app.main import app

with TestClient(app) as client:
    print("Checking health...")
    print(client.get("/api/v1/health").json())

    print("Checking model metrics...")
    print(client.get("/api/v1/model-metrics").json())

    print("Checking sales prediction...")
    print(client.post("/api/v1/predict-sales", json={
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
    }).json())

    print("Checking customer segments...")
    print(client.get("/api/v1/customer-segments").json())

print("All tests completed.")
