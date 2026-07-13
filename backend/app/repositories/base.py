"""
Abstract base repository pattern.
"""
from abc import ABC, abstractmethod
import pandas as pd
from typing import Optional, List, Dict, Any


class BaseRepository(ABC):
    
    @abstractmethod
    def load_data(self) -> bool:
        """Load data from the underlying storage. Returns True if successful."""
        pass
    
    @abstractmethod
    def get_dataframe(self) -> Optional[pd.DataFrame]:
        """Return the complete dataset as a pandas DataFrame."""
        pass
    
    @abstractmethod
    def is_loaded(self) -> bool:
        """Check if data is currently loaded."""
        pass
