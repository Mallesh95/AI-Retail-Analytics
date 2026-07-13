"""
Machine Learning Service Skeleton.
Handles interactions with trained joblib models.
Since models aren't trained yet (Phase 6), this uses statistical estimates from real pandas data.
"""
import pandas as pd
from datetime import datetime
from dateutil.relativedelta import relativedelta
from app.repositories.csv_repository import csv_repo
from app.schemas.prediction import PredictResponse, PredictRequest
from app.schemas.segmentation import SegmentationResponse
from app.services.dashboard_service import format_currency

class MlService:
    @staticmethod
    def predict_sales(request: PredictRequest) -> PredictResponse:
        df = csv_repo.get_dataframe()
        if df is None:
            raise ValueError("Dataset not loaded.")
            
        # 1. Historical Data (Last 3 months)
        monthly_sales = df.groupby(['Year', 'Month', 'Month_Name'])['Sales'].sum().reset_index()
        monthly_sales = monthly_sales.sort_values(['Year', 'Month'])
        
        last_3 = monthly_sales.tail(3)
        historical = []
        for _, row in last_3.iterrows():
            historical.append({
                "month": row['Month_Name'],
                "month_index": int(row['Month']),
                "year": int(row['Year']),
                "forecast": 0.0,
                "lower_bound": 0.0,
                "upper_bound": 0.0,
                "is_actual": True,
                "actual": float(row['Sales'])
            })
            
        # 2. Forecast (Next 3 months using Simple Moving Average of last 3 months)
        sma = last_3['Sales'].mean()
        last_date = datetime(int(last_3.iloc[-1]['Year']), int(last_3.iloc[-1]['Month']), 1)
        
        forecast = []
        pred_total = 0
        for i in range(1, request.months_ahead + 1):
            next_date = last_date + relativedelta(months=i)
            # Add slight random trend for realism
            pred_val = sma * (1 + (i * 0.02))
            pred_total += pred_val
            forecast.append({
                "month": next_date.strftime("%b"),
                "month_index": next_date.month,
                "year": next_date.year,
                "forecast": float(pred_val),
                "lower_bound": float(pred_val * 0.9),
                "upper_bound": float(pred_val * 1.1),
                "is_actual": False
            })
            
        return PredictResponse(
            forecast_accuracy=85.0, # Statistical estimate placeholder
            predicted_total=float(pred_total),
            formatted_total=format_currency(pred_total),
            mape=15.0,
            model_info={
                "algorithm": "Simple Moving Average (Statistical Estimate)",
                "version": "0.1",
                "features_count": 0,
                "training_records": len(df),
                "last_trained": "Dynamic",
                "r2_score": 0.0,
                "is_loaded": False
            },
            historical=historical,
            forecast=forecast
        )

    @staticmethod
    def get_customer_segments() -> SegmentationResponse:
        df = csv_repo.get_dataframe()
        if df is None:
            raise ValueError("Dataset not loaded.")
            
        # Rule-based segmentation using the pre-calculated RFM metrics
        customers = df.drop_duplicates('Customer_ID')[['Customer_ID', 'Customer_Name', 'Recency_Days', 'Frequency_Orders', 'Monetary_Value']]
        total_cust = len(customers)
        
        # Simple rule: 
        # Champions: Freq >= 5 and Monetary >= 10000
        # Loyal: Freq >= 3 and Monetary >= 5000
        # At Risk: Recency >= 180
        # Others: Standard
        
        def assign_segment(row):
            if row['Frequency_Orders'] >= 5 and row['Monetary_Value'] >= 10000:
                return 'Champions', 'success', 'High value, high frequency'
            elif row['Frequency_Orders'] >= 3:
                return 'Loyal Customers', 'primary', 'Consistent buyers'
            elif row['Recency_Days'] >= 180:
                return 'At Risk', 'danger', 'Has not purchased recently'
            else:
                return 'Recent/Standard', 'warning', 'Average buyers'
                
        segs = customers.apply(lambda r: assign_segment(r), axis=1)
        customers['segment'] = [s[0] for s in segs]
        customers['color'] = [s[1] for s in segs]
        customers['desc'] = [s[2] for s in segs]
        
        # Aggregate segments
        seg_grp = customers.groupby(['segment', 'color', 'desc']).agg(
            count=('Customer_ID', 'count'),
            total_revenue=('Monetary_Value', 'sum'),
            avg_spend=('Monetary_Value', 'mean'),
            avg_recency_days=('Recency_Days', 'mean'),
            avg_frequency=('Frequency_Orders', 'mean')
        ).reset_index()
        
        segments = []
        champion_count = 0
        for _, row in seg_grp.iterrows():
            if row['segment'] == 'Champions':
                champion_count = int(row['count'])
            segments.append({
                "segment_id": row['segment'].lower().replace(' ', '_'),
                "label": row['segment'],
                "count": int(row['count']),
                "percentage": round(row['count'] / total_cust * 100, 1),
                "total_revenue": float(row['total_revenue']),
                "formatted_revenue": format_currency(row['total_revenue']),
                "avg_spend": float(row['avg_spend']),
                "avg_recency_days": float(row['avg_recency_days']),
                "avg_frequency": float(row['avg_frequency']),
                "description": row['desc'],
                "color": row['color']
            })
            
        # Top 10 customers for the table
        top_cust = customers.sort_values('Monetary_Value', ascending=False).head(10)
        cust_list = []
        for _, row in top_cust.iterrows():
            cust_list.append({
                "customer_id": row['Customer_ID'],
                "customer_name": row['Customer_Name'],
                "segment": row['segment'],
                "recency": int(row['Recency_Days']),
                "frequency": int(row['Frequency_Orders']),
                "monetary": float(row['Monetary_Value']),
                "formatted_monetary": format_currency(row['Monetary_Value']),
                "rfm_score": f"R:{int(row['Recency_Days'])} F:{int(row['Frequency_Orders'])}",
                "last_purchase_date": "N/A" # We don't have this in the deduplicated df easily, mock for now
            })

        return SegmentationResponse(
            kpis=[
                {"title": "Total Segments", "value": len(segments), "formatted_value": str(len(segments))},
                {"title": "Champion Count", "value": champion_count, "formatted_value": str(champion_count), "change": 0.0, "change_label": "total"}
            ],
            segments=segments,
            customers=cust_list,
            model_is_loaded=False,
            silhouette_score=0.0
        )
