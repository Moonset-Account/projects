import { OrderStatus } from '@/lib/types';

interface StatusBadgeProps {
  status: string;
}

const statusConfig: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: { label: '待确认', className: 'status-pending' },
  CONFIRMED: { label: '已确认', className: 'status-confirmed' },
  PREPARING: { label: '制作中', className: 'status-preparing' },
  READY: { label: '已就绪', className: 'status-ready' },
  DELIVERED: { label: '已交付', className: 'status-delivered' },
  CANCELLED: { label: '已取消', className: 'status-cancelled' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status as OrderStatus] || {
    label: status,
    className: 'bg-gray-100 text-gray-800',
  };

  return (
    <span className={`badge ${config.className}`}>
      {config.label}
    </span>
  );
}
