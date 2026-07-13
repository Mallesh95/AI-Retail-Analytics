import React from 'react';
import { cn } from '../../utils/cn';

// ─── Card ─────────────────────────────────────────────────────────────────────
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?:   'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: 'p-0',
  sm:   'p-4',
  md:   'p-6',
  lg:   'p-8',
};

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverable = false,
  padding   = 'md',
  ...props
}) => (
  <div
    className={cn(
      'glass-panel rounded-2xl',
      paddingClasses[padding],
      hoverable && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover hover:border-slate-300 dark:hover:border-slate-700',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

// ─── CardHeader ───────────────────────────────────────────────────────────────
export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={cn('flex items-start justify-between gap-3 mb-5', className)}
    {...props}
  >
    {children}
  </div>
);

// ─── CardTitle ────────────────────────────────────────────────────────────────
export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className,
  ...props
}) => (
  <h3
    className={cn(
      'text-base font-semibold text-slate-800 dark:text-slate-100 leading-snug',
      className,
    )}
    {...props}
  >
    {children}
  </h3>
);

// ─── CardSubtitle ─────────────────────────────────────────────────────────────
export const CardSubtitle: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  children,
  className,
  ...props
}) => (
  <p
    className={cn(
      'text-xs text-slate-400 dark:text-slate-500 mt-0.5',
      className,
    )}
    {...props}
  >
    {children}
  </p>
);

// ─── CardContent ──────────────────────────────────────────────────────────────
export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn(className)} {...props}>
    {children}
  </div>
);

// ─── CardFooter ───────────────────────────────────────────────────────────────
export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={cn(
      'flex items-center justify-between pt-4 mt-4 border-t border-slate-200/60 dark:border-slate-800/70',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);
