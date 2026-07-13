import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './Card';
import { LoadingSpinner } from './LoadingSpinner';
import { clsx } from 'clsx';

interface ChartWrapperProps {
  title: string;
  subtitle?: string;
  isLoading?: boolean;
  error?: string | null;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  chartHeight?: number;
}

export const ChartWrapper: React.FC<ChartWrapperProps> = ({
  title,
  subtitle,
  isLoading = false,
  error = null,
  actions,
  children,
  className,
  chartHeight = 350
}) => {
  return (
    <Card className={clsx('flex flex-col h-full', className)}>
      <CardHeader className="mb-6 flex-shrink-0">
        <div>
          <CardTitle>{title}</CardTitle>
          {subtitle && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </CardHeader>
      <CardContent className="relative flex-grow min-h-0 w-full flex items-center justify-center">
        {isLoading ? (
          <div style={{ height: chartHeight }} className="flex w-full items-center justify-center">
            <LoadingSpinner size="md" label="" />
          </div>
        ) : error ? (
          <div style={{ height: chartHeight }} className="flex flex-col w-full items-center justify-center text-center p-4">
            <span className="text-sm font-medium text-red-500 mb-1">Failed to load chart</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">{error}</span>
          </div>
        ) : (
          <div style={{ height: chartHeight }} className="w-full">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
