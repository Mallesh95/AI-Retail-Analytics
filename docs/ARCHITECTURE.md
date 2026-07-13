# System Architecture

This document outlines the high-level architecture of the AI-Powered Retail Analytics dashboard.

## 1. High-Level System Architecture

```mermaid
graph TD
    Client[React Browser Client] -->|HTTP / REST| API[FastAPI Gateway]
    
    subgraph Backend [Backend Service]
        API --> Middleware[Rate Limiter & GZip]
        Middleware --> Router[API Routers]
        Router --> Service[Business Logic]
        Service --> ML[Machine Learning Pipeline]
        Service --> Repo[CSV Repository Singleton]
    end
    
    subgraph Storage [Data Storage]
        Repo -->|Loads| CSV[(Indian Retail Dataset.csv)]
        ML -->|Loads| Models[(.joblib Models)]
    end
```

## 2. Frontend Component Diagram

```mermaid
graph TD
    App[App.tsx] --> Providers[React Query & ThemeProvider]
    Providers --> Router[React Router]
    
    Router --> Layout[Main Layout]
    Layout --> Sidebar[Sidebar]
    Layout --> Pages[Lazy-Loaded Pages]
    
    Pages --> Dashboard[Dashboard]
    Pages --> Analytics[Analytics Pages]
    Pages --> ML_UI[ML Prediction Pages]
    
    Analytics --> API_Client[apiClient.ts]
    ML_UI --> API_Client
```

## 3. Machine Learning Pipeline

```mermaid
graph LR
    Raw[Raw CSV Data] --> Preprocess[Feature Engineering]
    Preprocess --> Split[Chronological Split]
    
    Split --> Train[Training Set]
    Split --> Test[Test Set]
    
    Train --> LR[Linear Regression Model]
    Train --> KMeans[K-Means Clustering Model]
    
    LR --> Eval[Evaluate MAE/RMSE/R2]
    KMeans --> Eval2[Evaluate Silhouette Score]
    
    Eval --> Serialize[Save .joblib]
    Eval2 --> Serialize
```

## 4. API Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Middleware
    participant Router
    participant Model

    Client->>Middleware: POST /predict-sales
    Middleware->>Middleware: Check Rate Limit & GZip
    Middleware->>Router: Forward Request
    Router->>Model: Invoke Predictor
    Model-->>Router: float (predicted value)
    Router-->>Middleware: JSON Response
    Middleware-->>Client: 200 OK (Compressed)
```
