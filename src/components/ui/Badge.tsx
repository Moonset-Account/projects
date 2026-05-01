'use client';

import { cn } from '@/lib/utils';
import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    primary: 'bg-primary-100 text-primary-700',
    secondary: 'bg-gray-100 text-gray-700',
    success: 'bg-accent-100 text-accent-700',
    warning: 'bg-warning-100 text-warning-700',
    danger: 'bg-danger-100 text-danger-700',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

interface ProgressBadgeProps {
  current: number;
  total: number;
  showPercentage?: boolean;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'warning' | 'danger';
}

export function ProgressBadge({
  current,
  total,
  showPercentage = true,
  size = 'md',
  variant = 'primary',
}: ProgressBadgeProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  const remaining = total - current;

  let badgeVariant: BadgeProps['variant'] = 'primary';
  if (percentage >= 80) badgeVariant = 'warning';
  if (percentage >= 90) badgeVariant = 'danger';
  if (variant === 'warning') badgeVariant = 'warning';
  if (variant === 'danger') badgeVariant = 'danger';

  const heightSize = size === 'sm' ? 'h-2' : 'h-3';

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-sm">
        <span className="font-medium text-gray-700">
          {current}/{total} 课时
        </span>
        {showPercentage && (
          <Badge variant={badgeVariant} size="sm">
            {remaining > 0 ? `剩余 ${remaining} 节` : '已用完'}
          </Badge>
        )}
      </div>
      <div className={cn('w-full bg-gray-100 rounded-full overflow-hidden', heightSize)}>
        <div
          className={cn(
            'rounded-full transition-all duration-500',
            heightSize,
            percentage >= 90
              ? 'bg-danger-500'
              : percentage >= 70
              ? 'bg-warning-500'
              : 'bg-primary-500'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

interface HourTypeBadgeProps {
  type: 'regular' | 'bonus';
  count: number;
}

export function HourTypeBadge({ type, count }: HourTypeBadgeProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium',
        type === 'regular'
          ? 'bg-primary-50 text-primary-700 border border-primary-100'
          : 'bg-accent-50 text-accent-700 border border-accent-100'
      )}
    >
      <span
        className={cn(
          'w-2 h-2 rounded-full',
          type === 'regular' ? 'bg-primary-500' : 'bg-accent-500'
        )}
      />
      {type === 'regular' ? '常规' : '赠送'}: {count} 节
    </div>
  );
}
