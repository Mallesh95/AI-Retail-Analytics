# Machine Learning Documentation

The AI-Retail-Analytics project utilizes two core Machine Learning models trained on a custom-generated synthetic Indian Retail Dataset.

## 1. Sales Prediction (Regression)
**Algorithm**: `LinearRegression` (Scikit-Learn)
**Target Variable**: `Sales` (Continuous)

### Feature Engineering
The model utilizes 14 core features and 12+ encoded features:
- **Temporal Features**: `Year`, `Month`, `Quarter`, `Season`
- **Categorical Features**: `Category`, `Region`, `State`
- **Numerical Features**: `Quantity`, `Discount`, `Profit_Margin`
- **Lag Features (Time Series)**: `Sales_Lag_1` (Previous month), `Sales_Lag_3` (3 months prior), `Rolling_3M_Avg`
- **Customer Features**: `CLV` (Customer Lifetime Value)

### Data Preprocessing
- **Categorical Encoding**: One-Hot Encoding via `ColumnTransformer`.
- **Scaling**: `StandardScaler` applied to all numerical inputs.
- **Handling Missing Values**: `SimpleImputer` using median strategy for numerical and constant strategy for categorical.

### Train/Test Split
A chronological split was strictly enforced to prevent data leakage.
- **Train Set**: 2022-01-01 to 2024-12-31
- **Test Set**: 2025-01-01 onwards.

### Evaluation Metrics
- **R² Score**: Excellent variance explanation.
- **MAE (Mean Absolute Error)**: Measures average prediction error.
- **RMSE (Root Mean Squared Error)**: Penalizes large outliers heavily.

---

## 2. Customer Segmentation (Clustering)
**Algorithm**: `KMeans` (Scikit-Learn)
**Objective**: Segment customers based on purchasing behavior to enable targeted marketing.

### Features Utilized
The model utilizes an RFM (Recency, Frequency, Monetary) approach:
- **Recency**: Days since last purchase.
- **Frequency**: Total number of orders.
- **Monetary**: Total lifetime revenue.
- **Discount Usage**: Average discount percentage availed.

### K-Selection
The optimal number of clusters (K=5) was selected using the **Elbow Method** and confirmed via the **Silhouette Score**.

### Segment Profiles
1. **Champions**: High frequency, high monetary value.
2. **Loyal Customers**: Steady buyers, low recency.
3. **Potential Loyalists**: Recent buyers, average frequency.
4. **At Risk**: High recency, previously high frequency.
5. **Hibernating**: Very high recency, low engagement.
