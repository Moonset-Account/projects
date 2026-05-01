import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusBadge(status: string): {
  label: string;
  className: string;
} {
  const statusMap: Record<string, { label: string; className: string }> = {
    PENDING: { label: '待处理', className: 'badge badge-warning' },
    VERIFYING: { label: '核实中', className: 'badge badge-primary' },
    VERIFIED: { label: '已核实', className: 'badge badge-success' },
    REJECTED: { label: '已拒绝', className: 'badge badge-danger' },
    AVAILABLE: { label: '可预约', className: 'badge badge-success' },
    BUSY: { label: '已预约', className: 'badge badge-primary' },
    SCHEDULED: { label: '已预约', className: 'badge badge-primary' },
    CONFIRMED: { label: '已确认', className: 'badge badge-success' },
    IN_PROGRESS: { label: '进行中', className: 'badge badge-warning' },
    COMPLETED: { label: '已完成', className: 'badge badge-success' },
    CANCELLED: { label: '已取消', className: 'badge badge-gray' },
    NO_SHOW: { label: '未出席', className: 'badge badge-danger' },
    APPROVED: { label: '已通过', className: 'badge badge-success' },
    REVIEWING: { label: '审核中', className: 'badge badge-warning' },
  };
  
  return statusMap[status] || { label: status, className: 'badge badge-gray' };
}

export function getRiskTagColor(tag: string): string {
  const highRiskTags = ['犯罪记录', '不良信用', '客户投诉记录', '虚假简历'];
  const mediumRiskTags = ['经验不足', '技能不全', '证书过期'];
  
  if (highRiskTags.includes(tag)) return 'bg-danger-100 text-danger-800';
  if (mediumRiskTags.includes(tag)) return 'bg-warning-100 text-warning-800';
  return 'bg-gray-100 text-gray-800';
}

export function calculateAverageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  return ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
}

export function maskPhone(phone: string): string {
  if (phone.length < 7) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

export function maskIdCard(idCard: string): string {
  if (idCard.length < 10) return idCard;
  return idCard.slice(0, 6) + '********' + idCard.slice(-4);
}
