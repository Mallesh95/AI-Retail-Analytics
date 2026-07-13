import { useQuery, QueryClient } from '@tanstack/react-query';
import { api } from './apiClient';
import type { FilterState } from '../contexts/FilterContext';

// Dashboard
export const useDashboardSummary = (filters?: FilterState) => {
  return useQuery({
    queryKey: ['dashboardSummary', filters],
    queryFn: () => api.get('/dashboard', { params: filters }),
  });
};

// Customer Analytics
export const useCustomerAnalytics = (filters?: FilterState) => {
  return useQuery({
    queryKey: ['customerAnalytics', filters],
    queryFn: () => api.get('/analytics/customers', { params: filters }),
  });
};

// Product Analytics
export const useProductAnalytics = (filters?: FilterState) => {
  return useQuery({
    queryKey: ['productAnalytics', filters],
    queryFn: () => api.get('/analytics/products', { params: filters }),
  });
};

// Regional Analytics
export const useRegionalAnalytics = (filters?: FilterState) => {
  return useQuery({
    queryKey: ['regionalAnalytics', filters],
    queryFn: () => api.get('/analytics/regions', { params: filters }),
  });
};

// Business Insights
export const useBusinessInsights = (filters?: FilterState) => {
  return useQuery({
    queryKey: ['businessInsights', filters],
    queryFn: () => api.get('/insights', { params: filters }),
  });
};

// Filter Options
export const useFilterOptions = () => {
  return useQuery({
    queryKey: ['filterOptions'],
    queryFn: () => api.get('/filters/options'),
    staleTime: 60 * 60 * 1000, // 1 hour
  });
};

// Sales Prediction
export const useSalesPrediction = () => {
  return useQuery({
    queryKey: ['salesPrediction'],
    queryFn: () => api.post('/predict-sales', { 
        Year: 2026, Month: 1, Quarter: 'Q1', Season: 'Winter', 
        Category: 'Technology', Region: 'North', State: 'Delhi', 
        Quantity: 5, Discount: 0.1, Profit_Margin: 0.2, 
        Sales_Lag_1: 500, Sales_Lag_3: 1500, Rolling_3M_Avg: 1000, CLV: 5000 
    }),
  });
};

export const predictSales = async (data: any) => {
    return api.post('/predict-sales', data);
}

// Customer Segments
export const useCustomerSegments = () => {
  return useQuery({
    queryKey: ['customerSegments'],
    queryFn: () => api.get('/customer-segments'),
  });
};

// Model Metrics
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Don't refetch on window focus to save API calls
      retry: (failureCount, error: any) => {
        // Retry up to 2 times for network errors or 5xx, but not for 4xx
        if (error?.response?.status && error.response.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
      staleTime: 5 * 60 * 1000, // Data stays fresh for 5 minutes
      gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    },
  },
});

export const useModelMetrics = () => {
  return useQuery({
    queryKey: ['modelMetrics'],
    queryFn: () => api.get('/model-metrics'),
  });
};

export const useSystemStatus = () => {
  return useQuery({
    queryKey: ['systemStatus'],
    queryFn: () => api.get('/system/status'),
    refetchInterval: 60000, // Refetch every minute
  });
};
