import React from 'react';
import { PageHeader }   from '../../components/common/PageHeader';
import { SectionTitle } from '../../components/common/SectionTitle';
import { StatCard }     from '../../components/cards/StatCard';
import { ChartWrapper } from '../../components/charts/ChartWrapper';
import { TableWrapper, TableHead, TableBody, TableRow, TableCell, Pagination } from '../../components/tables/TableWrapper';
import { Badge }        from '../../components/ui/Badge';
import { Button }       from '../../components/ui/Button';
import { FilterPanel }  from '../../components/filters/FilterPanel';
import {
  DollarSign, ShoppingCart, Users, TrendingUp,
  ArrowUpRight, Download, RefreshCw,
  Zap,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

import { useDashboardSummary } from '../../services/queries';
import { Loader2 } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { EmptyState } from '../../components/common/EmptyState';
import { DashboardStatus } from '../../components/DashboardStatus';

const COLORS = ['#3b6ef8', '#d946ef', '#22c55e', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

const statusBadge = (s: string) => {
  const m: Record<string, 'success' | 'warning' | 'danger'> = { Completed: 'success', Pending: 'warning', Cancelled: 'danger', Returned: 'danger' };
  return <Badge variant={m[s] ?? 'neutral'} dot>{s}</Badge>;
};

const chartStyle = { stroke: '#94a3b8', fontSize: 11, tickLine: false };

// ── Dashboard page ────────────────────────────────────────────────────────────
export const Dashboard: React.FC = () => {
  const { filters, applyDrillDown } = useFilters();
  const { data: response, isLoading, isError, refetch } = useDashboardSummary(filters);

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
        <p>Failed to load dashboard data.</p>
        <Button className="mt-4" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  const { data, meta } = response;
  const { kpis, monthly_revenue, category_split, recent_orders } = data;
  const isEmpty = meta && meta.filtered_records === 0;

  const handleExport = () => {
    const params = new URLSearchParams(filters as any).toString();
    const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
    window.open(`${API_BASE}/filters/export?${params}`, '_blank');
  };

  // Map API icons to actual lucide components
  const getIcon = (iconName: string) => {
    switch(iconName) {
      case 'dollar-sign': return DollarSign;
      case 'shopping-cart': return ShoppingCart;
      case 'users': return Users;
      case 'trending-up': return TrendingUp;
      default: return TrendingUp;
    }
  };

  const mapVariant = (idx: number) => {
    const variants: ('primary'|'success'|'accent'|'warning')[] = ['primary', 'success', 'accent', 'warning'];
    return variants[idx % variants.length];
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Dashboard"
        subtitle="Real-time snapshot of your retail business performance"
        actions={
          <>
            <Button variant="outline" size="sm" iconLeft={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => refetch()}>Refresh</Button>
            <Button size="sm" iconLeft={<Download className="h-3.5 w-3.5" />} onClick={handleExport}>Export</Button>
          </>
        }
      />

      <DashboardStatus />

      <FilterPanel collapsible defaultOpen={false} meta={meta} />

      {isEmpty ? (
        <EmptyState />
      ) : (
        <>

      {/* KPI Cards */}
      <div className="stats-grid-4">
        {kpis.map((k: any, idx: number) => (
          <StatCard 
            key={k.title} 
            title={k.title}
            value={k.formatted_value}
            change={k.change}
            changeLabel={k.change_label}
            icon={getIcon(k.icon || '')}
            variant={mapVariant(idx)}
          />
        ))}
      </div>

      {/* Revenue Trend + Category Breakdown */}
      <div className="section-grid-2">
        <ChartWrapper title="Revenue & Profit Trend" subtitle="Monthly performance" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthly_revenue}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="month" {...chartStyle} axisLine={false} />
              <YAxis {...chartStyle} axisLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`} width={60} />
              <Tooltip formatter={(v) => `₹${(v as number).toLocaleString('en-IN')}`} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3b6ef8" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} name="Sales" />
              <Line type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2} dot={false} name="Profit" />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Sales by Category" subtitle="Revenue share across product categories" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie 
                 data={category_split} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" nameKey="category"
                 onClick={(data: any) => applyDrillDown({ category: data.category })}
                 className="cursor-pointer"
              >
                {category_split.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => `₹${(v as number).toLocaleString('en-IN')}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      {/* Monthly Orders Bar + Category Sales Bar */}
      <div className="section-grid-2">
        <ChartWrapper title="Monthly Order Volume" subtitle="Orders processed per month" chartHeight={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly_revenue.slice(-7)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="month" {...chartStyle} axisLine={false} />
              <YAxis {...chartStyle} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} width={60} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#3b6ef8" radius={[4, 4, 0, 0]} name="Sales" />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Top Product Categories" subtitle="Best performing categories by revenue share" chartHeight={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={category_split} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis type="number" {...chartStyle} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="category" {...chartStyle} axisLine={false} width={100} />
              <Tooltip formatter={(v) => `${(v as number).toFixed(1)}%`} />
              <Bar 
                 dataKey="percentage" fill="#d946ef" radius={[0, 4, 4, 0]} name="Share %" 
                 onClick={(data: any) => applyDrillDown({ category: data.category })}
                 className="cursor-pointer"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      {/* Recent Orders */}
      <TableWrapper
        title="Recent Orders"
        subtitle="Latest transactions across all regions"
        actions={
          <Button variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>View all</Button>
        }
        footer={<Pagination page={1} pageSize={10} total={recent_orders.length} onPageChange={() => {}} />}
      >
        <TableHead>
          <tr>
            <TableCell isHeader>Order ID</TableCell>
            <TableCell isHeader>Date</TableCell>
            <TableCell isHeader>Customer</TableCell>
            <TableCell isHeader>Category</TableCell>
            <TableCell isHeader>Amount</TableCell>
            <TableCell isHeader>Status</TableCell>
          </tr>
        </TableHead>
        <TableBody>
          {recent_orders.map((o: any) => (
            <TableRow key={o.order_id}>
              <TableCell><span className="font-mono text-xs text-primary-600 dark:text-primary-400">{o.order_id}</span></TableCell>
              <TableCell><span className="text-xs text-slate-500">{o.date}</span></TableCell>
              <TableCell className="font-medium">{o.customer_name}</TableCell>
              <TableCell>{o.category}</TableCell>
              <TableCell className="font-semibold">{o.formatted_amount}</TableCell>
              <TableCell>{statusBadge(o.status)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableWrapper>
      
      {/* AI Insights - We can remove or keep placeholders since this is Dashboard, Business Insights will have real ones */}
      <SectionTitle title="AI Quick Insights" subtitle="Auto-generated observations from your data" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Zap,        bg: 'bg-warning-50 dark:bg-warning-900/20',  color: 'text-warning-500', text: 'Recent category surges detected in the system.' },
          { icon: TrendingUp, bg: 'bg-success-50 dark:bg-success-900/20',  color: 'text-success-500', text: 'Sales growth is tracking above historical average for this quarter.' },
          { icon: Users,      bg: 'bg-accent-50  dark:bg-accent-900/20',   color: 'text-accent-500',  text: 'Review customer churn metrics in the Customer Analytics dashboard.' },
        ].map(({ icon: Icon, bg, color, text }, i) => (
          <div key={i} className={`glass-panel rounded-2xl p-4 flex gap-3 ${bg}`}>
            <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${color}`} />
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
      </>
      )}
    </div>
  );
};
