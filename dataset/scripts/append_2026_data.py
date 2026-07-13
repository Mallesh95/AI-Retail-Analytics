import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta
import os
from generate_data import CATEGORIES, REGIONS

START_DATE = datetime(2026, 1, 1)
END_DATE = datetime(2026, 6, 30)
NUM_ORDERS = 2000

def generate_random_date(start, end):
    return start + timedelta(seconds=random.randint(0, int((end - start).total_seconds())))

def main():
    raw_path = '../raw/raw_retail_data.csv'
    if not os.path.exists(raw_path):
        print(f"Error: {raw_path} not found. Run generate_data.py first.")
        return
        
    print("Loading existing raw data...")
    df_existing = pd.read_csv(raw_path)
    
    # Extract unique customers to simulate repeat purchases
    customers_df = df_existing[['Customer_ID', 'Customer_Name', 'Gender', 'Age', 'Region', 'State', 'City']].drop_duplicates()
    customers = customers_df.to_dict('records')
    
    # Find max order ID to continue sequence
    # Order_ID format: ORD-20220000
    try:
        last_ord_id = df_existing['Order_ID'].str.split('-').str[1].astype(int).max()
    except Exception:
        last_ord_id = 20220000 + len(df_existing)
        
    print(f"Generating {NUM_ORDERS} new orders for 2026...")
    new_data = []
    
    for i in range(NUM_ORDERS):
        customer = random.choice(customers)
        order_date = generate_random_date(START_DATE, END_DATE)
        
        category = random.choice(list(CATEGORIES.keys()))
        sub_category = random.choice(list(CATEGORIES[category].keys()))
        brand = random.choice(CATEGORIES[category][sub_category])
        product_name = f"{brand} {sub_category} {random.randint(100, 999)}"
        
        # Pricing logic
        base_prices = {
            "Electronics": (1000, 150000),
            "Fashion": (500, 5000),
            "Groceries": (50, 1500),
            "Home Appliances": (2000, 30000),
            "Furniture": (3000, 50000),
            "Beauty": (200, 3000),
            "Sports": (300, 10000)
        }
        
        unit_price = round(random.uniform(*base_prices[category]), 2)
        quantity = random.randint(1, 5)
        
        if category == "Electronics" and unit_price > 10000:
            quantity = 1
            
        discount_perc = random.choice([0, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30])
        discount = round(unit_price * quantity * discount_perc, 2)
        sales = round((unit_price * quantity) - discount, 2)
        
        margins = {
            "Electronics": random.uniform(0.05, 0.15),
            "Fashion": random.uniform(0.30, 0.60),
            "Groceries": random.uniform(0.05, 0.20),
            "Home Appliances": random.uniform(0.15, 0.35),
            "Furniture": random.uniform(0.25, 0.50),
            "Beauty": random.uniform(0.40, 0.70),
            "Sports": random.uniform(0.20, 0.40)
        }
        
        profit = round(sales * margins[category], 2)
        if discount_perc > 0.20 and random.random() < 0.3:
            profit = -round(sales * 0.05, 2)
            
        payment_mode = random.choices(
            ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking", "Wallet"],
            weights=[40, 25, 15, 10, 5, 5], k=1
        )[0]
        
        order_status = random.choices(["Completed", "Processing", "Cancelled"], weights=[85, 10, 5], k=1)[0]
        
        if order_status == "Completed":
            delivery_status = random.choices(["Delivered", "Returned"], weights=[95, 5], k=1)[0]
            delivery_days = random.randint(1, 7)
        elif order_status == "Cancelled":
            delivery_status = "Cancelled"
            delivery_days = 0
        else:
            delivery_status = "Pending"
            delivery_days = 0

        last_ord_id += 1
        row = {
            "Order_ID": f"ORD-{last_ord_id}",
            "Order_Date": order_date.strftime("%Y-%m-%d %H:%M:%S"),
            "Customer_ID": customer["Customer_ID"],
            "Customer_Name": customer["Customer_Name"],
            "Gender": customer["Gender"],
            "Age": customer["Age"],
            "Region": customer["Region"],
            "State": customer["State"],
            "City": customer["City"],
            "Category": category,
            "SubCategory": sub_category,
            "Brand": brand,
            "Product_Name": product_name,
            "Quantity": quantity,
            "Unit_Price": unit_price,
            "Discount": discount,
            "Sales": sales,
            "Profit": profit,
            "Payment_Mode": payment_mode,
            "Delivery_Days": delivery_days,
            "Order_Status": order_status,
            "Delivery_Status": delivery_status
        }
        new_data.append(row)
        
    df_new = pd.DataFrame(new_data)
    
    # Introduce anomalies
    print("Introducing anomalies to new data...")
    missing_idx = np.random.choice(df_new.index, size=int(NUM_ORDERS * 0.01), replace=False)
    df_new.loc[missing_idx, "Age"] = np.nan
    
    missing_idx = np.random.choice(df_new.index, size=int(NUM_ORDERS * 0.01), replace=False)
    df_new.loc[missing_idx, "Gender"] = np.nan
    
    duplicates = df_new.sample(n=int(NUM_ORDERS * 0.005))
    df_new = pd.concat([df_new, duplicates], ignore_index=True)
    
    # Combine with existing
    df_combined = pd.concat([df_existing, df_new], ignore_index=True)
    
    # Overwrite raw data
    df_combined.to_csv(raw_path, index=False)
    print(f"Successfully appended {len(df_new)} rows for 2026. Total rows: {len(df_combined)}.")

if __name__ == "__main__":
    main()
