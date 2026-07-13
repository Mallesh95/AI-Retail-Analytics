"""
Dashboard Service.
Provides KPIs, trends, and recent orders for the main dashboard.
Now uses real pandas aggregations from the processed dataset.
"""
import pandas as pd
from datetime import datetime
from app.repositories.csv_repository import csv_repo
from app.schemas.dashboard import DashboardResponse

def format_currency(value: float) -> str:
    if value >= 100000:
        return f"₹{value/100000:.1f}L"
    elif value >= 1000:
        return f"₹{value/1000:.1f}K"
    return f"₹{value:.0f}"

class DashboardService:
    @staticmethod
    def get_dashboard_data(filters: dict) -> tuple[DashboardResponse, "MetaData"]:
        from app.services.filter_utils import FilterUtils
        from app.schemas.common import MetaData
        
        df_full = csv_repo.get_dataframe()
        if df_full is None:
            raise ValueError("Dataset not loaded.")
            
        total_records = len(df_full)
        df = FilterUtils.apply_filters(df_full, filters)
        meta = MetaData(filtered_records=len(df), total_records=total_records)
        
        if df.empty:
            return DashboardResponse(kpis=[], monthly_revenue=[], category_split=[], recent_orders=[], top_regions=[]), meta
            
        # Ensure dates are datetime
        if not pd.api.types.is_datetime64_any_dtype(df['Order_Date']):
            df['Order_Date'] = pd.to_datetime(df['Order_Date'])

        # For "current month", let's use the max date in the dataset to simulate "now"
        current_date = df['Order_Date'].max()
        curr_month = current_date.month
        curr_year = current_date.year
        
        # Previous month
        if curr_month == 1:
            prev_month = 12
            prev_year = curr_year - 1
        else:
            prev_month = curr_month - 1
            prev_year = curr_year

        # Filter masks
        curr_mask = (df['Year'] == curr_year) & (df['Month'] == curr_month)
        prev_mask = (df['Year'] == prev_year) & (df['Month'] == prev_month)
        
        # Current month metrics
        curr_sales = df[curr_mask]['Sales'].sum()
        curr_orders = df[curr_mask]['Order_ID'].nunique()
        curr_customers = df[curr_mask]['Customer_ID'].nunique()
        curr_aov = curr_sales / curr_orders if curr_orders > 0 else 0

        # Previous month metrics
        prev_sales = df[prev_mask]['Sales'].sum()
        prev_orders = df[prev_mask]['Order_ID'].nunique()
        prev_customers = df[prev_mask]['Customer_ID'].nunique()
        prev_aov = prev_sales / prev_orders if prev_orders > 0 else 0

        def calc_change(curr, prev):
            if prev == 0: return 0.0
            return round(((curr - prev) / prev) * 100, 1)

        # 1. KPIs
        kpis = [
            {
                "title": "Total Revenue", 
                "value": float(curr_sales), 
                "formatted_value": format_currency(curr_sales), 
                "change": calc_change(curr_sales, prev_sales), 
                "change_label": "vs last month", 
                "icon": "DollarSign"
            },
            {
                "title": "Total Orders", 
                "value": int(curr_orders), 
                "formatted_value": f"{curr_orders:,}", 
                "change": calc_change(curr_orders, prev_orders), 
                "change_label": "vs last month", 
                "icon": "ShoppingCart"
            },
            {
                "title": "Active Customers", 
                "value": int(curr_customers), 
                "formatted_value": f"{curr_customers:,}", 
                "change": calc_change(curr_customers, prev_customers), 
                "change_label": "vs last month", 
                "icon": "Users"
            },
            {
                "title": "Avg Order Value", 
                "value": float(curr_aov), 
                "formatted_value": format_currency(curr_aov), 
                "change": calc_change(curr_aov, prev_aov), 
                "change_label": "vs last month", 
                "icon": "TrendingUp"
            }
        ]

        # 2. Monthly Revenue (Last 6 months)
        six_months_ago = current_date - pd.DateOffset(months=6)
        recent_df = df[df['Order_Date'] >= six_months_ago]
        monthly_grp = recent_df.groupby(['Year', 'Month', 'Month_Name']).agg(
            revenue=('Sales', 'sum'),
            profit=('Profit', 'sum'),
            orders=('Order_ID', 'count')
        ).reset_index()
        monthly_grp = monthly_grp.sort_values(['Year', 'Month']).tail(6)
        
        monthly_revenue = [
            {
                "month": row['Month_Name'],
                "revenue": float(row['revenue'] / 1000), # Return in K for frontend
                "profit": float(row['profit'] / 1000),
                "orders": int(row['orders'])
            } for _, row in monthly_grp.iterrows()
        ]

        # 3. Category Split (Overall)
        cat_grp = df.groupby('Category')['Sales'].sum().reset_index()
        total_sales = cat_grp['Sales'].sum()
        cat_grp['percentage'] = (cat_grp['Sales'] / total_sales) * 100
        cat_grp = cat_grp.sort_values('percentage', ascending=False)
        
        category_split = [
            {
                "category": row['Category'],
                "value": float(row['Sales']),
                "percentage": round(row['percentage'], 1)
            } for _, row in cat_grp.iterrows()
        ]

        # 4. Recent Orders (Latest 5)
        recent_orders_df = df.sort_values('Order_Date', ascending=False).head(5)
        recent_orders = [
            {
                "order_id": row['Order_ID'],
                "customer_name": row['Customer_Name'],
                "category": row['Category'],
                "amount": float(row['Sales']),
                "formatted_amount": format_currency(row['Sales']),
                "status": row['Order_Status'],
                "date": row['Order_Date'].strftime("%Y-%m-%d")
            } for _, row in recent_orders_df.iterrows()
        ]

        # 5. Top Regions
        reg_grp = df.groupby('Region')['Sales'].sum().reset_index()
        reg_grp['percentage'] = (reg_grp['Sales'] / total_sales) * 100
        reg_grp = reg_grp.sort_values('percentage', ascending=False)
        
        top_regions = [
            {
                "label": row['Region'],
                "value": round(row['percentage'], 1)
            } for _, row in reg_grp.iterrows()
        ]

        return DashboardResponse(
            kpis=kpis,
            monthly_revenue=monthly_revenue,
            category_split=category_split,
            recent_orders=recent_orders,
            top_regions=top_regions
        ), meta
