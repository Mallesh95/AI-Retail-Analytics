import pandas as pd
import numpy as np
import os
import json
import joblib
from pathlib import Path
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import LabelEncoder
import matplotlib.pyplot as plt
import seaborn as sns
import matplotlib

matplotlib.use('Agg')

class SalesPredictor:
    def __init__(self, model_dir: str = 'models/trained', metrics_dir: str = 'models/metrics'):
        self.model_dir = Path(model_dir)
        self.metrics_dir = Path(metrics_dir)
        self.model_path = self.model_dir / 'sales_predictor.joblib'
        self.metrics_path = self.metrics_dir / 'sales_metrics.json'
        self.model = None
        self.label_encoders = {}
        self.features = [
            'Year', 'Month', 'Quarter', 'Season', 'Category', 'Region', 
            'State', 'Quantity', 'Discount', 'Profit_Margin', 
            'Sales_Lag_1', 'Sales_Lag_3', 'Rolling_3M_Avg', 'CLV'
        ]
        
    def load_model(self) -> bool:
        if self.model_path.exists():
            data = joblib.load(self.model_path)
            self.model = data['model']
            self.label_encoders = data['encoders']
            return True
        return False
        
    def get_metrics(self) -> dict:
        if self.metrics_path.exists():
            with open(self.metrics_path, 'r') as f:
                return json.load(f)
        return {}

    def _prepare_data(self, df: pd.DataFrame):
        df = df.copy()
        
        # We need these columns to exist
        for col in self.features:
            if col not in df.columns:
                # Mock if missing
                if col == 'CLV': df['CLV'] = df['Sales'] * 5
                elif col == 'Profit_Margin': df['Profit_Margin'] = df['Profit'] / df['Sales']
                elif col == 'Sales_Lag_1': df['Sales_Lag_1'] = df['Sales']
                elif col == 'Sales_Lag_3': df['Sales_Lag_3'] = df['Sales']
                elif col == 'Rolling_3M_Avg': df['Rolling_3M_Avg'] = df['Sales']
                elif col == 'Quarter': df['Quarter'] = 'Q' + df['Order_Date'].dt.quarter.astype(str)
                elif col == 'Season': df['Season'] = 'Winter' # Mock fallback
                else: df[col] = 0
                
        # Drop rows with NaN in features or target
        subset_cols = self.features.copy()
        if 'Sales' in df.columns:
            subset_cols.append('Sales')
        df = df.dropna(subset=subset_cols)
        # Encode categorical variables
        categorical = ['Quarter', 'Season', 'Category', 'Region', 'State']
        for col in categorical:
            if col not in self.label_encoders:
                self.label_encoders[col] = LabelEncoder()
                df[col] = self.label_encoders[col].fit_transform(df[col].astype(str))
            else:
                # Handle unseen labels by assigning a default or using mapping
                df[col] = df[col].map(lambda s: s if s in self.label_encoders[col].classes_ else '<unknown>')
                # Let's just re-fit for simplicity since this is batch training
                self.label_encoders[col] = LabelEncoder()
                df[col] = self.label_encoders[col].fit_transform(df[col].astype(str))
                
        return df

    def train(self, df: pd.DataFrame, visualizations_dir: str = '../dataset/visualizations'):
        # Ensure directories exist
        self.model_dir.mkdir(parents=True, exist_ok=True)
        self.metrics_dir.mkdir(parents=True, exist_ok=True)
        Path(visualizations_dir).mkdir(parents=True, exist_ok=True)
        
        # Sort chronologically for train/test split
        if 'Order_Date' in df.columns:
            df = df.sort_values('Order_Date')
            
        prepared_df = self._prepare_data(df)
        
        X = prepared_df[self.features]
        y = prepared_df['Sales']
        
        # Chronological split (80/20)
        split_idx = int(len(X) * 0.8)
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]
        
        # Train Model
        self.model = LinearRegression()
        self.model.fit(X_train, y_train)
        
        # Predict
        y_pred = self.model.predict(X_test)
        
        # Metrics
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        r2 = r2_score(y_test, y_pred)
        
        metrics = {
            "MAE": float(mae),
            "RMSE": float(rmse),
            "R2_Score": float(r2),
            "Train_Size": len(X_train),
            "Test_Size": len(X_test),
            "Feature_Importance": dict(zip(self.features, [float(c) for c in self.model.coef_]))
        }
        
        with open(self.metrics_path, 'w') as f:
            json.dump(metrics, f, indent=4)
            
        # Save model
        joblib.dump({'model': self.model, 'encoders': self.label_encoders}, self.model_path)
        
        # Generate Visualizations
        self._generate_plots(y_test, y_pred, metrics['Feature_Importance'], visualizations_dir)
        
        return metrics
        
    def _generate_plots(self, y_test, y_pred, feature_importance, out_dir):
        # 1. Actual vs Predicted
        plt.figure(figsize=(10, 6))
        plt.scatter(y_test, y_pred, alpha=0.5, color='blue')
        plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], 'r--', lw=2)
        plt.xlabel('Actual Sales')
        plt.ylabel('Predicted Sales')
        plt.title('Actual vs Predicted Sales')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'actual_vs_predicted.png'))
        plt.close()
        
        # 2. Residual Plot
        residuals = y_test - y_pred
        plt.figure(figsize=(10, 6))
        plt.scatter(y_pred, residuals, alpha=0.5, color='purple')
        plt.axhline(y=0, color='r', linestyle='--')
        plt.xlabel('Predicted Sales')
        plt.ylabel('Residuals')
        plt.title('Residual Plot')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'residual_plot.png'))
        plt.close()
        
        # 3. Prediction Error Histogram
        plt.figure(figsize=(10, 6))
        sns.histplot(residuals, bins=50, kde=True, color='red')
        plt.xlabel('Prediction Error')
        plt.title('Prediction Error Histogram')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'prediction_error_histogram.png'))
        plt.close()
        
        # 4. Feature Importance
        plt.figure(figsize=(12, 6))
        sorted_fi = sorted(feature_importance.items(), key=lambda x: abs(x[1]), reverse=True)
        features = [x[0] for x in sorted_fi]
        importances = [abs(x[1]) for x in sorted_fi]
        sns.barplot(x=importances, y=features, palette='viridis')
        plt.title('Feature Importance (Absolute Coefficients)')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'feature_importance.png'))
        plt.close()

    def predict(self, input_data: dict) -> float:
        if not self.model:
            raise ValueError("Model not loaded.")
            
        df = pd.DataFrame([input_data])
        df = self._prepare_data(df)
        pred = self.model.predict(df[self.features])
        return float(pred[0])
