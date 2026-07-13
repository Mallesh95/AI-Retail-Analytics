
# Phase 5 Task List

## 1. Dataset Improvements
- [x] Modify `generate_data.py` to append Jan-Jun 2026 data.
- [x] Modify `process_data.py` to generate Matplotlib/Seaborn visualizations (PNG).
- [x] Run scripts to update dataset and generate visualizations.

## 2. Backend Enhancements
- [ ] Verify existing APIs match Phase 5 requirements.
- [ ] Update `analytics_service.py` or others if missing data points are found.

## 3. Frontend Integration (Replacing Placeholders)
- [x] Implement Dashboard (`Dashboard.tsx`) with real API data, KPIs, and Charts.
- [x] Implement Customer Analytics (`CustomerAnalytics.tsx`) with CLV, distributions, RFM.
- [x] Implement Product Analytics (`ProductAnalytics.tsx`) with ABC Analysis, profitability.
- [x] Implement Regional Analytics (`RegionalAnalytics.tsx`) with heatmaps and state charts.
- [x] Implement Business Insights (`BusinessInsights.tsx`) with rule-based text generation.
- [ ] Update Navigation/Sidebar to ensure all routes work correctly.

## 4. Verification
- [ ] Run `pytest` on backend.
- [ ] Run `npm run lint` and `npm run build` on frontend.
- [ ] Take screenshots of all 5 completed pages.
- [x] Generate Phase 5 Completion Report.

## 5. Phase 6: Machine Learning
- [ ] [/] Update requirements.txt and install scikit-learn.
- [ ] Implement `sales_predictor.py` (Linear Regression, Chronological split).
- [ ] Implement `customer_segmenter.py` (K-Means, optimal K calculation).
- [ ] Implement `ml_manager.py` (Auto training on startup).
- [ ] Implement `schemas/ml.py` and `api/v1/ml_routes.py`.
- [ ] Register ML router and startup events in `main.py`.
- [ ] Implement ML Frontend Pages (`SalesPrediction.tsx`, `CustomerSegmentation.tsx`).
- [ ] Update frontend routing, navigation, and API clients.
- [ ] Verify models run successfully and plots are generated.
- [ ] Generate Phase 6 Completion Report.
