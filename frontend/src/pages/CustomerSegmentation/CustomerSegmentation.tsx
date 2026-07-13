import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/cards/StatCard';
import { ChartWrapper } from '../../components/charts/ChartWrapper';
import { FilterPanel } from '../../components/filters/FilterPanel';
import { Button } from '../../components/ui/Button';
import { Target, Crown, AlertTriangle, Download, Bed } from 'lucide-react';
import { useCustomerSegments } from '../../services/queries';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const COLORS  = ['#22c55e', '#3b6ef8', '#f59e0b', '#f43f5e', '#94a3b8'];

const cs = { stroke: '#94a3b8', fontSize: 11, tickLine: false };

export const CustomerSegmentation: React.FC = () => {
  const { data: segmentMetrics, isLoading, isError } = useCustomerSegments();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !segmentMetrics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertTriangle className="h-10 w-10 text-danger-500 mb-4" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Customer Segmentation Unavailable</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md text-center mt-2">
          Unable to fetch cluster metrics from the ML models.
        </p>
      </div>
    );
  }

  const dist = segmentMetrics.Cluster_Distribution || {};
  const distData = Object.keys(dist).map(key => ({ name: key, value: dist[key] }));
  
  // Segment mapping
  const segments = [
    {
      id: 'champions', label: 'Champions', icon: Crown, count: dist['Champions'] || 0,
      color: 'success', description: 'High frequency, high value buyers. Your brand advocates.',
      bg: 'bg-success-50 dark:bg-success-900/20', iconColor: 'text-success-500', border: 'border-success-200 dark:border-success-900/40',
    },
    {
      id: 'loyal', label: 'Loyal Customers', icon: Target, count: dist['Loyal Customers'] || 0,
      color: 'primary', description: 'Regular buyers with growing engagement. High upsell potential.',
      bg: 'bg-primary-50 dark:bg-primary-900/20', iconColor: 'text-primary-500', border: 'border-primary-200 dark:border-primary-900/40',
    },
    {
      id: 'potential', label: 'Potential Loyalists', icon: Target, count: dist['Potential Loyalists'] || 0,
      color: 'primary', description: 'Recent customers with average frequency.',
      bg: 'bg-primary-50 dark:bg-primary-900/20', iconColor: 'text-primary-500', border: 'border-primary-200 dark:border-primary-900/40',
    },
    {
      id: 'at_risk', label: 'At Risk', icon: AlertTriangle, count: dist['At Risk'] || 0,
      color: 'warning', description: 'Previously active customers showing reduced engagement.',
      bg: 'bg-warning-50 dark:bg-warning-900/20', iconColor: 'text-warning-500', border: 'border-warning-200 dark:border-warning-900/40',
    },
    {
      id: 'hibernating', label: 'Hibernating', icon: Bed, count: dist['Hibernating'] || 0,
      color: 'danger', description: 'No purchases in a long time. Win-back campaigns needed.',
      bg: 'bg-danger-50 dark:bg-danger-900/20', iconColor: 'text-danger-500', border: 'border-danger-200 dark:border-danger-900/40',
    },
  ];

  const kpis = [
    { title: 'Total Segments',   value: segmentMetrics.Optimal_K || 5,      description: 'K-Means clusters', icon: Target,        variant: 'primary'  as const },
    { title: 'Silhouette Score', value: (segmentMetrics.Silhouette_Score || 0).toFixed(2), description: 'Model cohesion', icon: Target, variant: 'primary'  as const },
    { title: 'Total Clustered',  value: segmentMetrics.Total_Customers || 0, description: 'Active Dataset', icon: Crown, variant: 'success'  as const },
  ];

  const centersData = Object.entries(segmentMetrics.Cluster_Centers || {}).map(([name, data]: [string, any]) => {
      return { segment: name, revenue: data['Monetary'] || 0 }
  });

  const handleExportMetrics = () => {
    if (!segmentMetrics) return;
    const blob = new Blob([JSON.stringify(segmentMetrics, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'segmentation_model_metrics.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Customer Segmentation"
        subtitle="K-Means ML-based segmentation — Target segments with personalized strategies"
        actions={<Button size="sm" iconLeft={<Download className="h-3.5 w-3.5" />} onClick={handleExportMetrics}>Export Model Metrics</Button>}
      />

      <FilterPanel collapsible defaultOpen={false} />

      <div className="stats-grid-4">
        {kpis.map((k) => <StatCard key={k.title} {...k} />)}
      </div>

      {/* Segment Cards */}
      <div className="section-grid-2 xl:grid-cols-5">
        {segments.map((seg) => (
          <div
            key={seg.id}
            className={`glass-panel rounded-2xl p-5 border ${seg.bg} ${seg.border} hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-200 space-y-3`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`icon-box icon-${seg.color} flex-shrink-0`}>
                <seg.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{seg.label}</p>
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-display text-slate-900 dark:text-white">{seg.count.toLocaleString('en-IN')}</span>
              <span className="text-xs text-slate-400">customers</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{seg.description}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="section-grid-2">
        <ChartWrapper title="Segment Distribution" subtitle="Customer count by K-Means segment" chartHeight={260}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={distData} cx="50%" cy="50%" outerRadius={90} paddingAngle={4} dataKey="value">
                {distData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => (v as number).toLocaleString('en-IN')} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Average Revenue by Segment" subtitle="Cluster Centers (Monetary Feature)" chartHeight={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={centersData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="segment" {...cs} axisLine={false} />
              <YAxis {...cs} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v) => `₹${(v as number).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" name="Average Revenue" radius={[4, 4, 0, 0]}>
                {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
};
