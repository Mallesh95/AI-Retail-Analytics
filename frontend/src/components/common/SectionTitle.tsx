import React from 'react';
import { cn } from '../../utils/cn';

interface SectionTitleProps {
  title:       string;
  subtitle?:   string;
  badge?:      React.ReactNode;
  actions?:    React.ReactNode;
  divider?:    boolean;
  className?:  string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  subtitle,
  badge,
  actions,
  divider   = false,
  className,
}) => (
  <div className={cn('flex flex-col gap-1', className)}>
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-snug truncate">
          {title}
        </h2>
        {badge}
      </div>
      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
      )}
    </div>

    {subtitle && (
      <p className="text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>
    )}

    {divider && <hr className="mt-2 divider" />}
  </div>
);
