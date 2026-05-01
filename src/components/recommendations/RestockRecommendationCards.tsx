'use client';

import { RestockRecommendation, RiskLevelData } from '@/types';
import {
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  TrendingUp,
  Package,
  Clock,
  DollarSign,
  ChevronRight,
  Info,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const riskLevelColors = {
  LOW: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
    icon: CheckCircle,
    progressBg: 'bg-green-200',
    progressFill: 'bg-green-500',
  },
  MEDIUM: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
    icon: Clock,
    progressBg: 'bg-yellow-200',
    progressFill: 'bg-yellow-500',
  },
  HIGH: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    icon: AlertTriangle,
    progressBg: 'bg-red-200',
    progressFill: 'bg-red-500',
  },
  CRITICAL: {
    bg: 'bg-red-100',
    border: 'border-red-300',
    text: 'text-red-800',
    icon: AlertTriangle,
    progressBg: 'bg-red-300',
    progressFill: 'bg-red-600',
  },
};

interface RestockRecommendationCardProps {
  recommendation: RestockRecommendation;
  onAction?: () => void;
}

export function RestockRecommendationCard({
  recommendation,
  onAction,
}: RestockRecommendationCardProps) {
  const config = riskLevelColors[recommendation.riskLevel as keyof typeof riskLevelColors] || riskLevelColors.LOW;
  const Icon = config.icon;

  const getStockStatus = () => {
    const days = recommendation.daysOfStock;
    if (days <= 7) return { label: '紧急断货', color: 'text-red-600', urgent: true };
    if (days <= 14) return { label: '库存偏低', color: 'text-yellow-600', urgent: false };
    if (days >= 60) return { label: '库存过高', color: 'text-red-600', urgent: false };
    return { label: '库存正常', color: 'text-green-600', urgent: false };
  };

  const stockStatus = getStockStatus();

  const getRecommendedAction = () => {
    if (recommendation.recommendedQty > 0) {
      if (recommendation.riskLevel === 'HIGH' || recommendation.riskLevel === 'CRITICAL') {
        return { label: '立即补货', variant: 'primary' as const };
      }
      return { label: '建议补货', variant: 'secondary' as const };
    }
    return { label: '暂无需补货', variant: 'success' as const };
  };

  const action = getRecommendedAction();

  return (
    <div className={`p-5 rounded-xl border ${config.bg} ${config.border}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${config.bg} border ${config.border}`}>
            <Icon className={`w-5 h-5 ${config.text}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">{recommendation.sku?.skuCode}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text} border ${config.border}`}>
                {recommendation.riskLevel === 'LOW' ? '低风险' : 
                 recommendation.riskLevel === 'MEDIUM' ? '中等风险' :
                 recommendation.riskLevel === 'HIGH' ? '高风险' : '紧急风险'}
              </span>
            </div>
            <p className="text-sm text-gray-500">{recommendation.sku?.name}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Package className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">当前库存</span>
            </div>
            <div className="text-lg font-bold text-gray-900">
              {recommendation.currentStock.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">日均销量</span>
            </div>
            <div className="text-lg font-bold text-gray-900">
              {recommendation.avgDailySales.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Clock className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">可售天数</span>
            </div>
            <div className={`text-lg font-bold ${stockStatus.color}`}>
              {recommendation.daysOfStock.toFixed(0)} 天
            </div>
          </div>
        </div>

        <div className="p-3 bg-white bg-opacity-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500">库存健康度</span>
            <span className={`text-xs font-medium ${stockStatus.color}`}>
              {stockStatus.label}
            </span>
          </div>
          <div className={`h-2 rounded-full ${config.progressBg} overflow-hidden`}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${config.progressFill}`}
              style={{
                width: `${Math.min(100, Math.max(0, (recommendation.daysOfStock / 90) * 100))}%`,
              }}
            />
          </div>
        </div>

        {recommendation.inTransitQty > 0 && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
            <Package className="w-4 h-4 text-blue-500" />
            <span className="text-sm text-blue-700">
              在途 <strong>{recommendation.inTransitQty.toLocaleString()}</strong> 件即将入库
            </span>
          </div>
        )}

        {recommendation.recommendedQty > 0 && (
          <div className="p-4 bg-white bg-opacity-60 rounded-lg border border-dashed border-gray-300">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">建议补货</span>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded">
                    {recommendation.recommendedQty.toLocaleString()} 件
                  </span>
                </div>
                <p className="text-sm text-gray-600">{recommendation.reason}</p>
              </div>
            </div>
          </div>
        )}

        {onAction && (
          <button
            onClick={onAction}
            className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              action.variant === 'primary'
                ? 'bg-red-500 text-white hover:bg-red-600'
                : action.variant === 'secondary'
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-green-500 text-white hover:bg-green-600'
            }`}
          >
            {action.label}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

interface RestockRecommendationListProps {
  recommendations: RestockRecommendation[];
  showOnlyActionable?: boolean;
}

export function RestockRecommendationList({
  recommendations,
  showOnlyActionable = false,
}: RestockRecommendationListProps) {
  const filtered = showOnlyActionable
    ? recommendations.filter(r => r.recommendedQty > 0)
    : recommendations;

  const sorted = [...filtered].sort((a, b) => {
    const priority = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    const aPriority = priority[a.riskLevel as keyof typeof priority] || 3;
    const bPriority = priority[b.riskLevel as keyof typeof priority] || 3;
    if (aPriority !== bPriority) return aPriority - bPriority;
    return a.daysOfStock - b.daysOfStock;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {sorted.map((rec) => (
        <RestockRecommendationCard
          key={rec.id}
          recommendation={rec}
          onAction={() => console.log('Action clicked for:', rec.sku?.skuCode)}
        />
      ))}
    </div>
  );
}

interface ReplenishmentSummaryProps {
  recommendations: RestockRecommendation[];
}

export function ReplenishmentSummary({ recommendations }: ReplenishmentSummaryProps) {
  const urgentCount = recommendations.filter(r => 
    r.riskLevel === 'HIGH' || r.riskLevel === 'CRITICAL'
  ).length;

  const totalRecommendedQty = recommendations
    .filter(r => r.recommendedQty > 0)
    .reduce((sum, r) => sum + r.recommendedQty, 0);

  const avgDaysOfStock = recommendations.length > 0
    ? recommendations.reduce((sum, r) => sum + r.daysOfStock, 0) / recommendations.length
    : 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">补货建议摘要</h3>
      
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">{urgentCount}</div>
          <div className="text-xs text-red-600">紧急补货</div>
        </div>
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {totalRecommendedQty.toLocaleString()}
          </div>
          <div className="text-xs text-blue-600">建议补货总量</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {avgDaysOfStock.toFixed(0)}
          </div>
          <div className="text-xs text-green-600">平均可售天数</div>
        </div>
      </div>

      <div className="space-y-2">
        {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => {
          const count = recommendations.filter(r => r.riskLevel === level).length;
          if (count === 0) return null;

          const config = riskLevelColors[level];
          const Icon = config.icon;
          const label = level === 'CRITICAL' ? '紧急' :
                       level === 'HIGH' ? '高' :
                       level === 'MEDIUM' ? '中' : '低';

          return (
            <div key={level} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${config.text}`} />
                <span className="text-sm text-gray-600">{label}风险 SKU</span>
              </div>
              <span className={`text-sm font-medium ${config.text}`}>{count} 个</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
