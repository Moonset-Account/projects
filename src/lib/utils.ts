import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import { CertificateStatus } from '@prisma/client';

export function generateCertificateNumber(): string {
  const prefix = 'LAC';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export async function generateQRCode(url: string): Promise<string> {
  try {
    return await QRCode.toDataURL(url, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    return '';
  }
}

export function getStatusLabel(status: CertificateStatus): string {
  const labels: Record<CertificateStatus, string> = {
    [CertificateStatus.PENDING]: '待审核',
    [CertificateStatus.AUTHENTIC]: '正品',
    [CertificateStatus.FAKE]: '仿品',
    [CertificateStatus.REVOKED]: '已撤销',
  };
  return labels[status] || '未知';
}

export function getStatusColor(status: CertificateStatus): string {
  const colors: Record<CertificateStatus, string> = {
    [CertificateStatus.PENDING]: 'bg-status-pending text-white',
    [CertificateStatus.AUTHENTIC]: 'bg-status-authentic text-white',
    [CertificateStatus.FAKE]: 'bg-status-fake text-white',
    [CertificateStatus.REVOKED]: 'bg-status-revoked text-white',
  };
  return colors[status] || 'bg-gray-500 text-white';
}

export function getStatusBorderColor(status: CertificateStatus): string {
  const colors: Record<CertificateStatus, string> = {
    [CertificateStatus.PENDING]: 'border-status-pending',
    [CertificateStatus.AUTHENTIC]: 'border-status-authentic',
    [CertificateStatus.FAKE]: 'border-status-fake',
    [CertificateStatus.REVOKED]: 'border-status-revoked',
  };
  return colors[status] || 'border-gray-500';
}

export function formatDate(date: Date | null | undefined): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(date: Date | null | undefined): string {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateId(): string {
  return uuidv4();
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
