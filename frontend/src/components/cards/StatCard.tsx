import React from 'react';
import { cn } from '../../utils/cn';
import type { ColorVariant } from '../../types/common';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title:        string;
  value:        string | number;
  change?:      number;
  changeLabel?: string;
  icon:         React.ElementType;
  variant?:     ColorVariant;
  prefix?:      string;
  suffix?:      string;
  description?: string;
  loading?:     boolean;
  className?:   string;
}

const variantIconClasses: Record<ColorVariant, string> = {
  primary: 'icon-primary',
  success: 'icon-success',
  warning: 'icon-warning',
  danger:  'icon-danger',
  accent:  'icon-accent',
  neutral: 'icon-neutral',
};

const variantGradients: Record<ColorVariant, string> = {
  primary: 'from-primary-500 to-primary-400',
  success: 'from-success-500 to-success-400',
  warning: 'from-warning-500 to-warning-400',
  danger:  'from-danger-500  to-danger-400',
  accent:  'from-accent-500  to-accent-400',
  neutral: 'from-slate-500   to-slate-400',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  variant     = 'primary',
  prefix      = '',
  suffix      = '',
  description,
  loading     = false,
  className,
}) => {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div
      className={cn(
        'glass-panel rounded-2xl p-5 flex flex-col gap-4 group hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-250',
        className,
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="skeleton h-3.5 w-28 rounded mb-1" />
          ) : (
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
              {title}
            </p>
          )}
        </div>

        {/* Icon box */}
        <div className={cn('icon-box flex-shrink-0', variantIconClasses[variant])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {/* Value */}
      {loading ? (
        <div className="space-y-2">
          <div className="skeleton h-8 w-36 rounded" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-baseline gap-1 flex-wrap">
            {prefix && (
              <span className="text-base font-semibold text-slate-500 dark:text-slate-400">{prefix}</span>
            )}
            <span className="text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white leading-none">
              {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
            </span>
            {suffix && (
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{suffix}</span>
            )}
          </div>

          {/* Trend indicator */}
          {change !== undefined ? (
            <div className="flex items-center gap-2">
              {isPositive ? (
                <span className="trend-up">
                  <TrendingUp className="h-3 w-3" />
                  +{Math.abs(change).toFixed(1)}%
                </span>
              ) : isNegative ? (
                <span className="trend-down">
                  <TrendingDown className="h-3 w-3" />
                  {change.toFixed(1)}%
                </span>
              ) : (
                <span className="trend-neutral">
                  <Minus className="h-3 w-3" />
                  0%
                </span>
              )}
              {changeLabel && (
                <span className="text-xs text-slate-400 dark:text-slate-500">{changeLabel}</span>
              )}
            </div>
          ) : description ? (
            <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{description}</p>
          ) : null}
        </div>
      )}

      {/* Bottom accent bar */}
      <div className={cn('h-0.5 w-full rounded-full bg-gradient-to-r opacity-60', variantGradients[variant])} />
    </div>
  );
};
