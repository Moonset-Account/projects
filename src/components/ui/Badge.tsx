'use client';

import { cn } from '@/lib/utils';
import { BookingStatus, PowerStatus, TransactionType, UserRole } from '@prisma/client';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'secondary';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className,
}: BadgeProps) {
  const variantClasses = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-success-100 text-success-700',
    warning: 'bg-warning-100 text-warning-700',
    danger: 'bg-danger-100 text-danger-700',
    info: 'bg-primary-100 text-primary-700',
    secondary: 'bg-gray-100 text-gray-600',
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  );
}

interface BookingStatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

export function BookingStatusBadge({ status, className }: BookingStatusBadgeProps) {
  const config: Record<BookingStatus, { label: string; variant: BadgeProps['variant'] }> = {
    [BookingStatus.PENDING]: { label: '待签到', variant: 'warning' },
    [BookingStatus.ACTIVE]: { label: '进行中', variant: 'success' },
    [BookingStatus.COMPLETED]: { label: '已完成', variant: 'secondary' },
    [BookingStatus.CANCELLED]: { label: '已取消', variant: 'danger' },
    [BookingStatus.NO_SHOW]: { label: '爽约', variant: 'danger' },
  };

  const { label, variant } = config[status];
  return <Badge variant={variant} className={className}>{label}</Badge>;
}

interface PowerStatusBadgeProps {
  status: PowerStatus;
  className?: string;
}

export function PowerStatusBadge({ status, className }: PowerStatusBadgeProps) {
  const config: Record<PowerStatus, { label: string; variant: BadgeProps['variant'] }> = {
    [PowerStatus.ON]: { label: '通电', variant: 'success' },
    [PowerStatus.OFF]: { label: '断电', variant: 'secondary' },
    [PowerStatus.DISABLED]: { label: '禁用', variant: 'danger' },
  };

  const { label, variant } = config[status];
  return <Badge variant={variant} className={className}>{label}</Badge>;
}

interface TransactionTypeBadgeProps {
  type: TransactionType;
  amount: number;
  className?: string;
}

export function TransactionTypeBadge({ type, amount, className }: TransactionTypeBadgeProps) {
  const config: Record<TransactionType, { label: string; variant: BadgeProps['variant']; prefix: string }> = {
    [TransactionType.DEPOSIT]: { label: '充值', variant: 'success', prefix: '+' },
    [TransactionType.PAYMENT]: { label: '消费', variant: 'danger', prefix: '-' },
    [TransactionType.REFUND]: { label: '退款', variant: 'warning', prefix: '+' },
    [TransactionType.PROMOTION]: { label: '赠送', variant: 'info', prefix: '+' },
  };

  const { label, variant, prefix } = config[type];
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Badge variant={variant}>{label}</Badge>
      <span className={cn(
        'text-sm font-medium',
        variant === 'danger' ? 'text-danger-600' : 'text-success-600'
      )}>
        {prefix}¥{amount.toFixed(2)}
      </span>
    </div>
  );
}

interface UserRoleBadgeProps {
  role: UserRole;
  className?: string;
}

export function UserRoleBadge({ role, className }: UserRoleBadgeProps) {
  const config: Record<UserRole, { label: string; variant: BadgeProps['variant'] }> = {
    [UserRole.USER]: { label: '用户', variant: 'secondary' },
    [UserRole.MANAGER]: { label: '店长', variant: 'warning' },
    [UserRole.ADMIN]: { label: '管理员', variant: 'info' },
  };

  const { label, variant } = config[role];
  return <Badge variant={variant} className={className}>{label}</Badge>;
}
