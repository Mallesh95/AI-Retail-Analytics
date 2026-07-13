# API Documentation

The backend exposes a REST API powered by FastAPI, versioned at `/api/v1`.

## Endpoints

### Health & Metrics
#### `GET /api/v1/health`
Checks the health of the system and ML models.
- **Response**: `{"status": "healthy", "models_loaded": true, "dataset_loaded": true}`

#### `GET /api/v1/model-metrics`
Returns training and evaluation metrics for the active ML models.
- **Response**:
```json
{
  "sales_predictor": {
    "MAE": 450.2,
    "RMSE": 600.5,
    "R2_Score": 0.89,
    "Train_Size": 16000,
    "Test_Size": 4000
  },
  "customer_segmentation": {
    "Optimal_K": 5,
    "Silhouette_Score": 0.65
  }
}
```

### Analytics
#### `GET /api/v1/dashboard`
Returns high-level KPI summaries for the main dashboard.

#### `GET /api/v1/analytics/customers`
Returns customer acquisition, retention, and lifetime value data.

#### `GET /api/v1/analytics/products`
Returns top-performing products, category revenues, and inventory status.

#### `GET /api/v1/analytics/regions`
Returns geographic data including state-wise breakdown and monthly regional sales.

#### `GET /api/v1/insights`
Returns automated text-based business insights and action items.

### Machine Learning
#### `POST /api/v1/predict-sales`
Predicts the sales amount for a given feature set.
- **Payload**:
```json
{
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
  "Sales_Lag_1": 500,
  "Sales_Lag_3": 1500,
  "Rolling_3M_Avg": 1000,
  "CLV": 5000
}
```
- **Response**: `{"predicted_sales": 1543.20, "formatted_sales": "₹1,543.20"}`

#### `GET /api/v1/customer-segments`
Returns K-Means clustering distributions and cluster centers.

## Global Error Handling
The API returns standardized JSON error responses:
- `404 Not Found`
- `422 Unprocessable Entity` (Validation errors)
- `429 Too Many Requests` (Rate limit exceeded)
- `503 Service Unavailable` (Missing Dataset/Models)
- `500 Internal Server Error`
