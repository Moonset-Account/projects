'use client';

import { cn } from '@/lib/utils';

interface EmptyProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function Empty({
  title = '暂无数据',
  description = '这里还没有任何内容',
  icon,
  action,
  className,
}: EmptyProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        className
      )}
    >
      <div className="mb-4 text-gray-300">
        {icon || (
          <svg
            className="w-16 h-16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
        )}
      </div>
      <h3 className="text-base font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-4 max-w-xs">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

interface EmptySeatsProps {
  className?: string;
}

export function EmptySeats({ className }: EmptySeatsProps) {
  return (
    <Empty
      title="暂无可用座位"
      description="当前筛选条件下没有可用的座位，请尝试调整筛选条件"
      className={className}
    />
  );
}

interface EmptyBookingsProps {
  className?: string;
}

export function EmptyBookings({ className }: EmptyBookingsProps) {
  return (
    <Empty
      title="暂无预订记录"
      description="还没有任何预订记录，快去选择座位吧"
      className={className}
    />
  );
}

interface EmptyTransactionsProps {
  className?: string;
}

export function EmptyTransactions({ className }: EmptyTransactionsProps) {
  return (
    <Empty
      title="暂无交易记录"
      description="还没有任何交易记录"
      className={className}
    />
  );
}
