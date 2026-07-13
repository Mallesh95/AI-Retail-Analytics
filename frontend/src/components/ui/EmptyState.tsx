import React from 'react';
import { cn } from '../../utils/cn';
import { InboxIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?:        React.ElementType;
  title:        string;
  description?: string;
  action?:      React.ReactNode;
  className?:   string;
  size?:        'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: { icon: 'h-10 w-10', box: 'h-16 w-16', title: 'text-sm', desc: 'text-xs', py: 'py-8' },
  md: { icon: 'h-12 w-12', box: 'h-20 w-20', title: 'text-base', desc: 'text-sm', py: 'py-12' },
  lg: { icon: 'h-14 w-14', box: 'h-24 w-24', title: 'text-lg', desc: 'text-base', py: 'py-16' },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = InboxIcon,
  title,
  description,
  action,
  className,
  size = 'md',
}) => {
  const s = sizeMap[size];
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center gap-4 px-6',
        s.py,
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800/80',
          s.box,
        )}
      >
        <Icon className={cn('text-slate-400 dark:text-slate-500', s.icon)} />
      </div>

      <div className="space-y-1.5 max-w-xs">
        <p className={cn('font-semibold text-slate-700 dark:text-slate-300', s.title)}>
          {title}
        </p>
        {description && (
          <p className={cn('text-slate-500 dark:text-slate-500 leading-relaxed', s.desc)}>
            {description}
          </p>
        )}
      </div>

      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
