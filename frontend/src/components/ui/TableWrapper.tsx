import React from 'react';
import { Card } from './Card';
import { clsx } from 'clsx';

interface TableWrapperProps {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const TableWrapper: React.FC<TableWrapperProps> = ({
  title,
  actions,
  children,
  footer,
  className
}) => {
  return (
    <Card className={clsx('overflow-hidden p-0', className)}>
      {(title || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 border-b border-slate-200/50 dark:border-slate-800/80 gap-3">
          {title && (
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              {title}
            </h3>
          )}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse text-sm">
          {children}
        </table>
      </div>
      {footer && (
        <div className="flex items-center justify-between p-4 border-t border-slate-200/50 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30">
          {footer}
        </div>
      )}
    </Card>
  );
};

export const TableHead: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ children, ...props }) => (
  <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 font-medium text-xs uppercase tracking-wider border-b border-slate-200/50 dark:border-slate-800/80" {...props}>
    {children}
  </thead>
);

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ children, ...props }) => (
  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60" {...props}>
    {children}
  </tbody>
);

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ children, className, ...props }) => (
  <tr className={clsx('hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors', className)} {...props}>
    {children}
  </tr>
);

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  isHeader?: boolean;
}

export const TableCell: React.FC<TableCellProps> = ({ children, isHeader = false, className, ...props }) => {
  const Component = isHeader ? 'th' : 'td';
  return (
    <Component
      className={clsx(
        'px-6 py-4 whitespace-nowrap text-slate-700 dark:text-slate-350 align-middle',
        isHeader && 'font-semibold text-slate-500 dark:text-slate-400',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};
