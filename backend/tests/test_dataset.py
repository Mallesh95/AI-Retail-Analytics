import pytest
import pandas as pd
from app.repositories.csv_repository import csv_repo

@pytest.fixture(scope="module", autouse=True)
def load_dataset():
    if not csv_repo.is_loaded():
        csv_repo.load_data()

def test_dataset_loads():
    df = csv_repo.get_dataframe()
    assert df is not None
    assert not df.empty

def test_dataset_columns():
    df = csv_repo.get_dataframe()
    required_columns = [
        "Order_ID", "Customer_ID", "Order_Date", "Sales", "Profit", 
        "Quantity", "Category", "Region"
    ]
    for col in required_columns:
        assert col in df.columns

def test_dataset_no_critical_missing_values():
    df = csv_repo.get_dataframe()
    assert df["Sales"].isnull().sum() == 0
    assert df["Order_Date"].isnull().sum() == 0
    assert df["Customer_ID"].isnull().sum() == 0

def test_dataset_has_sufficient_records():
    df = csv_repo.get_dataframe()
    assert len(df) >= 10000
