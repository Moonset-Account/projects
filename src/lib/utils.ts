import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

export function generateLicenseKey(format: string = 'XXXXX-XXXXX-XXXXX-XXXXX'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let key = format;
  
  for (let i = 0; i < 5; i++) {
    let segment = '';
    for (let j = 0; j < 5; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    key = key.replace('XXXXX', segment);
  }
  
  return key;
}

export function generateBatchLicenseKeys(count: number, format?: string): string[] {
  const keys: string[] = [];
  const keySet = new Set<string>();
  
  while (keySet.size < count) {
    const key = generateLicenseKey(format);
    if (!keySet.has(key)) {
      keySet.add(key);
      keys.push(key);
    }
  }
  
  return keys;
}

export function formatDate(date: Date | string | null | undefined, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  if (!date) return '-';
  return dayjs(date).format(format);
}

export function formatRelativeTime(date: Date | string | null | undefined): string {
  if (!date) return '-';
  const now = dayjs();
  const target = dayjs(date);
  const diff = now.diff(target, 'second');
  
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} 天前`;
  
  return formatDate(target, 'YYYY-MM-DD');
}

export function calculateExpiryDate(
  validityDays: number,
  expiryStrategy: 'FROM_FIRST_USE' | 'FROM_GENERATION' | 'FROM_ACTIVATION',
  referenceDate?: Date
): Date {
  const baseDate = referenceDate || new Date();
  
  if (expiryStrategy === 'FROM_GENERATION') {
    return dayjs(baseDate).add(validityDays, 'day').toDate();
  }
  
  return dayjs(baseDate).add(validityDays, 'day').toDate();
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function truncateString(str: string, maxLength: number = 20): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function downloadAsCSV(data: any[], filename: string = 'export.csv') {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => 
        `"${String(row[header]).replace(/"/g, '""')}"`
      ).join(',')
    )
  ].join('\n');
  
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}
