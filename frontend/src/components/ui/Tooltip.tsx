import React from 'react';
import { cn } from '../../utils/cn';

interface TooltipProps {
  content:    string;
  children:   React.ReactNode;
  position?:  'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

const positionClasses = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full  left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2  mr-2',
  right:  'left-full  top-1/2 -translate-y-1/2  ml-2',
};

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position  = 'top',
  className,
}) => (
  <div className={cn('relative inline-flex group', className)}>
    {children}
    <div
      className={cn(
        'absolute z-50 px-2.5 py-1.5 text-xs font-medium rounded-lg shadow-lg whitespace-nowrap pointer-events-none',
        'bg-slate-800 dark:bg-slate-700 text-white',
        'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100',
        'transition-all duration-150',
        positionClasses[position],
      )}
      role="tooltip"
    >
      {content}
    </div>
  </div>
);
