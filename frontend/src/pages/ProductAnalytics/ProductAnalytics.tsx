import React from 'react';
import { PageHeader }   from '../../components/common/PageHeader';
import { StatCard }     from '../../components/cards/StatCard';
import { ChartWrapper } from '../../components/charts/ChartWrapper';
import { TableWrapper, TableHead, TableBody, TableRow, TableCell, Pagination } from '../../components/tables/TableWrapper';
import { Badge }        from '../../components/ui/Badge';
import { Button }       from '../../components/ui/Button';
import { FilterPanel }  from '../../components/filters/FilterPanel';
import { ShoppingBag, Package, Star, RotateCcw, Download, ArrowUpRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';

import { useProductAnalytics } from '../../services/queries';
import { Loader2 } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { EmptyState } from '../../components/common/EmptyState';


const statusBadge = (s: string) => {
  const m: Record<string, 'success' | 'warning' | 'danger'> = { Active: 'success', 'Low Stock': 'warning', 'Discontinued': 'danger' };
  return <Badge variant={m[s] ?? 'neutral'} dot>{s}</Badge>;
};

const cs = { stroke: '#94a3b8', fontSize: 11, tickLine: false };

export const ProductAnalytics: React.FC = () => {
  const { filters } = useFilters();
  const { data: response, isLoading, isError, refetch } = useProductAnalytics(filters);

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
        <p>Failed to load product analytics.</p>
        <Button className="mt-4" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  const { data, meta } = response;
  const { top_products, category_revenue } = data;
  const isEmpty = meta && meta.filtered_records === 0;

  const handleExport = () => {
    const params = new URLSearchParams(filters as any).toString();
    const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
    window.open(`${API_BASE}/filters/export?${params}`, '_blank');
  };

  // We reuse category_revenue since the API only has these 4 lists, let's just make do. 
  // Wait, I can't guess what's in kpis if kpis are not in ProductAnalyticsResponse.
  // Actually, I didn't see `kpis` in `ProductAnalyticsResponse`!
  // Let me check my previous view of analytics.py:
  // class ProductAnalyticsResponse(BaseModel):
  //     top_products: List[TopProduct]
  //     category_revenue: List[CategoryRevenue]
  //     monthly_units: List[TrendPoint]
  //     sub_category_split: List[TrendPoint]
  // Yes! There are no `kpis` in ProductAnalyticsResponse!
  // I will just use some aggregate stats from `category_revenue` and `top_products` to generate KPIs on the fly, or just skip KPIs. Let's compute them.
  const totalRevenue = category_revenue.reduce((acc: number, curr: any) => acc + curr.revenue, 0);
  const totalUnits = category_revenue.reduce((acc: number, curr: any) => acc + curr.units, 0);
  const avgMargin = category_revenue.length > 0 ? (category_revenue.reduce((acc: number, curr: any) => acc + curr.margin, 0) / category_revenue.length) : 0;
  
  const generatedKpis = [
    { title: 'Total Revenue', value: `₹${(totalRevenue/100000).toFixed(1)}L`, icon: ShoppingBag, variant: 'primary' as const },
    { title: 'Units Sold', value: totalUnits.toLocaleString('en-IN'), icon: Package, variant: 'success' as const },
    { title: 'Avg Profit Margin', value: `${(avgMargin * 100).toFixed(1)}%`, icon: Star, variant: 'warning' as const },
    { title: 'Active Categories', value: category_revenue.length, icon: RotateCcw, variant: 'accent' as const },
  ];

  return (
    <div className="page-container">
      <PageHeader
        title="Product Analytics"
        subtitle="Performance metrics, revenue trends, and inventory insights across your product catalogue"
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
        <ChartWrapper title="Revenue by Category" subtitle="Total revenue split across product categories" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={category_revenue}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis dataKey="category" {...cs} axisLine={false} />
              <YAxis {...cs} axisLine={false} tickFormatter={(v) => `₹${(v/100000).toFixed(0)}L`} />
              <Tooltip formatter={(v) => `₹${(v as number).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" name="Revenue" fill="#3b6ef8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Units Sold by Category" subtitle="Volume distribution across categories" chartHeight={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={category_revenue} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis type="number" {...cs} axisLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
              <YAxis type="category" dataKey="category" {...cs} axisLine={false} width={110} />
              <Tooltip formatter={(v) => (v as number).toLocaleString('en-IN')} />
              <Bar dataKey="units" name="Units" fill="#22c55e" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      <TableWrapper
        title="Top Products by Revenue"
        subtitle="Best performing products this period"
        actions={<Button variant="ghost" size="sm" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>View all</Button>}
        footer={<Pagination page={1} pageSize={10} total={top_products.length} onPageChange={() => {}} />}
      >
        <TableHead>
          <tr>
            <TableCell isHeader>Product</TableCell>
            <TableCell isHeader>Category</TableCell>
            <TableCell isHeader sortable>Units Sold</TableCell>
            <TableCell isHeader sortable>Revenue</TableCell>
            <TableCell isHeader>Rating</TableCell>
            <TableCell isHeader>Status</TableCell>
          </tr>
        </TableHead>
        <TableBody>
          {top_products.map((p: any) => (
            <TableRow key={p.product_name}>
              <TableCell className="font-medium max-w-[200px] truncate">{p.product_name}</TableCell>
              <TableCell><Badge variant="neutral">{p.category}</Badge></TableCell>
              <TableCell className="font-semibold text-primary-600 dark:text-primary-400">{p.units_sold.toLocaleString('en-IN')}</TableCell>
              <TableCell className="font-semibold text-success-600 dark:text-success-400">{p.formatted_revenue}</TableCell>
              <TableCell className="text-warning-600 dark:text-warning-400 font-medium">{p.avg_rating ? `${p.avg_rating}★` : 'N/A'}</TableCell>
              <TableCell>{statusBadge('Active')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableWrapper>
      </>
      )}
    </div>
  );
};
