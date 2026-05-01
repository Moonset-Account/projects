import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isPast, differenceInDays, addDays } from "date-fns";
import { zhCN } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return format(new Date(date), "yyyy年MM月dd日", { locale: zhCN });
}

export function formatDateTime(date: Date | string) {
  return format(new Date(date), "yyyy年MM月dd日 HH:mm", { locale: zhCN });
}

export function formatRelativeTime(date: Date | string) {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: zhCN,
  });
}

export function getDaysUntilExpire(expireDate: Date | string): number {
  return differenceInDays(new Date(expireDate), new Date());
}

export function isExpiringSoon(expireDate: Date | string, threshold: number = 30): boolean {
  const days = getDaysUntilExpire(expireDate);
  return days <= threshold && days >= 0;
}

export function isExpired(expireDate: Date | string): boolean {
  return isPast(new Date(expireDate));
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function getStatusLabel(status: string): string {
  const statusMap: Record<string, string> = {
    COMPLETED: "已完成",
    LEAVE: "请假",
    MAKEUP: "补课",
    CANCELLED: "已取消",
  };
  return statusMap[status] || status;
}

export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    COMPLETED: "bg-accent-100 text-accent-700 border-accent-200",
    LEAVE: "bg-warning-100 text-warning-700 border-warning-200",
    MAKEUP: "bg-primary-100 text-primary-700 border-primary-200",
    CANCELLED: "bg-gray-100 text-gray-700 border-gray-200",
  };
  return colorMap[status] || "bg-gray-100 text-gray-700 border-gray-200";
}
