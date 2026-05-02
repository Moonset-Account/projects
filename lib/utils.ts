import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { ReturnReason, TicketStatus, QualityRating, DispositionType, DefectType } from '@prisma/client';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd HH:mm', { locale: zhCN });
}

export function formatRelativeDate(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: zhCN });
}

export function formatMoney(amount: number | string | null | undefined): string {
  if (amount == null) return '¥0.00';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `¥${num.toFixed(2)}`;
}

export function generateTicketId(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${year}-${month}-${random}`;
}

export const RETURN_REASON_LABELS: Record<ReturnReason, string> = {
  QUALITY_ISSUE: '质量问题',
  WRONG_PRODUCT: '发错商品',
  WRONG_SIZE: '尺码不符',
  DAMAGED_IN_TRANSIT: '运输损坏',
  CUSTOMER_CHANGED_MIND: '客户改变主意',
  NOT_AS_DESCRIBED: '与描述不符',
  MISSING_PARTS: '缺少配件',
  EXPIRED: '过期',
  OTHER: '其他',
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  CREATED: '已创建',
  AWAITING_RETURN: '等待退货',
  IN_TRANSIT: '运输中',
  DELIVERED_WAREHOUSE: '已入库',
  UNDER_INSPECTION: '质检中',
  INSPECTION_COMPLETED: '质检完成',
  PROCESSED: '已处理',
  CANCELLED: '已取消',
  REFUNDED: '已退款',
  EXCHANGED: '已换货',
};

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = {
  CREATED: 'bg-blue-100 text-blue-800',
  AWAITING_RETURN: 'bg-yellow-100 text-yellow-800',
  IN_TRANSIT: 'bg-purple-100 text-purple-800',
  DELIVERED_WAREHOUSE: 'bg-cyan-100 text-cyan-800',
  UNDER_INSPECTION: 'bg-orange-100 text-orange-800',
  INSPECTION_COMPLETED: 'bg-teal-100 text-teal-800',
  PROCESSED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
  REFUNDED: 'bg-emerald-100 text-emerald-800',
  EXCHANGED: 'bg-indigo-100 text-indigo-800',
};

export const QUALITY_RATING_LABELS: Record<QualityRating, string> = {
  EXCELLENT: '优秀',
  GOOD: '良好',
  FAIR: '一般',
  POOR: '较差',
  UNACCEPTABLE: '不合格',
};

export const QUALITY_RATING_COLORS: Record<QualityRating, string> = {
  EXCELLENT: 'bg-emerald-100 text-emerald-800',
  GOOD: 'bg-green-100 text-green-800',
  FAIR: 'bg-yellow-100 text-yellow-800',
  POOR: 'bg-orange-100 text-orange-800',
  UNACCEPTABLE: 'bg-red-100 text-red-800',
};

export const DISPOSITION_TYPE_LABELS: Record<DispositionType, string> = {
  RESTOCK: '重新上架',
  DISCOUNT: '折扣销售',
  SCRAP: '报废',
  RETURN_TO_SUPPLIER: '退回供应商',
  DONATE: '捐赠',
};

export const DISPOSITION_TYPE_COLORS: Record<DispositionType, string> = {
  RESTOCK: 'bg-green-100 text-green-800',
  DISCOUNT: 'bg-blue-100 text-blue-800',
  SCRAP: 'bg-red-100 text-red-800',
  RETURN_TO_SUPPLIER: 'bg-orange-100 text-orange-800',
  DONATE: 'bg-purple-100 text-purple-800',
};

export const DEFECT_TYPE_LABELS: Record<DefectType, string> = {
  SCRATCH: '划痕',
  DENT: '凹陷',
  STAIN: '污渍',
  TEAR: '撕裂',
  CRACK: '裂纹',
  MISSING_PART: '缺少配件',
  FUNCTIONAL_ISSUE: '功能问题',
  COSMETIC: '外观问题',
  OTHER: '其他',
};

export const DEFECT_TYPE_COLORS: Record<DefectType, string> = {
  SCRATCH: 'bg-red-500',
  DENT: 'bg-orange-500',
  STAIN: 'bg-yellow-500',
  TEAR: 'bg-purple-500',
  CRACK: 'bg-pink-500',
  MISSING_PART: 'bg-indigo-500',
  FUNCTIONAL_ISSUE: 'bg-red-600',
  COSMETIC: 'bg-blue-500',
  OTHER: 'bg-gray-500',
};

export function getNextStatus(currentStatus: TicketStatus): TicketStatus | null {
  const statusFlow: TicketStatus[] = [
    TicketStatus.CREATED,
    TicketStatus.AWAITING_RETURN,
    TicketStatus.IN_TRANSIT,
    TicketStatus.DELIVERED_WAREHOUSE,
    TicketStatus.UNDER_INSPECTION,
    TicketStatus.INSPECTION_COMPLETED,
    TicketStatus.PROCESSED,
  ];
  
  const currentIndex = statusFlow.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === statusFlow.length - 1) {
    return null;
  }
  
  return statusFlow[currentIndex + 1];
}

export function getPreviousStatus(currentStatus: TicketStatus): TicketStatus | null {
  const statusFlow: TicketStatus[] = [
    TicketStatus.CREATED,
    TicketStatus.AWAITING_RETURN,
    TicketStatus.IN_TRANSIT,
    TicketStatus.DELIVERED_WAREHOUSE,
    TicketStatus.UNDER_INSPECTION,
    TicketStatus.INSPECTION_COMPLETED,
    TicketStatus.PROCESSED,
  ];
  
  const currentIndex = statusFlow.indexOf(currentStatus);
  if (currentIndex <= 0) {
    return null;
  }
  
  return statusFlow[currentIndex - 1];
}
