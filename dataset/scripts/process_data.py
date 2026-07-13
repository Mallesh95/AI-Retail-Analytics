import pandas as pd
import numpy as np
import os
import json

def load_data(filepath):
    print("Loading raw data...")
    return pd.read_csv(filepath)

def clean_data(df):
    print("Cleaning data...")
    initial_rows = len(df)
    
    # 1. Remove duplicates
    df = df.drop_duplicates()
    print(f"Dropped {initial_rows - len(df)} duplicate rows.")
    
    # 2. Handle missing values
    missing_age = df['Age'].isnull().sum()
    if missing_age > 0:
        median_age = df['Age'].median()
        df['Age'] = df['Age'].fillna(median_age)
        print(f"Filled {missing_age} missing Age values with median ({median_age}).")
        
    missing_gender = df['Gender'].isnull().sum()
    if missing_gender > 0:
        mode_gender = df['Gender'].mode()[0]
        df['Gender'] = df['Gender'].fillna(mode_gender)
        print(f"Filled {missing_gender} missing Gender values with mode ({mode_gender}).")
        
    return df

def feature_engineering(df):
    print("Engineering features...")
    
    # Date Features
    df['Order_Date'] = pd.to_datetime(df['Order_Date'])
    df['Year'] = df['Order_Date'].dt.year
    df['Month'] = df['Order_Date'].dt.month
    df['Month_Name'] = df['Order_Date'].dt.strftime('%b')
    df['Quarter'] = 'Q' + df['Order_Date'].dt.quarter.astype(str)
    df['Weekday'] = df['Order_Date'].dt.day_name()
    
    # Season mapping
    month_to_season = {
        1: 'Winter', 2: 'Winter', 3: 'Summer',
        4: 'Summer', 5: 'Summer', 6: 'Monsoon',
        7: 'Monsoon', 8: 'Monsoon', 9: 'Autumn',
        10: 'Autumn', 11: 'Winter', 12: 'Winter'
    }
    df['Season'] = df['Month'].map(month_to_season)
    
    # Financial Features
    df['Profit_Margin'] = (df['Profit'] / df['Sales']).round(4)
    df['Discount_Percentage'] = (df['Discount'] / (df['Sales'] + df['Discount'])).round(4)
    
    # RFM Metrics per Customer
    print("Calculating RFM metrics...")
    current_date = df['Order_Date'].max()
    
    rfm = df.groupby('Customer_ID').agg({
        'Order_Date': lambda x: (current_date - x.max()).days, # Recency
        'Order_ID': 'count',                                   # Frequency
        'Sales': 'sum'                                         # Monetary
    }).reset_index()
    
    rfm.rename(columns={
        'Order_Date': 'Recency_Days',
        'Order_ID': 'Frequency_Orders',
        'Sales': 'Monetary_Value'
    }, inplace=True)
    
    # Calculate Customer Lifetime Value (CLV)
    # Simple CLV proxy = Monetary_Value
    rfm['CLV'] = rfm['Monetary_Value']
    
    # Merge back to df
    df = df.merge(rfm, on='Customer_ID', how='left')
    
    # Lag Features for Sales Prediction (Aggregated by month/category)
    # This creates a monthly summary dataset suitable for ML
    print("Generating rolling monthly sales features...")
    monthly_sales = df.groupby(['Year', 'Month', 'Category'])['Sales'].sum().reset_index()
    monthly_sales = monthly_sales.sort_values(by=['Category', 'Year', 'Month'])
    monthly_sales['Sales_Lag_1'] = monthly_sales.groupby('Category')['Sales'].shift(1)
    monthly_sales['Sales_Lag_3'] = monthly_sales.groupby('Category')['Sales'].shift(3)
    monthly_sales['Rolling_3M_Avg'] = monthly_sales.groupby('Category')['Sales'].transform(lambda x: x.rolling(window=3, min_periods=1).mean())
    
    # Save the ML-ready dataset
    os.makedirs('../processed', exist_ok=True)
    monthly_sales.to_csv('../processed/monthly_sales_ml.csv', index=False)
    
    return df

def generate_validation_report(df, out_path):
    print("Generating Validation Report...")
    report = {
        "dataset_statistics": {
            "total_rows": len(df),
            "total_columns": len(df.columns),
            "date_range": {
                "start": df['Order_Date'].min().strftime('%Y-%m-%d'),
                "end": df['Order_Date'].max().strftime('%Y-%m-%d')
            }
        },
        "missing_values": df.isnull().sum().to_dict(),
        "summary_statistics": {
            "sales": {
                "mean": float(df['Sales'].mean()),
                "min": float(df['Sales'].min()),
                "max": float(df['Sales'].max()),
                "sum": float(df['Sales'].sum())
            },
            "profit": {
                "mean": float(df['Profit'].mean()),
                "min": float(df['Profit'].min()),
                "max": float(df['Profit'].max()),
                "sum": float(df['Profit'].sum())
            }
        },
        "top_categories": df['Category'].value_counts().to_dict(),
        "top_regions": df['Region'].value_counts().to_dict()
    }
    
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'w') as f:
        json.dump(report, f, indent=4)
    print(f"Report saved to {out_path}")
    return report

