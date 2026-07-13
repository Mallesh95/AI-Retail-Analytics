import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta
import os

NUM_ORDERS = 16000
START_DATE = datetime(2022, 1, 1)
END_DATE = datetime(2025, 12, 31)

REGIONS = {
    "North": {
        "Delhi": ["New Delhi"],
        "Punjab": ["Chandigarh", "Ludhiana", "Amritsar"],
        "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur"],
        "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Agra"]
    },
    "South": {
        "Karnataka": ["Bengaluru", "Mysuru", "Mangaluru"],
        "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai"],
        "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode"],
        "Telangana": ["Hyderabad", "Warangal"],
        "Andhra Pradesh": ["Visakhapatnam", "Vijayawada"]
    },
    "West": {
        "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik"],
        "Gujarat": ["Ahmedabad", "Surat", "Vadodara"]
    },
    "East": {
        "West Bengal": ["Kolkata", "Howrah", "Siliguri"],
        "Odisha": ["Bhubaneswar", "Cuttack"],
        "Bihar": ["Patna", "Gaya"],
        "Assam": ["Guwahati"]
    },
    "Central": {
        "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior"]
    }
}

CATEGORIES = {
    "Electronics": {
        "Mobiles": ["Samsung", "Apple", "Xiaomi", "OnePlus", "Vivo"],
        "Laptops": ["Dell", "HP", "Lenovo", "Asus", "Apple"],
        "Audio": ["Boat", "JBL", "Sony", "Noise"]
    },
    "Fashion": {
        "Men's Clothing": ["Puma", "Nike", "Allen Solly", "Peter England"],
        "Women's Clothing": ["Biba", "W", "FabIndia", "H&M"],
        "Footwear": ["Bata", "Woodland", "Nike", "Adidas"]
    },
    "Groceries": {
        "Staples": ["Tata Sampann", "Aashirvaad", "Fortune"],
        "Snacks": ["Haldiram's", "Lay's", "Britannia", "Parle"],
        "Beverages": ["Nescafe", "Taj Mahal", "Red Label", "Coca Cola"]
    },
    "Home Appliances": {
        "Kitchen": ["Prestige", "Pigeon", "Philips", "Wonderchef"],
        "Cleaning": ["Dyson", "Eureka Forbes", "Philips"]
    },
    "Furniture": {
        "Living Room": ["IKEA", "Pepperfry", "Wakefit"],
        "Bedroom": ["Wakefit", "Sleepwell", "IKEA"]
    },
    "Beauty": {
        "Skincare": ["Nivea", "Lakme", "Mamaearth", "Plum"],
        "Makeup": ["Lakme", "Maybelline", "MAC", "Sugar"]
    },
    "Sports": {
        "Equipment": ["Yonex", "Cosco", "Nivia"],
        "Apparel": ["Decathlon", "Puma", "Adidas"]
    }
}

FIRST_NAMES_MALE = ["Aarav", "Vihaan", "Aditya", "Sai", "Arjun", "Reyansh", "Aryan", "Krishna", "Ishaan", "Shaurya", "Rudra", "Om", "Kabir", "Dhruv", "Ansh", "Rahul", "Amit", "Vikram", "Sanjay", "Karan"]
FIRST_NAMES_FEMALE = ["Aadya", "Diya", "Ananya", "Saanvi", "Myra", "Kiara", "Prisha", "Riya", "Aarohi", "Avni", "Sara", "Kavya", "Isha", "Neha", "Pooja", "Sneha", "Kriti", "Shruti", "Meera", "Swati"]
SURNAMES = ["Sharma", "Patel", "Singh", "Kumar", "Das", "Kaur", "Gupta", "Joshi", "Yadav", "Reddy", "Nair", "Iyer", "Pillai", "Chauhan", "Rajput", "Verma", "Malhotra", "Mehta", "Bhat", "Rao"]

def generate_random_date(start, end):
    return start + timedelta(seconds=random.randint(0, int((end - start).total_seconds())))

def main():
    print("Generating raw retail dataset...")
    data = []
    
    # Generate ~2000 unique customers to simulate repeat purchases
    customers = []
    for i in range(2000):
        gender = random.choice(["Male", "Female"])
        first_name = random.choice(FIRST_NAMES_MALE) if gender == "Male" else random.choice(FIRST_NAMES_FEMALE)
        last_name = random.choice(SURNAMES)
        name = f"{first_name} {last_name}"
        age = random.randint(18, 65)
        
        region = random.choice(list(REGIONS.keys()))
        state = random.choice(list(REGIONS[region].keys()))
        city = random.choice(REGIONS[region][state])
        
        customers.append({
            "Customer_ID": f"CUST-{i+1000}",
            "Customer_Name": name,
            "Gender": gender,
            "Age": age,
            "Region": region,
            "State": state,
            "City": city
        })
    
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
        
        # Electronics generally bought in 1s
        if category == "Electronics" and unit_price > 10000:
            quantity = 1
            
        discount_perc = random.choice([0, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30])
        discount = round(unit_price * quantity * discount_perc, 2)
        sales = round((unit_price * quantity) - discount, 2)
        
        # Profit margins differ by category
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
        # Occasionally simulate a loss due to high discount
        if discount_perc > 0.20 and random.random() < 0.3:
            profit = -round(sales * 0.05, 2)
            
        payment_mode = random.choices(
            ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking", "Wallet"],
            weights=[40, 25, 15, 10, 5, 5], k=1
        )[0]
        
        order_status = random.choices(
            ["Completed", "Processing", "Cancelled"],
            weights=[85, 10, 5], k=1
        )[0]
        
        if order_status == "Completed":
            delivery_status = random.choices(["Delivered", "Returned"], weights=[95, 5], k=1)[0]
            delivery_days = random.randint(1, 7)
        elif order_status == "Cancelled":
            delivery_status = "Cancelled"
            delivery_days = 0
        else:
            delivery_status = "Pending"
            delivery_days = 0

        # Create row
        row = {
            "Order_ID": f"ORD-{20220000 + i}",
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
        data.append(row)
        
    df = pd.DataFrame(data)
    
    # Intentionally introduce some issues for the cleaning script
    # 1. Missing values
    print("Introducing anomalies...")
    missing_idx = np.random.choice(df.index, size=int(NUM_ORDERS * 0.01), replace=False)
    df.loc[missing_idx, "Age"] = np.nan
    
    missing_idx = np.random.choice(df.index, size=int(NUM_ORDERS * 0.01), replace=False)
    df.loc[missing_idx, "Gender"] = np.nan
    
    # 2. Duplicates
    duplicates = df.sample(n=int(NUM_ORDERS * 0.005))
    df = pd.concat([df, duplicates], ignore_index=True)
    
    # Shuffle
    df = df.sample(frac=1).reset_index(drop=True)
    
    # Save
    out_dir = "../raw"
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "raw_retail_data.csv")
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df)} rows. Saved to {out_path}")

if __name__ == "__main__":
    main()
