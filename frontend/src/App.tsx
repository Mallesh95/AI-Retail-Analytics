import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { MainLayout } from './layouts/MainLayout';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { queryClient } from './services/queries';

// Lazy load Pages
const Dashboard = React.lazy(() => import('./pages/Dashboard/Dashboard').then(module => ({ default: module.Dashboard })));
const CustomerAnalytics = React.lazy(() => import('./pages/CustomerAnalytics/CustomerAnalytics').then(module => ({ default: module.CustomerAnalytics })));
const ProductAnalytics = React.lazy(() => import('./pages/ProductAnalytics/ProductAnalytics').then(module => ({ default: module.ProductAnalytics })));
const RegionalAnalytics = React.lazy(() => import('./pages/RegionalAnalytics/RegionalAnalytics').then(module => ({ default: module.RegionalAnalytics })));
const BusinessInsights = React.lazy(() => import('./pages/BusinessInsights/BusinessInsights').then(module => ({ default: module.BusinessInsights })));
const SalesPrediction = React.lazy(() => import('./pages/SalesPrediction/SalesPrediction').then(module => ({ default: module.SalesPrediction })));
const CustomerSegmentation = React.lazy(() => import('./pages/CustomerSegmentation/CustomerSegmentation').then(module => ({ default: module.CustomerSegmentation })));
const Settings = React.lazy(() => import('./pages/Settings/Settings').then(module => ({ default: module.Settings })));

// Loading Fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
  </div>
);

import { FilterProvider } from './contexts/FilterContext';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router>
          <FilterProvider>
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<MainLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="customers" element={<CustomerAnalytics />} />
                    <Route path="products" element={<ProductAnalytics />} />
                    <Route path="regional" element={<RegionalAnalytics />} />
                    <Route path="insights" element={<BusinessInsights />} />
                    <Route path="predict" element={<SalesPrediction />} />
                    <Route path="segments" element={<CustomerSegmentation />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </FilterProvider>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