def generate_markdown_report(report_data, out_path):
    md_content = f"""# Data Quality Report
    
## Dataset Overview
- **Total Rows**: {report_data['dataset_statistics']['total_rows']:,}
- **Total Columns**: {report_data['dataset_statistics']['total_columns']}
- **Date Range**: {report_data['dataset_statistics']['date_range']['start']} to {report_data['dataset_statistics']['date_range']['end']}

## Missing Values
*All missing values have been imputed.*
```json
{json.dumps(report_data['missing_values'], indent=2)}
```

## Summary Statistics
- **Total Revenue**: ₹{report_data['summary_statistics']['sales']['sum']:,.2f}
- **Total Profit**: ₹{report_data['summary_statistics']['profit']['sum']:,.2f}
- **Average Order Value**: ₹{report_data['summary_statistics']['sales']['mean']:,.2f}

## Distribution by Region
"""
    for region, count in report_data['top_regions'].items():
        md_content += f"- **{region}**: {count:,} orders\n"
        
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(md_content)

def generate_visualizations(df, out_dir):
    print("Generating visualizations...")
    import matplotlib.pyplot as plt
    import seaborn as sns
    import matplotlib
    matplotlib.use('Agg')
    
    os.makedirs(out_dir, exist_ok=True)
    
    # 1. Correlation Heatmap
    plt.figure(figsize=(10, 8))
    numeric_df = df.select_dtypes(include=[np.number])
    sns.heatmap(numeric_df.corr(), annot=True, cmap='coolwarm', fmt=".2f")
    plt.title('Correlation Heatmap')
    plt.tight_layout()
    plt.savefig(os.path.join(out_dir, 'correlation_heatmap.png'))
    plt.close()
    
    # 2. Sales Distribution
    plt.figure(figsize=(10, 6))
    sns.histplot(df['Sales'], bins=50, kde=True, color='blue')
    plt.title('Sales Distribution')
    plt.tight_layout()
    plt.savefig(os.path.join(out_dir, 'sales_distribution.png'))
    plt.close()
    
    # 3. Profit Distribution
    plt.figure(figsize=(10, 6))
    sns.histplot(df['Profit'], bins=50, kde=True, color='green')
    plt.title('Profit Distribution')
    plt.tight_layout()
    plt.savefig(os.path.join(out_dir, 'profit_distribution.png'))
    plt.close()
    
    # 4. Monthly Sales Trend
    plt.figure(figsize=(12, 6))
    monthly_sales = df.groupby(df['Order_Date'].dt.to_period('M'))['Sales'].sum()
    monthly_sales.plot(kind='line', marker='o', color='purple')
    plt.title('Monthly Sales Trend')
    plt.xlabel('Month')
    plt.ylabel('Total Sales')
    plt.tight_layout()
    plt.savefig(os.path.join(out_dir, 'monthly_sales_trend.png'))
    plt.close()
    
    # 5. Category Distribution
    plt.figure(figsize=(10, 6))
    sns.countplot(data=df, y='Category', order=df['Category'].value_counts().index, palette='viridis')
    plt.title('Category Distribution')
    plt.tight_layout()
    plt.savefig(os.path.join(out_dir, 'category_distribution.png'))
    plt.close()
    
    # 6. Customer Segment Distribution
    # For simplicity here, just bucket by Recency
    plt.figure(figsize=(8, 8))
    segment_counts = df.drop_duplicates('Customer_ID').copy()
    segment_counts['Segment'] = pd.qcut(segment_counts['Recency_Days'], 4, labels=['Champions', 'Loyal', 'At Risk', 'Lost'])
    segment_counts['Segment'].value_counts().plot.pie(autopct='%1.1f%%', colors=sns.color_palette("pastel"))
    plt.title('Customer Segment Distribution')
    plt.ylabel('')
    plt.savefig(os.path.join(out_dir, 'customer_segment_distribution.png'))
    plt.close()

def main():
    raw_path = '../raw/raw_retail_data.csv'
    df = load_data(raw_path)
    
    df = clean_data(df)
    df = feature_engineering(df)
    
    generate_visualizations(df, '../visualizations')
    
    # Save Processed
    processed_dir = '../processed'
    os.makedirs(processed_dir, exist_ok=True)
    processed_path = os.path.join(processed_dir, 'retail_dataset.csv')
    df.to_csv(processed_path, index=False)
    print(f"Processed dataset saved to {processed_path}")
    
    # Save Exports
    exports_dir = '../exports'
    os.makedirs(exports_dir, exist_ok=True)
    
    # Excel format (sample due to size, or full if < 1m rows)
    excel_path = os.path.join(exports_dir, 'retail_dataset.xlsx')
    df.to_excel(excel_path, index=False, engine='openpyxl')
    print(f"Excel export saved to {excel_path}")
    
    # JSON format
    json_path = os.path.join(exports_dir, 'retail_dataset.json')
    df.to_json(json_path, orient='records', date_format='iso')
    print(f"JSON export saved to {json_path}")
    
    # Generate Reports
    reports_dir = '../reports'
    os.makedirs(reports_dir, exist_ok=True)
    report_data = generate_validation_report(df, os.path.join(reports_dir, 'data_quality_report.json'))
    generate_markdown_report(report_data, os.path.join(reports_dir, 'data_quality_report.md'))
    
    print("Phase 4 Dataset Engineering Complete!")

if __name__ == "__main__":
    main()
