import React from 'react';
import { cn } from '../../utils/cn';
import { Card, CardHeader, CardTitle, CardSubtitle } from '../ui/Card';
import { Spinner } from '../ui/LoadingSpinner';
import { BarChart2, Download, Maximize2 } from 'lucide-react';

interface ChartWrapperProps {
  title:        string;
  subtitle?:    string;
  isLoading?:   boolean;
  error?:       string | null;
  actions?:     React.ReactNode;
  children:     React.ReactNode;
  className?:   string;
  chartHeight?: number;
  emptyLabel?:  string;
}

export const ChartWrapper: React.FC<ChartWrapperProps> = ({
  title,
  subtitle,
  isLoading    = false,
  error        = null,
  actions,
  children,
  className,
  chartHeight  = 320,
  emptyLabel   = 'Chart data will appear here',
}) => (
  <Card className={cn('flex flex-col', className)} padding="md">
    {/* Header */}
    <CardHeader className="mb-4 flex-shrink-0">
      <div className="flex-1 min-w-0">
        <CardTitle>{title}</CardTitle>
        {subtitle && <CardSubtitle className="mt-0.5">{subtitle}</CardSubtitle>}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {actions}
        <button className="btn-icon" title="Download chart">
          <Download className="h-3.5 w-3.5" />
        </button>
        <button className="btn-icon" title="Expand chart">
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </CardHeader>

    {/* Body */}
    <div
      className="relative flex-grow min-h-0 w-full"
      style={{ height: chartHeight }}
    >
      {isLoading ? (
        <div className="flex h-full items-center justify-center">
          <Spinner size="md" label="" />
        </div>
      ) : error ? (
        <div className="flex flex-col h-full items-center justify-center gap-2 text-center px-4">
          <span className="text-sm font-semibold text-danger-500">Failed to load chart</span>
          <span className="text-xs text-slate-400 dark:text-slate-500">{error}</span>
        </div>
      ) : (
        <div className="h-full w-full">
          {children || (
            <div className="chart-empty h-full flex flex-col gap-3">
              <BarChart2 className="h-10 w-10 opacity-30" />
              <span className="text-sm font-medium opacity-50">{emptyLabel}</span>
            </div>
          )}
        </div>
      )}
    </div>
  </Card>
);

// Re-export Spinner for backward compat
export { Spinner };
