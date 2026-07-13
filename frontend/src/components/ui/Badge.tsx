import React from 'react';
import { cn } from '../../utils/cn';
import type { ColorVariant } from '../../types/common';

interface BadgeProps {
  variant?:   ColorVariant;
  dot?:       boolean;
  children:   React.ReactNode;
  className?: string;
}

const variantClasses: Record<ColorVariant, string> = {
  primary: 'badge-primary',
  success: 'badge-success',
  warning: 'badge-warning',
  danger:  'badge-danger',
  accent:  'badge-accent',
  neutral: 'badge-neutral',
};

const dotColors: Record<ColorVariant, string> = {
  primary: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger:  'bg-danger-500',
  accent:  'bg-accent-500',
  neutral: 'bg-slate-400',
};

export const Badge: React.FC<BadgeProps> = ({
  variant   = 'neutral',
  dot       = false,
  children,
  className,
}) => (
  <span className={cn('badge', variantClasses[variant], className)}>
    {dot && (
      <span
        className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', dotColors[variant])}
      />
    )}
    {children}
  </span>
);
