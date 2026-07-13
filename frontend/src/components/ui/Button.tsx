import React from 'react';
import { cn } from '../../utils/cn';
import type { ButtonVariant, SizeVariant } from '../../types/common';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   ButtonVariant;
  size?:      SizeVariant;
  loading?:   boolean;
  iconLeft?:  React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  isLoading?: boolean; // backwards-compatible alias
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  outline:   'btn-outline',
  ghost:     'btn-ghost',
  danger:    'btn-danger',
};

const sizeClasses: Record<SizeVariant, string> = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
};

export const Button: React.FC<ButtonProps> = ({
  variant   = 'primary',
  size      = 'md',
  loading,
  isLoading,
  iconLeft,
  iconRight,
  fullWidth = false,
  disabled,
  children,
  className,
  ...props
}) => {
  const isSpinning = loading || isLoading;
  const isDisabled = disabled || isSpinning;

  return (
    <button
      className={cn(
        'btn',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      disabled={isDisabled}
      {...props}
    >
      {isSpinning ? (
        <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" />
      ) : (
        iconLeft && <span className="flex-shrink-0">{iconLeft}</span>
      )}
      {children && <span>{children}</span>}
      {!isSpinning && iconRight && (
        <span className="flex-shrink-0">{iconRight}</span>
      )}
    </button>
  );
};
