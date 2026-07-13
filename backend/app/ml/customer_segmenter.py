import pandas as pd
import numpy as np
import os
import json
import joblib
from pathlib import Path
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
import matplotlib.pyplot as plt
import seaborn as sns
import matplotlib

matplotlib.use('Agg')

class CustomerSegmenter:
    def __init__(self, model_dir: str = 'models/trained', metrics_dir: str = 'models/metrics'):
        self.model_dir = Path(model_dir)
        self.metrics_dir = Path(metrics_dir)
        self.model_path = self.model_dir / 'customer_segmenter.joblib'
        self.metrics_path = self.metrics_dir / 'clustering_metrics.json'
        self.model = None
        self.scaler = None
        self.features = ['Recency', 'Frequency', 'Monetary', 'CLV', 'Average_Order_Value', 'Order_Count']
        self.cluster_names = {
            0: 'Champions',
            1: 'Loyal Customers',
            2: 'Potential Loyalists',
            3: 'At Risk',
            4: 'Hibernating'
        }
        
    def load_model(self) -> bool:
        if self.model_path.exists():
            data = joblib.load(self.model_path)
            self.model = data['model']
            self.scaler = data['scaler']
            self.cluster_names = data.get('cluster_names', self.cluster_names)
            return True
        return False
        
    def get_metrics(self) -> dict:
        if self.metrics_path.exists():
            with open(self.metrics_path, 'r') as f:
                return json.load(f)
        return {}

    def _prepare_data(self, df: pd.DataFrame):
        # We need to aggregate by Customer_ID
        if 'Customer_ID' not in df.columns:
            raise ValueError("Customer_ID column is required for segmentation.")
            
        current_date = pd.to_datetime(df['Order_Date']).max()
        
        # Calculate RFM if not exists
        cust_df = df.groupby('Customer_ID').agg(
            Recency=('Order_Date', lambda x: (current_date - pd.to_datetime(x).max()).days),
            Frequency=('Order_ID', 'nunique'),
            Monetary=('Sales', 'sum'),
            Order_Count=('Order_ID', 'count')
        ).reset_index()
        
        cust_df['Average_Order_Value'] = cust_df['Monetary'] / cust_df['Frequency']
        
        # Merge CLV if exists in original df, else mock
        if 'CLV' in df.columns:
            clv = df.drop_duplicates('Customer_ID')[['Customer_ID', 'CLV']]
            cust_df = cust_df.merge(clv, on='Customer_ID', how='left')
        else:
            cust_df['CLV'] = cust_df['Monetary'] * 1.5 # Mock proxy
            
        cust_df = cust_df.dropna(subset=self.features)
        return cust_df

    def train(self, df: pd.DataFrame, visualizations_dir: str = '../dataset/visualizations'):
        # Ensure directories exist
        self.model_dir.mkdir(parents=True, exist_ok=True)
        self.metrics_dir.mkdir(parents=True, exist_ok=True)
        Path(visualizations_dir).mkdir(parents=True, exist_ok=True)
        
        cust_df = self._prepare_data(df)
        X = cust_df[self.features]
        
        # Normalize
        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)
        
        # Determine optimal K (We know we want 5 clusters from requirements, but we compute elbow/silhouette anyway)
        max_k = 10
        inertias = []
        silhouettes = []
        
        # Compute for K=2..10 for plots
        for k in range(2, max_k + 1):
            km = KMeans(n_clusters=k, random_state=42, n_init=10)
            km.fit(X_scaled)
            inertias.append(km.inertia_)
            silhouettes.append(silhouette_score(X_scaled, km.labels_))
            
        # Train final model with K=5
        k_optimal = 5
        self.model = KMeans(n_clusters=k_optimal, random_state=42, n_init=10)
        labels = self.model.fit_predict(X_scaled)
        
        cust_df['Cluster'] = labels
        
        # Map cluster names logically based on Monetary and Recency
        # High Monetary, Low Recency -> Champions
        cluster_means = cust_df.groupby('Cluster')[['Recency', 'Monetary']].mean()
        # Sort by Monetary descending
        sorted_clusters = cluster_means.sort_values('Monetary', ascending=False).index
        self.cluster_names = {
            sorted_clusters[0]: 'Champions',
            sorted_clusters[1]: 'Loyal Customers',
            sorted_clusters[2]: 'Potential Loyalists',
            sorted_clusters[3]: 'At Risk',
            sorted_clusters[4]: 'Hibernating'
        }
        
        # Metrics
        silhouette_avg = float(silhouette_score(X_scaled, labels))
        inertia = float(self.model.inertia_)
        
        # Cluster centers (unscaled)
        centers_scaled = self.model.cluster_centers_
        centers_unscaled = self.scaler.inverse_transform(centers_scaled)
        
        cluster_metrics = {}
        for i in range(k_optimal):
            cluster_metrics[self.cluster_names[i]] = dict(zip(self.features, [float(c) for c in centers_unscaled[i]]))
        
        metrics = {
            "Optimal_K": k_optimal,
            "Silhouette_Score": silhouette_avg,
            "Inertia": inertia,
            "Total_Customers": len(X),
            "Cluster_Centers": cluster_metrics,
            "Cluster_Distribution": {self.cluster_names[k]: int(v) for k, v in cust_df['Cluster'].value_counts().to_dict().items()}
        }
        
        with open(self.metrics_path, 'w') as f:
            json.dump(metrics, f, indent=4)
            
        # Save model
        joblib.dump({
            'model': self.model, 
            'scaler': self.scaler,
            'cluster_names': self.cluster_names
        }, self.model_path)
        
        # Generate Visualizations
        self._generate_plots(range(2, max_k + 1), inertias, silhouettes, X_scaled, labels, cust_df, visualizations_dir)
        
        return metrics
        
    def _generate_plots(self, k_range, inertias, silhouettes, X_scaled, labels, cust_df, out_dir):
        # 1. Elbow Curve
        plt.figure(figsize=(10, 6))
        plt.plot(k_range, inertias, marker='o', color='blue')
        plt.xlabel('Number of clusters (k)')
        plt.ylabel('Inertia')
        plt.title('Elbow Method For Optimal k')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'elbow_curve.png'))
        plt.close()
        
        # 2. Silhouette Plot
        plt.figure(figsize=(10, 6))
        plt.plot(k_range, silhouettes, marker='o', color='green')
        plt.xlabel('Number of clusters (k)')
        plt.ylabel('Silhouette Score')
        plt.title('Silhouette Score For Optimal k')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'silhouette_plot.png'))
        plt.close()
        
        # 3. Cluster Scatter Plot (PCA 2D if features > 2)
        from sklearn.decomposition import PCA
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X_scaled)
        plt.figure(figsize=(10, 8))
        
        # Map labels to names
        named_labels = [self.cluster_names[l] for l in labels]
        sns.scatterplot(x=X_pca[:, 0], y=X_pca[:, 1], hue=named_labels, palette='tab10', alpha=0.6)
        plt.title('Customer Segments (PCA Projection)')
        plt.xlabel('PCA Component 1')
        plt.ylabel('PCA Component 2')
        plt.legend(title='Segment', bbox_to_anchor=(1.05, 1), loc='upper left')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'cluster_scatter_plot.png'))
        plt.close()
        
        # 4. Feature Correlation inside clustering
        plt.figure(figsize=(8, 6))
        sns.heatmap(cust_df[self.features].corr(), annot=True, cmap='coolwarm', fmt=".2f")
        plt.title('RFM Feature Correlation')
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, 'feature_correlation.png'))
        plt.close()

    def predict(self, input_data: dict) -> dict:
        if not self.model or not self.scaler:
            raise ValueError("Model not loaded.")
            
        df = pd.DataFrame([input_data])
        # Ensure all features exist
        for f in self.features:
            if f not in df.columns:
                df[f] = 0
                
        X_scaled = self.scaler.transform(df[self.features])
        cluster_id = self.model.predict(X_scaled)[0]
        
        return {
            "cluster_id": int(cluster_id),
            "segment_name": self.cluster_names[cluster_id]
        }
