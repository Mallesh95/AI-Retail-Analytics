import React from 'react';
import { cn } from '../../utils/cn';

interface SpinnerProps {
  size?:      'sm' | 'md' | 'lg' | 'xl';
  label?:     string;
  overlay?:   boolean;
  className?: string;
}

const sizeMap = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-[3px]',
  xl: 'h-16 w-16 border-4',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size    = 'md',
  label   = 'Loading…',
  overlay = false,
  className,
}) => {
  const spinner = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div
        className={cn(
          'rounded-full border-slate-200 dark:border-slate-700 border-t-primary-500 animate-spin',
          sizeMap[size],
        )}
        role="status"
        aria-label={label || 'Loading'}
      />
      {label && (
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 animate-pulse-soft">
          {label}
        </span>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 dark:bg-slate-950/60 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return spinner;
};

/** Alias used by existing ChartWrapper */
export const LoadingSpinner = Spinner;
