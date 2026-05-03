'use client';

import { TrendingUp, TrendingDown, Smartphone, DollarSign, Package } from 'lucide-react';

type ColorType = 'primary' | 'success' | 'warning' | 'danger';

interface ProfitSummaryProps {
  summary: {
    totalPhones: number;
    totalPurchase: number;
    totalRepairCost: number;
    totalSale: number;
    totalProfit: number;
    soldCount: number;
    avgProfitPerSale: number;
  };
}

interface StatItem {
  label: string;
  value: number | string;
  icon: any;
  color: ColorType;
  suffix?: string;
  highlight?: boolean;
}

export default function ProfitSummary({ summary }: ProfitSummaryProps) {
  const stats: StatItem[] = [
    {
      label: '总手机数',
      value: summary.totalPhones,
      icon: Smartphone,
      color: 'primary',
    },
    {
      label: '已售出',
      value: summary.soldCount,
      icon: Package,
      color: 'success',
    },
    {
      label: '总销售额',
      value: `¥${summary.totalSale.toFixed(0)}`,
      icon: DollarSign,
      color: 'primary',
      suffix: '',
    },
    {
      label: '收购总成本',
      value: `¥${summary.totalPurchase.toFixed(0)}`,
      icon: TrendingDown,
      color: 'danger',
      suffix: '',
    },
    {
      label: '维修总成本',
      value: `¥${summary.totalRepairCost.toFixed(0)}`,
      icon: TrendingDown,
      color: 'warning',
      suffix: '',
    },
    {
      label: '总利润',
      value: `¥${summary.totalProfit.toFixed(0)}`,
      icon: TrendingUp,
      color: 'success',
      suffix: '',
      highlight: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        const colorClasses = {
          primary: 'bg-primary-50 text-primary-600',
          success: 'bg-success-50 text-success-600',
          warning: 'bg-warning-50 text-warning-600',
          danger: 'bg-danger-50 text-danger-600',
        };

        return (
          <div
            key={index}
            className={`stat-card ${stat.highlight ? 'border-primary-500 border-2' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">{stat.label}</p>
                <p className={`stat-value ${stat.highlight ? 'text-success-600' : ''}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[stat.color]}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
            {stat.label === '总利润' && summary.soldCount > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                平均每台利润: ¥{summary.avgProfitPerSale.toFixed(0)}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
