import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });
}

export function calculateVolume(weight: number | null, reps: number | null): number {
  if (!weight || !reps) return 0;
  return weight * reps;
}

export function parseRepRange(reps: string): { min: number; max: number; avg: number } {
  const match = reps.match(/(\d+)-(\d+)/);
  if (match) {
    const min = parseInt(match[1]);
    const max = parseInt(match[2]);
    return { min, max, avg: (min + max) / 2 };
  }
  const num = parseInt(reps);
  return { min: num, max: num, avg: num };
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${mins}分钟`;
}

export function generateWeekDates(startDate: Date): Date[] {
  const dates: Date[] = [];
  const current = new Date(startDate);
  const day = current.getDay();
  const diff = current.getDate() - day + (day === 0 ? -6 : 1);
  current.setDate(diff);
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(current);
    d.setDate(current.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function getDaysOfWeek(): { name: string; shortName: string; order: number }[] {
  return [
    { name: '周一', shortName: '一', order: 1 },
    { name: '周二', shortName: '二', order: 2 },
    { name: '周三', shortName: '三', order: 3 },
    { name: '周四', shortName: '四', order: 4 },
    { name: '周五', shortName: '五', order: 5 },
    { name: '周六', shortName: '六', order: 6 },
    { name: '周日', shortName: '日', order: 7 },
  ];
}
