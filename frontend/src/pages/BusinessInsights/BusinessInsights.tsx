import React from 'react';
import { PageHeader }   from '../../components/common/PageHeader';
import { SectionTitle } from '../../components/common/SectionTitle';
import { StatCard }     from '../../components/cards/StatCard';
import { ChartWrapper } from '../../components/charts/ChartWrapper';
import { Badge }        from '../../components/ui/Badge';
import { Button }       from '../../components/ui/Button';
import { FilterPanel }  from '../../components/filters/FilterPanel';
import {
  Lightbulb, TrendingUp, AlertTriangle, CheckCircle2,
  Zap, Target, Brain, ArrowUpRight, ChevronRight, Download,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

import { useBusinessInsights } from '../../services/queries';
import { Loader2 } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { EmptyState } from '../../components/common/EmptyState';

const typeBadge = (t: string) => {
  const m: Record<string, 'warning' | 'success' | 'danger' | 'accent' | 'primary'> = {
    opportunity: 'warning', insight: 'success', alert: 'danger', ai: 'accent', goal: 'primary',
  };
  return <Badge variant={m[t] ?? 'neutral'}>{t.toUpperCase()}</Badge>;
};

const getInsightColorConfig = (type: string) => {
  switch (type) {
    case 'opportunity': return { icon: Zap, color: 'text-warning-500', bg: 'bg-warning-50 dark:bg-warning-900/20' };
    case 'alert': return { icon: AlertTriangle, color: 'text-danger-500', bg: 'bg-danger-50 dark:bg-danger-900/20' };
    case 'insight': return { icon: TrendingUp, color: 'text-success-500', bg: 'bg-success-50 dark:bg-success-900/20' };
    case 'ai': return { icon: Brain, color: 'text-accent-500', bg: 'bg-accent-50 dark:bg-accent-900/20' };
    case 'goal': return { icon: Target, color: 'text-primary-500', bg: 'bg-primary-50 dark:bg-primary-900/20' };
    default: return { icon: Lightbulb, color: 'text-slate-500', bg: 'bg-slate-50 dark:bg-slate-900/20' };
  }
};

const cs = { stroke: '#94a3b8', fontSize: 11, tickLine: false };

export const BusinessInsights: React.FC = () => {
  const { filters } = useFilters();
  const { data: response, isLoading, isError, refetch } = useBusinessInsights(filters);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (isError || !response) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center text-slate-500">
        <p>Failed to load business insights.</p>
        <Button className="mt-4" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  const { data, meta } = response;
  const { kpis, weekly_trends, insights } = data;
  const isEmpty = meta && meta.filtered_records === 0;

  const handleExport = () => {
    const params = new URLSearchParams(filters as any).toString();
    window.open(`http://localhost:8000/api/v1/filters/export?${params}`, '_blank');
  };

  const getKpiIcon = (title: string) => {
    if (title.toLowerCase().includes('insight')) return Lightbulb;
    if (title.toLowerCase().includes('opportun')) return Target;
    if (title.toLowerCase().includes('alert') || title.toLowerCase().includes('risk')) return AlertTriangle;
    if (title.toLowerCase().includes('action') || title.toLowerCase().includes('complet')) return CheckCircle2;
    return TrendingUp;
  };

  const mapVariant = (idx: number) => {
    const variants: ('primary'|'success'|'danger'|'accent')[] = ['primary', 'success', 'danger', 'accent'];
    return variants[idx % variants.length];
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Business Insights"
        subtitle="AI-powered observations, strategic recommendations, and opportunity signals"
        actions={<Button size="sm" iconLeft={<Download className="h-3.5 w-3.5" />} onClick={handleExport}>Export Insights</Button>}
      />

      <FilterPanel collapsible defaultOpen={false} meta={meta} />

      {isEmpty ? (
        <EmptyState />
      ) : (
        <>

      <div className="stats-grid-4">
        {kpis.map((k: any, idx: number) => (
          <StatCard 
            key={k.title} 
            title={k.title}
            value={k.formatted_value}
            change={k.change}
            changeLabel={k.change_label}
            icon={getKpiIcon(k.title)}
            variant={mapVariant(idx)}
          />
        ))}
      </div>

      <ChartWrapper title="KPI Performance Trend" subtitle="Weekly trend of key business metrics" chartHeight={260}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={weekly_trends}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
            <XAxis dataKey="week" {...cs} axisLine={false} />
            <YAxis {...cs} axisLine={false} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#3b6ef8" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="profit" name="Profit" stroke="#22c55e" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="customers" name="Customers" stroke="#d946ef" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartWrapper>

      <SectionTitle
        title="Insight Feed"
        subtitle="Latest AI-generated insights, sorted by recency and priority"
        actions={
          <Button variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>View all</Button>
        }
      />

      <div className="space-y-3">
        {insights.map((ins: any) => {
          const { icon: Icon, color, bg } = getInsightColorConfig(ins.type);
          return (
            <div key={ins.id} className={`glass-panel rounded-2xl p-4 flex gap-4 ${bg} hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-200 cursor-pointer group`}>
              <div className="flex-shrink-0">
                <Icon className={`h-5 w-5 mt-0.5 ${color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{ins.title}</h4>
                    {typeBadge(ins.type)}
                  </div>
                  <span className="text-xxs text-slate-400 dark:text-slate-500 flex-shrink-0">{ins.time_ago}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{ins.body}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600 flex-shrink-0 mt-0.5 group-hover:text-primary-400 transition-colors" />
            </div>
          );
        })}
      </div>
      </>
      )}
    </div>
  );
};
