"""
Application configuration management using pydantic-settings.
Reads from environment variables and .env file automatically.
"""
from pydantic_settings import BaseSettings
from pathlib import Path
from typing import List


class Settings(BaseSettings):
    # ── Server ─────────────────────────────────────────────────────────────
    PORT: int = 8000
    HOST: str = "127.0.0.1"
    DEBUG: bool = True
    APP_VERSION: str = "1.0.0"
    PROJECT_NAME: str = "AI-Powered Retail Purchase Analytics"

    # ── API ────────────────────────────────────────────────────────────────
    API_V1_PREFIX: str = "/api/v1"

    # ── CORS ───────────────────────────────────────────────────────────────
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175"
    ]

    # ── Data ───────────────────────────────────────────────────────────────
    DATASET_PATH: str = "../dataset/processed/retail_dataset.csv"
    MODEL_DIR: str = "../models"

    # ── Logging ────────────────────────────────────────────────────────────
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/api.log"

    class Config:
        env_file = str(Path(__file__).resolve().parent.parent.parent / ".env")
        env_file_encoding = "utf-8"
        # Allow extra fields from .env without crashing
        extra = "ignore"


settings = Settings()
