'use client';

import { TaskStatus, OrderStatus, TagStatus, CheckStatus, AbnormalType, Priority, ShelfStatus } from '@/lib/constants';

interface StatusBadgeProps {
  status: string;
  type?: 'task' | 'order' | 'tag' | 'check' | 'abnormal' | 'priority' | 'shelf' | 'inventory';
}

export default function StatusBadge({ status, type = 'task' }: StatusBadgeProps) {
  const getConfig = (): { label: string; color: string; bgColor: string } => {
    switch (type) {
      case 'order':
        switch (status) {
          case OrderStatus.PENDING:
            return { label: '待处理', color: 'text-gray-700', bgColor: 'bg-gray-100' };
          case OrderStatus.PICKING:
            return { label: '拣货中', color: 'text-blue-700', bgColor: 'bg-blue-100' };
          case OrderStatus.COMPLETED:
            return { label: '已完成', color: 'text-green-700', bgColor: 'bg-green-100' };
          case OrderStatus.CANCELLED:
            return { label: '已取消', color: 'text-red-700', bgColor: 'bg-red-100' };
        }
        break;
      case 'task':
        switch (status) {
          case TaskStatus.PENDING:
            return { label: '待拣货', color: 'text-gray-700', bgColor: 'bg-gray-100' };
          case TaskStatus.PICKING:
            return { label: '拣货中', color: 'text-blue-700', bgColor: 'bg-blue-100' };
          case TaskStatus.COMPLETED:
            return { label: '已完成', color: 'text-green-700', bgColor: 'bg-green-100' };
          case TaskStatus.SKIPPED:
            return { label: '已跳过', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
        }
        break;
      case 'tag':
        switch (status) {
          case TagStatus.OPEN:
            return { label: '待处理', color: 'text-red-700', bgColor: 'bg-red-100' };
          case TagStatus.IN_PROGRESS:
            return { label: '处理中', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
          case TagStatus.RESOLVED:
            return { label: '已解决', color: 'text-green-700', bgColor: 'bg-green-100' };
          case TagStatus.CLOSED:
            return { label: '已关闭', color: 'text-gray-700', bgColor: 'bg-gray-100' };
        }
        break;
      case 'check':
        switch (status) {
          case CheckStatus.PENDING:
            return { label: '待盘点', color: 'text-gray-700', bgColor: 'bg-gray-100' };
          case CheckStatus.IN_PROGRESS:
            return { label: '盘点中', color: 'text-blue-700', bgColor: 'bg-blue-100' };
          case CheckStatus.COMPLETED:
            return { label: '已完成', color: 'text-green-700', bgColor: 'bg-green-100' };
          case CheckStatus.DISCREPANCY:
            return { label: '有差异', color: 'text-red-700', bgColor: 'bg-red-100' };
        }
        break;
      case 'abnormal':
        switch (status) {
          case AbnormalType.SHORTAGE:
            return { label: '缺货', color: 'text-red-700', bgColor: 'bg-red-100' };
          case AbnormalType.MISPLACED:
            return { label: '错放', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
          case AbnormalType.DAMAGED:
            return { label: '损坏', color: 'text-orange-700', bgColor: 'bg-orange-100' };
          case AbnormalType.EXPIRED:
            return { label: '过期', color: 'text-purple-700', bgColor: 'bg-purple-100' };
          case AbnormalType.OTHER:
            return { label: '其他', color: 'text-gray-700', bgColor: 'bg-gray-100' };
        }
        break;
      case 'priority':
        switch (status) {
          case Priority.LOW:
            return { label: '低', color: 'text-gray-700', bgColor: 'bg-gray-100' };
          case Priority.NORMAL:
            return { label: '普通', color: 'text-blue-700', bgColor: 'bg-blue-100' };
          case Priority.HIGH:
            return { label: '高', color: 'text-orange-700', bgColor: 'bg-orange-100' };
          case Priority.URGENT:
            return { label: '紧急', color: 'text-red-700', bgColor: 'bg-red-100' };
        }
        break;
      case 'shelf':
        switch (status) {
          case ShelfStatus.ACTIVE:
            return { label: '正常', color: 'text-green-700', bgColor: 'bg-green-100' };
          case ShelfStatus.INACTIVE:
            return { label: '停用', color: 'text-gray-700', bgColor: 'bg-gray-100' };
          case ShelfStatus.MAINTENANCE:
            return { label: '维护', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
        }
        break;
      case 'inventory':
      default:
        return { label: status, color: 'text-gray-700', bgColor: 'bg-gray-100' };
    }
    return { label: status, color: 'text-gray-700', bgColor: 'bg-gray-100' };
  };

  const config = getConfig();

  return (
    <span className={`status-badge ${config.color} ${config.bgColor}`}>
      {config.label}
    </span>
  );
}
