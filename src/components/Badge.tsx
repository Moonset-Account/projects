'use client';

import React from 'react';

const OrderStatus = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

type OrderStatusType = typeof OrderStatus[keyof typeof OrderStatus];

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'default';
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  const variantClasses = {
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
    default: 'bg-gray-100 text-gray-800',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

interface OrderStatusBadgeProps {
  status: string;
}

const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status }) => {
  const statusConfig: Record<
    string,
    { label: string; variant: BadgeProps['variant'] }
  > = {
    [OrderStatus.PENDING]: { label: '待派单', variant: 'warning' },
    [OrderStatus.ASSIGNED]: { label: '已派单', variant: 'info' },
    [OrderStatus.IN_PROGRESS]: { label: '进行中', variant: 'info' },
    [OrderStatus.COMPLETED]: { label: '已完成', variant: 'success' },
    [OrderStatus.CANCELLED]: { label: '已取消', variant: 'error' },
  };

  const config = statusConfig[status] || statusConfig[OrderStatus.PENDING];

  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export { Badge, OrderStatusBadge };
