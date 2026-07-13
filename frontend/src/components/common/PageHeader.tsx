import React from 'react';
import { cn } from '../../utils/cn';
import { useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Breadcrumb } from '../../types/common';

interface PageHeaderProps {
  title:        string;
  subtitle?:    string;
  breadcrumbs?: Breadcrumb[];
  actions?:     React.ReactNode;
  badge?:       React.ReactNode;
  className?:   string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  actions,
  badge,
  className,
}) => {
  const location = useLocation();

  // Auto-generate breadcrumb if not provided
  const crumbs: Breadcrumb[] = breadcrumbs ?? [
    { label: 'Dashboard', path: '/' },
    { label: title },
  ];

  // Only show breadcrumbs if not on root
  const showBreadcrumbs = location.pathname !== '/' && crumbs.length > 1;

  return (
    <div className={cn('flex flex-col gap-2 animate-fade-in', className)}>
      {/* Breadcrumbs */}
      {showBreadcrumbs && (
        <nav
          className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500"
          aria-label="Breadcrumb"
        >
          {crumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight className="h-3 w-3 flex-shrink-0 opacity-50" />}
              <span
                className={cn(
                  idx === crumbs.length - 1
                    ? 'text-slate-600 dark:text-slate-300 font-medium'
                    : 'hover:text-primary-500 cursor-pointer transition-colors',
                )}
              >
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Title row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white leading-tight truncate">
            {title}
          </h1>
          {badge}
        </div>
        {actions && (
          <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
          {subtitle}
        </p>
      )}
    </div>
  );
};
