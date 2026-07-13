import React, { useState } from 'react';
import { useModelMetrics, predictSales } from '../../services/queries';
import { useNavigate } from 'react-router-dom';
import { PageHeader }   from '../../components/common/PageHeader';
import { SectionTitle } from '../../components/common/SectionTitle';
import { StatCard }     from '../../components/cards/StatCard';
import { Button }       from '../../components/ui/Button';
import { Brain, TrendingUp, Target, Activity, Play, Settings2, AlertTriangle } from 'lucide-react';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const SalesPrediction: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [predictedSales, setPredictedSales] = useState<string | null>(null);
  const navigate = useNavigate();
  
  const { data, isLoading, isError } = useModelMetrics();
  const API_HOST = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://127.0.0.1:8000';

  const handleRun = async () => {
    setRunning(true);
    try {
        const res: any = await predictSales({
            Year: 2026, Month: 1, Quarter: 'Q1', Season: 'Winter', 
            Category: 'Technology', Region: 'North', State: 'Delhi', 
            Quantity: 5, Discount: 0.1, Profit_Margin: 0.2, 
            Sales_Lag_1: 500, Sales_Lag_3: 1500, Rolling_3M_Avg: 1000, CLV: 5000 
        });
        setPredictedSales(res.formatted_sales);
    } catch (e) {
        // Ignored, handled by query
    } finally {
        setRunning(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertTriangle className="h-10 w-10 text-danger-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">Failed to load ML models</h2>
        <p className="text-text-muted mb-6">The Sales Predictor model might not be trained.</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  const metrics = data?.sales_predictor || {};

  const kpis = [
    { title: 'Test R² Score',  value: (metrics.R2_Score || 0).toFixed(4), changeLabel: 'accuracy', icon: Target,    variant: 'success' as const },
    { title: 'Test MAE',  value: `₹${(metrics.MAE || 0).toLocaleString('en-IN', {maximumFractionDigits: 0})}`, icon: Activity, variant: 'primary' as const },
    { title: 'Test RMSE',   value: `₹${(metrics.RMSE || 0).toLocaleString('en-IN', {maximumFractionDigits: 0})}`, icon: Brain,     variant: 'accent'  as const },
    { title: 'Test Sample Size', value: metrics.Test_Size || 0, icon: TrendingUp,  variant: 'warning' as const },
  ];

  const modelMetricsList = [
    { label: 'Algorithm',     value: 'Linear Regression' },
    { label: 'Features',      value: '14 core + encodings' },
    { label: 'Training Size', value: `${metrics.Train_Size || 0} records` },
    { label: 'Validation R²', value: (metrics.R2_Score || 0).toFixed(4) },
  ];

  return (
    <div className="page-container">
      <PageHeader
        title="Sales Prediction"
        subtitle="ML-powered revenue forecasting with Linear Regression"
        actions={
          <>
            <Button variant="outline" size="sm" iconLeft={<Settings2 className="h-3.5 w-3.5" />} onClick={() => navigate('/settings')}>Configure</Button>
            <Button size="sm" iconLeft={<Play className="h-3.5 w-3.5" />} loading={running} onClick={handleRun}>
              Run Sample Forecast
            </Button>
          </>
        }
      />

      {predictedSales && (
        <div className="bg-success-50 border border-success-200 rounded-lg p-4 mb-4 text-success-800 font-bold">
            Prediction Result: {predictedSales}
        </div>
      )}

      <div className="stats-grid-4">
        {kpis.map((k) => <StatCard key={k.title} {...k} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="glass-panel p-4 rounded-xl">
              <SectionTitle title="Actual vs Predicted" subtitle="Performance on chronological test split" />
              <img src={`${API_HOST}/visualizations/actual_vs_predicted.png`} className="w-full h-auto mt-2 rounded-lg" alt="Actual vs Predicted" />
          </div>
          <div className="glass-panel p-4 rounded-xl">
              <SectionTitle title="Residual Plot" subtitle="Error distribution" />
              <img src={`${API_HOST}/visualizations/residual_plot.png`} className="w-full h-auto mt-2 rounded-lg" alt="Residual Plot" />
          </div>
          <div className="glass-panel p-4 rounded-xl">
              <SectionTitle title="Feature Importance" subtitle="Linear Regression Coefficients" />
              <img src={`${API_HOST}/visualizations/feature_importance.png`} className="w-full h-auto mt-2 rounded-lg" alt="Feature Importance" />
          </div>
          <div className="glass-panel p-4 rounded-xl">
              <SectionTitle title="Prediction Error" subtitle="Histogram of residuals" />
              <img src={`${API_HOST}/visualizations/prediction_error_histogram.png`} className="w-full h-auto mt-2 rounded-lg" alt="Prediction Error Histogram" />
          </div>
      </div>

      <div className="section-grid-2 mt-6">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <SectionTitle title="Model Details" subtitle="Active model configuration and training info" />
          <div className="grid grid-cols-2 gap-3">
            {modelMetricsList.map((m) => (
              <div key={m.label} className="bg-slate-50/80 dark:bg-slate-800/50 rounded-xl px-3 py-2.5">
                <p className="text-xxs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">{m.label}</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
