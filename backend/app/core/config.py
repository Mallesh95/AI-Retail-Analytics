from pydantic_settings import BaseSettings
from pathlib import Path
from typing import Union

class Settings(BaseSettings):
    PORT: int = 8000
    HOST: str = "127.0.0.1"
    DEBUG: bool = True
    PROJECT_NAME: str = "AI-Powered Retail Purchase Analytics"
    
    # Path settings
    DATASET_PATH: str = "../dataset/processed/retail_dataset.csv"
    MODEL_DIR: str = "../models"
    
    class Config:
        env_file = str(Path(__file__).resolve().parent.parent.parent / ".env")
        env_file_encoding = "utf-8"

settings = Settings()
