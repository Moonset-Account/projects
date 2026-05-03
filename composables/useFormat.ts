export function useFormat() {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
    }).format(amount);
  };

  const formatNumber = (num: number, decimals: number = 2): string => {
    return new Intl.NumberFormat('zh-CN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const formatDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  };

  const formatDateTime = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  const formatPercentage = (value: number, total: number): string => {
    if (total === 0) return '0%';
    return `${Math.round((value / total) * 100)}%`;
  };

  const getStockStatus = (current: number, minThreshold: number): {
    status: 'normal' | 'low' | 'critical' | 'out';
    label: string;
    color: string;
  } => {
    if (current <= 0) {
      return { status: 'out', label: '缺货', color: 'text-red-600' };
    }
    if (current <= minThreshold * 0.3) {
      return { status: 'critical', label: '严重不足', color: 'text-orange-600' };
    }
    if (current <= minThreshold) {
      return { status: 'low', label: '库存不足', color: 'text-yellow-600' };
    }
    return { status: 'normal', label: '正常', color: 'text-green-600' };
  };

  return {
    formatCurrency,
    formatNumber,
    formatDate,
    formatDateTime,
    formatPercentage,
    getStockStatus,
  };
}
