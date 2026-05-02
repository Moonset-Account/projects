import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, isSameDay, isToday, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, startOfWeek, isBefore, isAfter, isSameMonth } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { OrderStatus, ProductionPhase, Order } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (date: Date | string, formatStr: string = 'yyyy-MM-dd') => {
  return format(new Date(date), formatStr, { locale: zhCN });
};

export const formatDateTime = (date: Date | string) => {
  return format(new Date(date), 'yyyy-MM-dd HH:mm', { locale: zhCN });
};

export const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`;
};

export const getOrderStatusLabel = (status: OrderStatus): string => {
  const labels: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: '待确认',
    [OrderStatus.CONFIRMED]: '已确认',
    [OrderStatus.IN_PRODUCTION]: '制作中',
    [OrderStatus.DELIVERED]: '已交付',
    [OrderStatus.COMPLETED]: '已完成',
    [OrderStatus.CANCELLED]: '已取消',
  };
  return labels[status];
};

export const getOrderStatusColor = (status: OrderStatus): string => {
  const colors: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
    [OrderStatus.IN_PRODUCTION]: 'bg-primary-100 text-primary-800',
    [OrderStatus.DELIVERED]: 'bg-purple-100 text-purple-800',
    [OrderStatus.COMPLETED]: 'bg-green-100 text-green-800',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
  };
  return colors[status];
};

export const getPhaseLabel = (phase: ProductionPhase): string => {
  const labels: Record<ProductionPhase, string> = {
    [ProductionPhase.BOOKED]: '已预约',
    [ProductionPhase.PRE_PRODUCTION]: '前期准备',
    [ProductionPhase.SHOOT_DAY]: '拍摄日',
    [ProductionPhase.POST_PRODUCTION]: '后期制作',
    [ProductionPhase.REVIEW]: '客户审核',
    [ProductionPhase.DELIVERY]: '交付中',
    [ProductionPhase.COMPLETED]: '已完成',
  };
  return labels[phase];
};

export const getPhaseColor = (phase: ProductionPhase): string => {
  const colors: Record<ProductionPhase, string> = {
    [ProductionPhase.BOOKED]: 'bg-gray-100 text-gray-800',
    [ProductionPhase.PRE_PRODUCTION]: 'bg-blue-100 text-blue-800',
    [ProductionPhase.SHOOT_DAY]: 'bg-yellow-100 text-yellow-800',
    [ProductionPhase.POST_PRODUCTION]: 'bg-primary-100 text-primary-800',
    [ProductionPhase.REVIEW]: 'bg-purple-100 text-purple-800',
    [ProductionPhase.DELIVERY]: 'bg-orange-100 text-orange-800',
    [ProductionPhase.COMPLETED]: 'bg-green-100 text-green-800',
  };
  return colors[phase];
};

export const getPhaseOrder = (): ProductionPhase[] => {
  return [
    ProductionPhase.BOOKED,
    ProductionPhase.PRE_PRODUCTION,
    ProductionPhase.SHOOT_DAY,
    ProductionPhase.POST_PRODUCTION,
    ProductionPhase.REVIEW,
    ProductionPhase.DELIVERY,
    ProductionPhase.COMPLETED,
  ];
};

export const getCalendarDays = (currentDate: Date) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  
  return eachDayOfInterval({
    start: startDate,
    end: monthEnd,
  });
};

export const getWeekDays = () => {
  return ['一', '二', '三', '四', '五', '六', '日'];
};

export const isDateInMonth = (date: Date, monthDate: Date) => {
  return isSameMonth(date, monthDate);
};

export const isTodayDate = (date: Date) => {
  return isToday(date);
};

export const isSameDate = (date1: Date, date2: Date) => {
  return isSameDay(date1, date2);
};

export const addMonth = (date: Date, months: number) => {
  return addMonths(date, months);
};

export const subtractMonth = (date: Date, months: number) => {
  return subMonths(date, months);
};

export const isDateConflicting = (date: Date, orders: Order[], excludeOrderId?: string): boolean => {
  return orders.some(order => {
    if (excludeOrderId && order.id === excludeOrderId) return false;
    if (order.status === OrderStatus.CANCELLED) return false;
    return isSameDay(new Date(order.shootDate), date);
  });
};

export const getOrdersForDate = (date: Date, orders: Order[]): Order[] => {
  return orders.filter(order => 
    isSameDay(new Date(order.shootDate), date) && 
    order.status !== OrderStatus.CANCELLED
  );
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11);
};

export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const isPaymentStatus = (order: Order) => {
  const total = order.package?.price || 0;
  if (order.totalPaid >= total) return 'paid';
  if (order.totalPaid > 0) return 'partial';
  return 'unpaid';
};

export const getDaysUntilDue = (dueDate: Date | string): number => {
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const isOverdue = (dueDate: Date | string): boolean => {
  return isAfter(new Date(), new Date(dueDate));
};
