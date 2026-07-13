import logging
import time
from app.ml.sales_predictor import SalesPredictor
from app.ml.customer_segmenter import CustomerSegmenter
from app.repositories.csv_repository import csv_repo

logger = logging.getLogger("app.ml.manager")

class MLManager:
    def __init__(self):
        self.sales_predictor = SalesPredictor()
        self.customer_segmenter = CustomerSegmenter()
        self.is_initialized = False

    def initialize(self):
        """Load models or train them if they don't exist."""
        logger.info("Initializing ML models...")
        
        # Load or train Sales Predictor
        if not self.sales_predictor.load_model():
            logger.info("Sales Predictor model not found. Training...")
            df = csv_repo.get_dataframe()
            if df is not None:
                start = time.time()
                metrics = self.sales_predictor.train(df)
                logger.info(f"Sales Predictor trained in {time.time() - start:.2f}s. Metrics: R2={metrics.get('R2_Score')}")
            else:
                logger.warning("Dataset not loaded. Cannot train Sales Predictor.")
        else:
            logger.info("Sales Predictor model loaded successfully.")

        # Load or train Customer Segmenter
        if not self.customer_segmenter.load_model():
            logger.info("Customer Segmenter model not found. Training...")
            df = csv_repo.get_dataframe()
            if df is not None:
                start = time.time()
                metrics = self.customer_segmenter.train(df)
                logger.info(f"Customer Segmenter trained in {time.time() - start:.2f}s. Silhouette={metrics.get('Silhouette_Score')}")
            else:
                logger.warning("Dataset not loaded. Cannot train Customer Segmenter.")
        else:
            logger.info("Customer Segmenter model loaded successfully.")
            
        self.is_initialized = True

    def retrain_models(self) -> dict:
        """Force retrain all models."""
        df = csv_repo.get_dataframe()
        if df is None:
            raise ValueError("Dataset not loaded. Cannot retrain models.")
            
        logger.info("Retraining ML models...")
        
        start = time.time()
        sales_metrics = self.sales_predictor.train(df)
        sales_time = time.time() - start
        
        start = time.time()
        clustering_metrics = self.customer_segmenter.train(df)
        clustering_time = time.time() - start
        
        return {
            "sales_predictor": {
                "training_time_seconds": round(sales_time, 2),
                "metrics": sales_metrics
            },
            "customer_segmenter": {
                "training_time_seconds": round(clustering_time, 2),
                "metrics": clustering_metrics
            }
        }
        
    def get_metrics(self) -> dict:
        return {
            "sales_predictor": self.sales_predictor.get_metrics(),
            "customer_segmenter": self.customer_segmenter.get_metrics()
        }

# Global singleton
ml_manager = MLManager()
