from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
from app.repositories.csv_repository import csv_repo
from app.ml.ml_manager import ml_manager

router = APIRouter()

class SystemStatus(BaseModel):
    backend_status: str
    dataset_status: str
    ml_status: str
    last_updated: str

@router.get("/status", response_model=SystemStatus)
def get_system_status():
    df = csv_repo.get_dataframe()
    dataset_status = f"Loaded ({len(df):,} records)" if df is not None else "Not Loaded"
    
    ml_status = "Models Trained & Active" if ml_manager.is_initialized else "Initializing..."
    
    return SystemStatus(
        backend_status="Online",
        dataset_status=dataset_status,
        ml_status=ml_status,
        last_updated=datetime.now().isoformat()
    )
