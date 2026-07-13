"""
CSV Repository implementation.
Loads the dataset into a pandas DataFrame in memory.
Provides graceful fallback for Phase 3 where data doesn't exist yet.
"""
import pandas as pd
from pathlib import Path
import logging
from typing import Optional

from .base import BaseRepository
from app.core.config import settings

logger = logging.getLogger("app.repositories.csv")


class CsvRepository(BaseRepository):
    def __init__(self, file_path: str = settings.DATASET_PATH):
        self.file_path = Path(file_path).resolve()
        self._df: Optional[pd.DataFrame] = None
        self._is_loaded: bool = False

    def load_data(self) -> bool:
        """
        Attempts to load the CSV file. 
        If it doesn't exist, logs a warning but doesn't crash (Phase 3 fallback).
        """
        if not self.file_path.exists():
            from app.core.exceptions import DatasetNotFoundError
            logger.error(f"Dataset not found at {self.file_path}. Cannot proceed without dataset.")
            self._is_loaded = False
            raise DatasetNotFoundError(path=str(self.file_path))

        try:
            # Optimize pandas loading
            self._df = pd.read_csv(self.file_path)
            
            # Basic preprocessing/type casting could go here
            if 'Order_Date' in self._df.columns:
                self._df['Order_Date'] = pd.to_datetime(self._df['Order_Date'])
                
            self._is_loaded = True
            logger.info(f"Successfully loaded dataset with {len(self._df)} records.")
            return True
        except Exception as e:
            logger.error(f"Failed to load dataset: {str(e)}")
            self._is_loaded = False
            return False

    def get_dataframe(self) -> Optional[pd.DataFrame]:
        return self._df
        
    def is_loaded(self) -> bool:
        return self._is_loaded

# Global singleton instance
csv_repo = CsvRepository()
