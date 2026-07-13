import pandas as pd
from typing import Dict, Any

class FilterUtils:
    @staticmethod
    def apply_filters(df: pd.DataFrame, filters: Dict[str, Any]) -> pd.DataFrame:
        """
        Applies a dictionary of filters to the dataset DataFrame.
        Supports text search, date ranges, and exact matches.
        """
        if df is None or df.empty:
            return df
            
        # Initialize an all-True mask
        mask = pd.Series(True, index=df.index)
        
        # 1. Text Search (matches Customer Name, Order ID, Product Name)
        search = filters.get('search')
        if search:
            s = str(search).lower()
            search_mask = (
                df['Customer_Name'].str.lower().str.contains(s, na=False) |
                df['Order_ID'].astype(str).str.lower().str.contains(s, na=False) |
                df['Product_Name'].str.lower().str.contains(s, na=False)
            )
            mask &= search_mask
            
        # 2. Date Range
        start_date = filters.get('start_date')
        if start_date:
            mask &= (df['Order_Date'] >= pd.to_datetime(start_date))
            
        end_date = filters.get('end_date')
        if end_date:
            mask &= (df['Order_Date'] <= pd.to_datetime(end_date))
            
        # 3. Exact Category Matches
        exact_fields = {
            'region': 'Region',
            'state': 'State',
            'city': 'City',
            'category': 'Category',
            'subcategory': 'SubCategory',
            'status': 'Order_Status'
        }
        
        for filter_key, col_name in exact_fields.items():
            val = filters.get(filter_key)
            if val:
                # Support multiple comma-separated values or single value
                if isinstance(val, str) and ',' in val:
                    vals = [v.strip() for v in val.split(',')]
                    mask &= df[col_name].isin(vals)
                else:
                    mask &= (df[col_name] == val)
                    
        return df[mask]
