import React from 'react';
import { cn } from '../../utils/cn';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, ChevronsUpDown, TableIcon } from 'lucide-react';

// ─── TableWrapper ─────────────────────────────────────────────────────────────
interface TableWrapperProps {
  title?:     string;
  subtitle?:  string;
  actions?:   React.ReactNode;
  children:   React.ReactNode;
  footer?:    React.ReactNode;
  className?: string;
  isEmpty?:   boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export const TableWrapper: React.FC<TableWrapperProps> = ({
  title,
  subtitle,
  actions,
  children,
  footer,
  className,
  isEmpty          = false,
  emptyTitle       = 'No data available',
  emptyDescription = 'Data will appear here once loaded.',
}) => (
  <Card className={cn('overflow-hidden', className)} padding="none">
    {(title || actions) && (
      <CardHeader className="px-6 pt-5 pb-0 mb-0">
        <div className="flex-1 min-w-0">
          <CardTitle>{title}</CardTitle>
          {subtitle && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </CardHeader>
    )}

    <div className="overflow-x-auto w-full">
      {isEmpty ? (
        <EmptyState
          icon={TableIcon}
          title={emptyTitle}
          description={emptyDescription}
          size="md"
        />
      ) : (
        <table className="w-full text-left border-collapse text-sm">
          {children}
        </table>
      )}
    </div>

    {footer && (
      <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200/60 dark:border-slate-800/70 bg-slate-50/50 dark:bg-slate-900/20">
        {footer}
      </div>
    )}
  </Card>
);

// ─── TableHead ────────────────────────────────────────────────────────────────
export const TableHead: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  children,
  ...props
}) => (
  <thead
    className="bg-slate-50/80 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-200/60 dark:border-slate-800/70"
    {...props}
  >
    {children}
  </thead>
);

// ─── TableBody ────────────────────────────────────────────────────────────────
export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  children,
  ...props
}) => (
  <tbody
    className="divide-y divide-slate-100 dark:divide-slate-800/50"
    {...props}
  >
    {children}
  </tbody>
);

// ─── TableRow ─────────────────────────────────────────────────────────────────
export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({
  children,
  className,
  ...props
}) => (
  <tr
    className={cn(
      'hover:bg-primary-50/40 dark:hover:bg-slate-800/30 transition-colors duration-150',
      className,
    )}
    {...props}
  >
    {children}
  </tr>
);

// ─── TableCell ────────────────────────────────────────────────────────────────
interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  isHeader?: boolean;
  sortable?: boolean;
  sortDir?:  'asc' | 'desc' | null;
  onSort?:   () => void;
}

export const TableCell: React.FC<TableCellProps> = ({
  children,
  isHeader = false,
  sortable = false,
  sortDir  = null,
  onSort,
  className,
  ...props
}) => {
  const Component = isHeader ? 'th' : 'td';
  return (
    <Component
      className={cn(
        'px-5 py-3.5 whitespace-nowrap align-middle',
        isHeader
          ? 'font-semibold text-slate-500 dark:text-slate-400'
          : 'text-slate-700 dark:text-slate-300',
        sortable && 'cursor-pointer select-none hover:text-slate-900 dark:hover:text-white',
        className,
      )}
      onClick={sortable ? onSort : undefined}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {sortable ? (
        <span className="inline-flex items-center gap-1.5">
          {children}
          {sortDir === 'asc'  ? <ChevronUp   className="h-3.5 w-3.5 text-primary-500" /> :
           sortDir === 'desc' ? <ChevronDown  className="h-3.5 w-3.5 text-primary-500" /> :
                                <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />}
        </span>
      ) : children}
    </Component>
  );
};

// ─── TableSkeleton ─────────────────────────────────────────────────────────────
interface TableSkeletonProps {
  rows?:    number;
  columns?: number;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows    = 5,
  columns = 5,
}) => (
  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
    {Array.from({ length: rows }).map((_, ri) => (
      <tr key={ri}>
        {Array.from({ length: columns }).map((__, ci) => (
          <td key={ci} className="px-5 py-4">
            <div
              className="skeleton rounded-md h-4"
              style={{ width: `${60 + Math.random() * 30}%` }}
            />
          </td>
        ))}
      </tr>
    ))}
  </tbody>
);

// ─── Pagination ───────────────────────────────────────────────────────────────
interface PaginationProps {
  page:       number;
  pageSize:   number;
  total:      number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  total,
  onPageChange,
}) => {
  const totalPages = Math.ceil(total / pageSize);
  const start      = (page - 1) * pageSize + 1;
  const end        = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between w-full text-xs text-slate-500 dark:text-slate-400">
      <span>{start}–{end} of {total.toLocaleString('en-IN')}</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="btn-icon disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="px-2 font-medium text-slate-700 dark:text-slate-300">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="btn-icon disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
