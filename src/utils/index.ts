import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import * as XLSX from 'xlsx';
import { ValidationError, CaseStatus, PrintJobStatus, PrinterStatus } from '~/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

export function validateCaseData(data: Record<string, string>): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (!data.caseNumber || data.caseNumber.trim() === '') {
    errors.push({ field: 'caseNumber', message: '案件编号不能为空' });
  }
  
  if (!data.debtorName || data.debtorName.trim() === '') {
    errors.push({ field: 'debtorName', message: '债务人姓名不能为空' });
  }
  
  if (data.loanAmount) {
    const amount = parseFloat(data.loanAmount);
    if (isNaN(amount) || amount < 0) {
      errors.push({ field: 'loanAmount', message: '贷款金额必须为非负数字', value: data.loanAmount });
    }
  } else {
    errors.push({ field: 'loanAmount', message: '贷款金额不能为空' });
  }
  
  if (data.overdueAmount) {
    const amount = parseFloat(data.overdueAmount);
    if (isNaN(amount) || amount < 0) {
      errors.push({ field: 'overdueAmount', message: '逾期金额必须为非负数字', value: data.overdueAmount });
    }
  } else {
    errors.push({ field: 'overdueAmount', message: '逾期金额不能为空' });
  }
  
  if (data.overdueDays) {
    const days = parseInt(data.overdueDays);
    if (isNaN(days) || days < 0) {
      errors.push({ field: 'overdueDays', message: '逾期天数必须为非负整数', value: data.overdueDays });
    }
  } else {
    errors.push({ field: 'overdueDays', message: '逾期天数不能为空' });
  }
  
  if (data.debtorIdCard && data.debtorIdCard.trim() !== '') {
    const idCardPattern = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
    if (!idCardPattern.test(data.debtorIdCard.trim())) {
      errors.push({ field: 'debtorIdCard', message: '身份证号格式不正确', value: data.debtorIdCard });
    }
  }
  
  if (data.debtorPhone && data.debtorPhone.trim() !== '') {
    const phonePattern = /^1[3-9]\d{9}$/;
    if (!phonePattern.test(data.debtorPhone.trim())) {
      errors.push({ field: 'debtorPhone', message: '手机号格式不正确', value: data.debtorPhone });
    }
  }
  
  return errors;
}

export function parseExcelFile(file: File): Promise<{ headers: string[]; rows: Record<string, string>[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as (string | number)[][];
        
        if (jsonData.length < 2) {
          reject(new Error('Excel 文件至少需要包含表头行和一行数据'));
          return;
        }
        
        const headers = jsonData[0].map(h => String(h || ''));
        const rows = jsonData.slice(1).map((row, index) => {
          const rowData: Record<string, string> = {};
          headers.forEach((header, i) => {
            rowData[header] = String(row[i] ?? '');
          });
          rowData['_rowNumber'] = String(index + 2);
          return rowData;
        });
        
        resolve({ headers, rows });
      } catch (error) {
        reject(new Error('解析 Excel 文件失败: ' + (error as Error).message));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('读取文件失败'));
    };
    
    reader.readAsArrayBuffer(file);
  });
}

export function getStatusBadgeClass(status: CaseStatus | PrintJobStatus | PrinterStatus): string {
  const statusMap: Record<string, string> = {
    PENDING: 'bg-gray-100 text-gray-700',
    VALIDATED: 'bg-blue-100 text-blue-700',
    PRINTING: 'bg-yellow-100 text-yellow-700',
    PRINTED: 'bg-green-100 text-green-700',
    SHIPPED: 'bg-purple-100 text-purple-700',
    DELIVERED: 'bg-emerald-100 text-emerald-700',
    ERROR: 'bg-red-100 text-red-700',
    COMPLETED: 'bg-green-100 text-green-700',
    FAILED: 'bg-red-100 text-red-700',
    RETRYING: 'bg-orange-100 text-orange-700',
    ONLINE: 'bg-green-100 text-green-700',
    OFFLINE: 'bg-gray-100 text-gray-700',
    BUSY: 'bg-yellow-100 text-yellow-700',
  };
  
  return statusMap[status] || 'bg-gray-100 text-gray-700';
}

export function getStatusLabel(status: CaseStatus | PrintJobStatus | PrinterStatus): string {
  const labelMap: Record<string, string> = {
    PENDING: '待处理',
    VALIDATED: '已校验',
    PRINTING: '打印中',
    PRINTED: '已打印',
    SHIPPED: '已发货',
    DELIVERED: '已送达',
    ERROR: '错误',
    COMPLETED: '已完成',
    FAILED: '失败',
    RETRYING: '重试中',
    ONLINE: '在线',
    OFFLINE: '离线',
    BUSY: '繁忙',
  };
  
  return labelMap[status] || status;
}

export function maskIdCard(idCard: string): string {
  if (!idCard) return '';
  if (idCard.length < 8) return idCard;
  return idCard.slice(0, 6) + '********' + idCard.slice(-4);
}

export function maskPhone(phone: string): string {
  if (!phone) return '';
  if (phone.length < 7) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}
