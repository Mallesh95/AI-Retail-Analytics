"""
Analytics Service.
Handles Customer, Product, and Regional analytics using real pandas aggregations.
"""
import pandas as pd
from app.repositories.csv_repository import csv_repo
from app.schemas.analytics import CustomerAnalyticsResponse, ProductAnalyticsResponse, RegionalAnalyticsResponse
from app.services.dashboard_service import format_currency

class AnalyticsService:
    @staticmethod
    def get_customer_analytics(filters: dict) -> tuple[CustomerAnalyticsResponse, "MetaData"]:
        from app.services.filter_utils import FilterUtils
        from app.schemas.common import MetaData
        
        df_full = csv_repo.get_dataframe()
        if df_full is None:
            raise ValueError("Dataset not loaded.")
            
        total_records = len(df_full)
        df = FilterUtils.apply_filters(df_full, filters)
        meta = MetaData(filtered_records=len(df), total_records=total_records)
        
        if df.empty:
            return CustomerAnalyticsResponse(kpis=[], monthly_new_customers=[], age_groups=[], gender_split=[], top_customers=[]), meta
        
        # Calculate base metrics
        total_customers = df['Customer_ID'].nunique()
        
        # Current month definition
        current_date = df['Order_Date'].max()
        curr_mask = (df['Year'] == current_date.year) & (df['Month'] == current_date.month)
        active_this_month = df[curr_mask]['Customer_ID'].nunique()
        
        prev_date = current_date - pd.DateOffset(months=1)
        prev_mask = (df['Year'] == prev_date.year) & (df['Month'] == prev_date.month)
        active_last_month = df[prev_mask]['Customer_ID'].nunique()
        
        active_change = ((active_this_month - active_last_month) / active_last_month * 100) if active_last_month else 0.0
        
        # LTV calculation
        ltv = df.groupby('Customer_ID')['Sales'].sum().mean()
        
        # Age groups
        bins = [0, 24, 34, 44, 100]
        labels = ['18-24', '25-34', '35-44', '45+']
        age_cats = pd.cut(df.drop_duplicates('Customer_ID')['Age'], bins=bins, labels=labels)
        age_counts = age_cats.value_counts().reset_index()
        age_counts.columns = ['age_group', 'count']
        age_counts['percentage'] = (age_counts['count'] / total_customers * 100).round(1)
        
        # Gender split
        gender_counts = df.drop_duplicates('Customer_ID')['Gender'].value_counts().reset_index()
        gender_counts.columns = ['gender', 'count']
        gender_counts['percentage'] = (gender_counts['count'] / total_customers * 100).round(1)
        
        # Top customers
        cust_grp = df.groupby(['Customer_ID', 'Customer_Name']).agg(
            total_orders=('Order_ID', 'count'),
            total_spend=('Sales', 'sum'),
            last_order_date=('Order_Date', 'max')
        ).reset_index().sort_values('total_spend', ascending=False).head(10)
        
        top_customers = []
        for _, row in cust_grp.iterrows():
            top_customers.append({
                "customer_id": row['Customer_ID'],
                "customer_name": row['Customer_Name'],
                "total_orders": int(row['total_orders']),
                "total_spend": float(row['total_spend']),
                "formatted_spend": format_currency(row['total_spend']),
                "avg_order_value": float(row['total_spend'] / row['total_orders']),
                "last_order_date": row['last_order_date'].strftime("%Y-%m-%d"),
                "segment": "Champions" if row['total_orders'] > 5 else "Loyal"
            })
            
        # Monthly new customers
        first_order = df.groupby('Customer_ID')['Order_Date'].min().reset_index()
        first_order['Month_Year'] = first_order['Order_Date'].dt.to_period('M')
        monthly_new = first_order.groupby('Month_Year').size().reset_index(name='value')
        monthly_new['label'] = monthly_new['Month_Year'].astype(str)
        monthly_new = monthly_new.tail(6)
        
        return CustomerAnalyticsResponse(
            kpis=[
                {"title": "Total Customers", "value": total_customers, "formatted_value": f"{total_customers:,}", "change": 0.0, "change_label": "total"},
                {"title": "Active This Month", "value": active_this_month, "formatted_value": f"{active_this_month:,}", "change": round(active_change, 1), "change_label": "vs last month"},
                {"title": "Customer LTV", "value": ltv, "formatted_value": format_currency(ltv), "change": 0.0, "change_label": "average"}
            ],
            monthly_new_customers=monthly_new[['label', 'value']].to_dict('records'),
            age_groups=age_counts.to_dict('records'),
            gender_split=gender_counts.to_dict('records'),
            top_customers=top_customers
        ), meta

    @staticmethod
    def get_product_analytics(filters: dict) -> tuple[ProductAnalyticsResponse, "MetaData"]:
        from app.services.filter_utils import FilterUtils
        from app.schemas.common import MetaData
        
        df_full = csv_repo.get_dataframe()
        if df_full is None:
            raise ValueError("Dataset not loaded.")
            
        total_records = len(df_full)
        df = FilterUtils.apply_filters(df_full, filters)
        meta = MetaData(filtered_records=len(df), total_records=total_records)
        
        if df.empty:
            return ProductAnalyticsResponse(top_products=[], category_revenue=[], monthly_units=[], sub_category_split=[]), meta
            
        # Top Products
        prod_grp = df.groupby(['Product_Name', 'Category', 'SubCategory']).agg(
            units_sold=('Quantity', 'sum'),
            revenue=('Sales', 'sum'),
            profit=('Profit', 'sum')
        ).reset_index().sort_values('revenue', ascending=False).head(10)
        
        top_products = []
        for _, row in prod_grp.iterrows():
            top_products.append({
                "product_name": row['Product_Name'],
                "category": row['Category'],
                "sub_category": row['SubCategory'],
                "units_sold": int(row['units_sold']),
                "revenue": float(row['revenue']),
                "formatted_revenue": format_currency(row['revenue']),
                "avg_rating": 4.5, # Mock as dataset doesn't have ratings
                "profit_margin": round((row['profit'] / row['revenue']) * 100, 1) if row['revenue'] else 0
            })
            
        # Category Revenue
        cat_grp = df.groupby('Category').agg(
            revenue=('Sales', 'sum'),
            units=('Quantity', 'sum'),
            profit=('Profit', 'sum')
        ).reset_index()
        
        category_revenue = []
        for _, row in cat_grp.iterrows():
            category_revenue.append({
                "category": row['Category'],
                "revenue": float(row['revenue']),
                "units": int(row['units']),
                "profit": float(row['profit']),
                "margin": round((row['profit'] / row['revenue']) * 100, 1) if row['revenue'] else 0
            })
            
        # Sub Category Split
        sub_grp = df.groupby('SubCategory')['Sales'].sum().reset_index()
        total_sales = sub_grp['Sales'].sum()
        sub_grp['value'] = (sub_grp['Sales'] / total_sales * 100).round(1)
        sub_grp.rename(columns={'SubCategory': 'label'}, inplace=True)
        
        # Monthly Units
        monthly = df.groupby(['Year', 'Month_Name']).agg({'Quantity': 'sum'}).reset_index()
        monthly['label'] = monthly['Month_Name']
        monthly.rename(columns={'Quantity': 'value'}, inplace=True)
        
        return ProductAnalyticsResponse(
            top_products=top_products,
            category_revenue=category_revenue,
            monthly_units=monthly.tail(6)[['label', 'value']].to_dict('records'),
            sub_category_split=sub_grp.sort_values('value', ascending=False).head(10)[['label', 'value']].to_dict('records')
        ), meta

    @staticmethod
    def get_regional_analytics(filters: dict) -> tuple[RegionalAnalyticsResponse, "MetaData"]:
        from app.services.filter_utils import FilterUtils
        from app.schemas.common import MetaData
        
        df_full = csv_repo.get_dataframe()
        if df_full is None:
            raise ValueError("Dataset not loaded.")
            
        total_records = len(df_full)
        df = FilterUtils.apply_filters(df_full, filters)
        meta = MetaData(filtered_records=len(df), total_records=total_records)
        
        if df.empty:
            return RegionalAnalyticsResponse(regions=[], state_breakdown=[], monthly_by_region=[]), meta
            
        # Regional metrics
        reg_grp = df.groupby('Region').agg(
            revenue=('Sales', 'sum'),
            orders=('Order_ID', 'count'),
            customers=('Customer_ID', 'nunique')
        ).reset_index()
        
        regions = []
        for _, row in reg_grp.iterrows():
            region_df = df[df['Region'] == row['Region']]
            top_state = region_df.groupby('State')['Sales'].sum().idxmax()
            top_city = region_df.groupby('City')['Sales'].sum().idxmax()
            
            regions.append({
                "region": row['Region'],
                "revenue": float(row['revenue']),
                "formatted_revenue": format_currency(row['revenue']),
                "orders": int(row['orders']),
                "customers": int(row['customers']),
                "growth": 0.0, # Placeholder
                "top_city": top_city,
                "top_state": top_state,
                "status": "Stable"
            })
            
        # State breakdown
        state_grp = df.groupby(['State', 'Region']).agg(
            revenue=('Sales', 'sum'),
            orders=('Order_ID', 'count')
        ).reset_index()
        state_grp.rename(columns={'State': 'state', 'Region': 'region'}, inplace=True)
        
        # Monthly by Region
        monthly_reg = df.groupby(['Year', 'Month', 'Month_Name', 'Region'])['Sales'].sum().unstack(fill_value=0).reset_index()
        monthly_reg['month'] = monthly_reg['Month_Name']
        monthly_data = monthly_reg.tail(6).to_dict('records')
        for m in monthly_data:
            # Drop Year, Month, Month_Name if present
            m.pop('Year', None)
            m.pop('Month', None)
            m.pop('Month_Name', None)
            
        return RegionalAnalyticsResponse(
            regions=regions,
            state_breakdown=state_grp.to_dict('records'),
            monthly_by_region=monthly_data
        ), meta
