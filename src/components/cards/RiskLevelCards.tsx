'use client';

import { RiskLevelData } from '@/types';
import { AlertTriangle, CheckCircle, Clock, TrendingDown, TrendingUp, Package } from 'lucide-react';

const riskLevelConfig = {
  LOW: {
    label: '低风险',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    borderColor: 'border-green-200',
    dotColor: 'bg-green-500',
    icon: CheckCircle,
  },
  MEDIUM: {
    label: '中等风险',
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-700',
    borderColor: 'border-yellow-200',
    dotColor: 'bg-yellow-500',
    icon: Clock,
  },
  HIGH: {
    label: '高风险',
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
    borderColor: 'border-red-200',
    dotColor: 'bg-red-500',
    icon: AlertTriangle,
  },
  CRITICAL: {
    label: '紧急风险',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-300',
    dotColor: 'bg-red-600',
    icon: AlertTriangle,
  },
};

interface RiskLevelCardProps {
  data: RiskLevelData;
  onClick?: () => void;
}

export function RiskLevelCard({ data, onClick }: RiskLevelCardProps) {
  const config = riskLevelConfig[data.riskLevel] || riskLevelConfig.LOW;
  const Icon = config.icon;

  const getStockStatus = () => {
    if (data.daysOfStock <= 7) return { text: '即将断货', icon: TrendingDown, color: 'text-red-600' };
    if (data.daysOfStock <= 14) return { text: '库存偏低', icon: TrendingDown, color: 'text-yellow-600' };
    if (data.daysOfStock >= 60) return { text: '库存过高', icon: TrendingUp, color: 'text-red-600' };
    return { text: '库存正常', icon: CheckCircle, color: 'text-green-600' };
  };

  const stockStatus = getStockStatus();
  const StatusIcon = stockStatus.icon;

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border-2 ${config.bgColor} ${config.borderColor} cursor-pointer hover:shadow-md transition-all`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${config.dotColor}`} />
          <span className={`text-sm font-medium ${config.textColor}`}>
            {config.label}
          </span>
        </div>
        <Icon className={`w-5 h-5 ${config.textColor}`} />
      </div>

      <div className="mb-3">
        <div className="text-sm font-bold text-gray-900">{data.skuCode}</div>
        <div className="text-xs text-gray-500 truncate">{data.skuName}</div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="flex items-center gap-1 mb-1">
            <StatusIcon className={`w-3 h-3 ${stockStatus.color}`} />
            <span className={`text-xs font-medium ${stockStatus.color}`}>
              {stockStatus.text}
            </span>
          </div>
          <div className="text-lg font-bold text-gray-900">
            {data.daysOfStock.toFixed(0)}
            <span className="text-xs text-gray-500 font-normal ml-1">天库存</span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1 mb-1">
            <Package className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-500">当前库存</span>
          </div>
          <div className="text-lg font-bold text-gray-900">
            {data.currentStock.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-xs text-gray-500">
            日均销量: <span className="font-medium text-gray-700">{data.avgDailySales.toFixed(1)}</span>
          </div>
          <div className="text-xs text-gray-500">
            在途: <span className="font-medium text-blue-600">{data.inTransitQty.toLocaleString()}</span>
          </div>
        </div>
        {data.recommendedQty > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-500">建议补货:</span>
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
              {data.recommendedQty.toLocaleString()} 件
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface RiskSummaryCardProps {
  riskSummary: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
    CRITICAL: number;
    total: number;
  };
}

export function RiskSummaryCard({ riskSummary }: RiskSummaryCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">风险等级分布</h3>
      <div className="space-y-3">
        {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => {
          const config = riskLevelConfig[level];
          const count = riskSummary[level] || 0;
          const percentage = riskSummary.total > 0 ? (count / riskSummary.total) * 100 : 0;

          return (
            <div key={level}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${config.dotColor}`} />
                  <span className="text-xs text-gray-600">{config.label}</span>
                </div>
                <span className="text-xs font-medium text-gray-900">
                  {count} ({percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${config.bgColor.replace('50', '500').replace('100', '500')} transition-all duration-500`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">总计 SKU</span>
          <span className="text-sm font-bold text-gray-900">{riskSummary.total}</span>
        </div>
      </div>
    </div>
  );
}
