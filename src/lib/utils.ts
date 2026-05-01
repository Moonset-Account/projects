import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const formatDate = (date: Date | string, formatStr: string = 'yyyy-MM-dd'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatStr, { locale: zhCN });
};

export const formatDateTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd HH:mm:ss', { locale: zhCN });
};

export const formatRelativeTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: zhCN });
};

export const getTimeRange = (range: '1h' | '6h' | '12h' | '24h' | '7d' | '30d'): { start: Date; end: Date } => {
  const end = new Date();
  const start = new Date();
  
  switch (range) {
    case '1h':
      start.setHours(start.getHours() - 1);
      break;
    case '6h':
      start.setHours(start.getHours() - 6);
      break;
    case '12h':
      start.setHours(start.getHours() - 12);
      break;
    case '24h':
      start.setHours(start.getHours() - 24);
      break;
    case '7d':
      start.setDate(start.getDate() - 7);
      break;
    case '30d':
      start.setDate(start.getDate() - 30);
      break;
  }
  
  return { start, end };
};

export const calculateHealthPercentage = (currentDays: number, expectedDays: number): number => {
  if (expectedDays <= 0) return 0;
  const remaining = Math.max(0, expectedDays - currentDays);
  return Math.round((remaining / expectedDays) * 100);
};

export const getStatusColor = (percentage: number): 'success' | 'warning' | 'danger' | 'info' => {
  if (percentage <= 10) return 'danger';
  if (percentage <= 30) return 'warning';
  if (percentage <= 50) return 'info';
  return 'success';
};

export const getStatusText = (percentage: number): string => {
  if (percentage <= 10) return '即将到期';
  if (percentage <= 30) return '需要关注';
  if (percentage <= 50) return '正常';
  return '状态良好';
};

export const roundToDecimals = (num: number, decimals: number = 2): number => {
  return Number(num.toFixed(decimals));
};

export const isValueInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

export const generateRandomValue = (min: number, max: number, decimals: number = 2): number => {
  const value = min + Math.random() * (max - min);
  return roundToDecimals(value, decimals);
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('zh-CN').format(num);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(amount);
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

export const calculateDaysBetween = (start: Date | string, end: Date | string): number => {
  const s = typeof start === 'string' ? new Date(start) : start;
  const e = typeof end === 'string' ? new Date(end) : end;
  const diffTime = Math.abs(e.getTime() - s.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const addDays = (date: Date | string, days: number): Date => {
  const d = typeof date === 'string' ? new Date(date) : new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

export const isToday = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

export const isPast = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d < new Date();
};

export const isFuture = (date: Date | string): boolean => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d > new Date();
};

export const chunkArray = <T>(array: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

export const sortByDate = <T>(array: T[], dateKey: keyof T, ascending: boolean = true): T[] => {
  return [...array].sort((a, b) => {
    const aDate = new Date(a[dateKey] as string | Date);
    const bDate = new Date(b[dateKey] as string | Date);
    return ascending ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
  });
};

export const groupByDate = <T>(array: T[], dateKey: keyof T): Record<string, T[]> => {
  return array.reduce((acc, item) => {
    const date = new Date(item[dateKey] as string | Date);
    const dateStr = formatDate(date, 'yyyy-MM-dd');
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(item);
    return acc;
  }, {} as Record<string, T[]>);
};
