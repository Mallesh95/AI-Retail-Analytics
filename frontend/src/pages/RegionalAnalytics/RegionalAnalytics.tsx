import React from 'react';
import { PageHeader }   from '../../components/common/PageHeader';
import { StatCard }     from '../../components/cards/StatCard';
import { ChartWrapper } from '../../components/charts/ChartWrapper';
import { TableWrapper, TableHead, TableBody, TableRow, TableCell, Pagination } from '../../components/tables/TableWrapper';
import { Badge }        from '../../components/ui/Badge';
import { Button }       from '../../components/ui/Button';
import { FilterPanel }  from '../../components/filters/FilterPanel';
import { Globe, MapPin, TrendingUp, Award, Download, ArrowUpRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

import { useRegionalAnalytics } from '../../services/queries';
import { Loader2 } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { EmptyState } from '../../components/common/EmptyState';

const statusBadge = (s: string) => {
  const m: Record<string, 'success' | 'primary' | 'accent'> = { Growing: 'success', Stable: 'primary', Emerging: 'accent' };
  return <Badge variant={m[s] ?? 'neutral'} dot>{s}</Badge>;
};

const cs = { stroke: '#94a3b8', fontSize: 11, tickLine: false };

export const RegionalAnalytics: React.FC = () => {
  const { filters } = useFilters();
  const { data: response, isLoading, isError, refetch } = useRegionalAnalytics(filters);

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
        <p>Failed to load regional analytics.</p>
        <Button className="mt-4" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  const { data, meta } = response;
  const { regions, state_breakdown } = data;
  const isEmpty = meta && meta.filtered_records === 0;

  const handleExport = () => {
    const params = new URLSearchParams(filters as any).toString();
    const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
    window.open(`${API_BASE}/filters/export?${params}`, '_blank');
  };

  // Let's create some KPIs from `regions`
  const totalRevenue = regions.reduce((acc: number, r: any) => acc + r.revenue, 0);
  const bestRegion = regions.reduce((max: any, r: any) => r.revenue > max.revenue ? r : max, regions[0]);

  const generatedKpis = [
    { title: 'Active Regions', value: regions.length, description: regions.map((r: any) => r.region).join(', '), icon: Globe, variant: 'primary' as const },
    { title: 'Top Region', value: bestRegion?.region || 'N/A', description: `${bestRegion?.formatted_revenue || ''} revenue`, icon: Award, variant: 'success' as const },
    { title: 'Total Regional Revenue', value: `₹${(totalRevenue/100000).toFixed(1)}L`, icon: TrendingUp, variant: 'accent' as const },
    { title: 'States Covered', value: state_breakdown.length, icon: MapPin, variant: 'warning' as const },
  ];

  return (
    <div className="page-container">
      <PageHeader
        title="Regional Analytics"
        subtitle="Geographic sales distribution, state-wise performance, and regional KPI benchmarks"
        actions={<Button size="sm" iconLeft={<Download className="h-3.5 w-3.5" />} onClick={handleExport}>Export Report</Button>}
      />

      <FilterPanel collapsible defaultOpen={false} meta={meta} />

      {isEmpty ? (
        <EmptyState />
      ) : (
        <>

      <div className="stats-grid-4">
        {generatedKpis.map((k) => <StatCard key={k.title} {...k} />)}
      </div>

      <div className="section-grid-2">
        <ChartWrapper title="Revenue by Region" subtitle="Total revenue contribution per region" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regions}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="region" {...cs} axisLine={false} />
              <YAxis {...cs} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <RechartsTooltip formatter={(v: any) => `₹${(v as number).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" name="Revenue" fill="#3b6ef8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Revenue by State (Top 5)" subtitle="State-wise performance breakdown" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
             {/* Using BarChart for states instead of Radar since Radar expects specific keys */}
            <BarChart data={state_breakdown.slice(0, 5)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis type="number" {...cs} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <YAxis type="category" dataKey="state" {...cs} axisLine={false} width={100} />
              <RechartsTooltip formatter={(v: any) => `₹${(v as number).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" name="Revenue" fill="#22c55e" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      <TableWrapper
        title="Regional Performance Summary"
        subtitle="Key metrics by region with growth indicators"
        actions={<Button variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>Full report</Button>}
        footer={<Pagination page={1} pageSize={10} total={regions.length} onPageChange={() => {}} />}
      >
        <TableHead>
          <tr>
            <TableCell isHeader>Region</TableCell>
            <TableCell isHeader>Top City</TableCell>
            <TableCell isHeader sortable>Revenue</TableCell>
            <TableCell isHeader sortable>Orders</TableCell>
            <TableCell isHeader>Growth</TableCell>
            <TableCell isHeader>Status</TableCell>
          </tr>
        </TableHead>
        <TableBody>
          {regions.map((r: any) => (
            <TableRow key={r.region}>
              <TableCell className="font-medium">{r.region}</TableCell>
              <TableCell><span className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-slate-400" />{r.top_city}</span></TableCell>
              <TableCell className="font-semibold text-success-600 dark:text-success-400">{r.formatted_revenue}</TableCell>
              <TableCell className="font-semibold text-primary-600 dark:text-primary-400">{r.orders.toLocaleString('en-IN')}</TableCell>
              <TableCell className="font-semibold text-success-600 dark:text-success-400">+{r.growth.toFixed(1)}%</TableCell>
              <TableCell>{statusBadge(r.status)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableWrapper>
      </>
      )}
    </div>
  );
};
