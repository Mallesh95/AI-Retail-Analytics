import React from 'react';
import { PageHeader }   from '../../components/common/PageHeader';
import { StatCard }     from '../../components/cards/StatCard';
import { ChartWrapper } from '../../components/charts/ChartWrapper';
import { TableWrapper, TableHead, TableBody, TableRow, TableCell, Pagination } from '../../components/tables/TableWrapper';
import { Badge }        from '../../components/ui/Badge';
import { Button }       from '../../components/ui/Button';
import { FilterPanel }  from '../../components/filters/FilterPanel';
import { Users, UserCheck, UserMinus, Heart, Download, ArrowUpRight } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

import { useCustomerAnalytics } from '../../services/queries';
import { Loader2 } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { EmptyState } from '../../components/common/EmptyState';


const segBadge = (s: string) => {
  const m: Record<string, 'success' | 'primary' | 'accent' | 'warning' | 'danger'> = { 
    Champions: 'success', Loyal: 'primary', Potential: 'accent', 'At Risk': 'warning', Lost: 'danger' 
  };
  return <Badge variant={m[s] ?? 'neutral'} dot>{s}</Badge>;
};

const cs = { stroke: '#94a3b8', fontSize: 11, tickLine: false };

export const CustomerAnalytics: React.FC = () => {
  const { filters } = useFilters();
  const { data: response, isLoading, isError, refetch } = useCustomerAnalytics(filters);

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
        <p>Failed to load customer analytics.</p>
        <Button className="mt-4" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  const { data, meta } = response;
  const { kpis, monthly_new_customers, age_groups, top_customers } = data;
  const isEmpty = meta && meta.filtered_records === 0;

  const handleExport = () => {
    const params = new URLSearchParams(filters as any).toString();
    const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
    window.open(`${API_BASE}/filters/export?${params}`, '_blank');
  };

  const getIcon = (iconName: string) => {
    switch(iconName) {
      case 'users': return Users;
      case 'user-check': return UserCheck;
      case 'heart': return Heart;
      case 'user-minus': return UserMinus;
      default: return Users;
    }
  };

  const mapVariant = (idx: number) => {
    const variants: ('primary'|'success'|'accent'|'danger')[] = ['primary', 'success', 'accent', 'danger'];
    return variants[idx % variants.length];
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Customer Analytics"
        subtitle="Deep-dive into customer behaviour, demographics, and loyalty patterns"
        actions={<Button size="sm" iconLeft={<Download className="h-3.5 w-3.5" />} onClick={handleExport}>Export Report</Button>}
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
            icon={getIcon(k.icon || '')}
            variant={mapVariant(idx)}
          />
        ))}
      </div>

      <div className="section-grid-2">
        <ChartWrapper title="Customer Growth" subtitle="New vs returning customers per month" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly_new_customers}>
              <defs>
                <linearGradient id="newGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b6ef8" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b6ef8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="label" {...cs} axisLine={false} />
              <YAxis {...cs} axisLine={false} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="value" name="New Customers" stroke="#3b6ef8" fill="url(#newGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Age Group Distribution" subtitle="Customer count by age demographic" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={age_groups}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="age_group" {...cs} axisLine={false} />
              <YAxis {...cs} axisLine={false} />
              <Tooltip />
              <Bar dataKey="count" name="Customers" fill="#d946ef" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      <TableWrapper
        title="Top Customers by Lifetime Value"
        subtitle="Ranked by total spend across all orders"
        actions={<Button variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>View all</Button>}
        footer={<Pagination page={1} pageSize={10} total={top_customers.length} onPageChange={() => {}} />}
      >
        <TableHead>
          <tr>
            <TableCell isHeader>#</TableCell>
            <TableCell isHeader>Customer</TableCell>
            <TableCell isHeader>ID</TableCell>
            <TableCell isHeader>Orders</TableCell>
            <TableCell isHeader>Total Spend</TableCell>
            <TableCell isHeader>Segment</TableCell>
          </tr>
        </TableHead>
        <TableBody>
          {top_customers.map((c: any, i: number) => (
            <TableRow key={c.customer_id}>
              <TableCell className="text-slate-400 font-mono text-xs">{i + 1}</TableCell>
              <TableCell className="font-medium">{c.customer_name}</TableCell>
              <TableCell className="text-xs text-slate-500">{c.customer_id}</TableCell>
              <TableCell className="font-semibold text-primary-600 dark:text-primary-400">{c.total_orders}</TableCell>
              <TableCell className="font-semibold text-success-600 dark:text-success-400">{c.formatted_spend}</TableCell>
              <TableCell>{segBadge(c.segment)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableWrapper>
      </>
      )}
    </div>
  );
};
