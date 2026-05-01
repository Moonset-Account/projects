import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isPast, differenceInMinutes, addMinutes } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | { toNumber: () => number }): string {
  const num = typeof amount === 'number' ? amount : amount.toNumber();
  return `¥${num.toFixed(2)}`;
}

export function formatDateTime(date: Date | string): string {
  return format(new Date(date), 'yyyy-MM-dd HH:mm', { locale: zhCN });
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'yyyy-MM-dd', { locale: zhCN });
}

export function formatTime(date: Date | string): string {
  return format(new Date(date), 'HH:mm', { locale: zhCN });
}

export function formatRelativeTime(date: Date | string): string {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: zhCN,
  });
}

export function getCountdown(endTime: Date | string): {
  hours: number;
  minutes: number;
  totalMinutes: number;
  isExpired: boolean;
} {
  const end = new Date(endTime);
  const now = new Date();
  const diff = differenceInMinutes(end, now);

  if (diff <= 0) {
    return { hours: 0, minutes: 0, totalMinutes: 0, isExpired: true };
  }

  return {
    hours: Math.floor(diff / 60),
    minutes: diff % 60,
    totalMinutes: diff,
    isExpired: false,
  };
}

export function getTimeSlotOptions(): { label: string; value: number }[] {
  const options = [];
  for (let hour = 8; hour <= 22; hour++) {
    options.push({
      label: `${hour.toString().padStart(2, '0')}:00`,
      value: hour,
    });
  }
  return options;
}

export function getDurationOptions(): { label: string; value: number }[] {
  return [
    { label: '1 小时', value: 1 },
    { label: '2 小时', value: 2 },
    { label: '3 小时', value: 3 },
    { label: '4 小时', value: 4 },
    { label: '半天 (4.5 小时)', value: 4.5 },
    { label: '全天 (8 小时)', value: 8 },
  ];
}

export function generateTimeSlots(startHour: number = 8, endHour: number = 22): { start: string; end: string }[] {
  const slots = [];
  for (let hour = startHour; hour < endHour; hour++) {
    slots.push({
      start: `${hour.toString().padStart(2, '0')}:00`,
      end: `${(hour + 1).toString().padStart(2, '0')}:00`,
    });
  }
  return slots;
}
