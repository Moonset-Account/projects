'use client';

import { PhoneStatus, PHONE_STATUSES, RepairStatus } from '@/types';

interface StatusBadgeProps {
  status: PhoneStatus | RepairStatus;
  size?: 'sm' | 'md';
}

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  PENDING: { bg: 'bg-warning-50', text: 'text-warning-700', border: 'border-warning-200' },
  INSPECTION: { bg: 'bg-primary-50', text: 'text-primary-700', border: 'border-primary-200' },
  REPAIRING: { bg: 'bg-warning-50', text: 'text-warning-700', border: 'border-warning-200' },
  READY: { bg: 'bg-success-50', text: 'text-success-700', border: 'border-success-200' },
  SOLD: { bg: 'bg-success-50', text: 'text-success-700', border: 'border-success-200' },
  IN_PROGRESS: { bg: 'bg-primary-50', text: 'text-primary-700', border: 'border-primary-200' },
  COMPLETED: { bg: 'bg-success-50', text: 'text-success-700', border: 'border-success-200' },
};

const statusLabels: Record<string, string> = {
  PENDING: '待处理',
  INSPECTION: '质检中',
  REPAIRING: '维修中',
  READY: '可销售',
  SOLD: '已售出',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const colors = statusColors[status] || statusColors.PENDING;
  const label = statusLabels[status] || status;

  return (
    <span
      className={`inline-flex items-center rounded-md border ${colors.bg} ${colors.text} ${colors.border} ${sizeClasses[size]} font-medium`}
    >
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
          status === 'PENDING' || status === 'REPAIRING'
            ? 'bg-warning-500'
            : status === 'INSPECTION' || status === 'IN_PROGRESS'
            ? 'bg-primary-500'
            : 'bg-success-500'
        }`}
      />
      {label}
    </span>
  );
}
