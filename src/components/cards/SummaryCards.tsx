'use client';

import {
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  DollarSign,
  Box,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconBg: string;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
}

export function SummaryCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  iconBg,
  trend,
  subtitle,
}: SummaryCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl ${iconBg}`}>
          {icon}
        </div>
      </div>
      {(change !== undefined || changeLabel) && (
        <div className="mt-3 pt-3 border-t border-gray-50">
          <div className="flex items-center gap-2">
            {trend === 'up' && <ArrowUpRight className="w-4 h-4 text-green-500" />}
            {trend === 'down' && <ArrowDownRight className="w-4 h-4 text-red-500" />}
            {change !== undefined && (
              <span className={`text-sm font-medium ${
                trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {change > 0 ? '+' : ''}{change}%
              </span>
            )}
            {changeLabel && (
              <span className="text-xs text-gray-500">{changeLabel}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface DashboardSummaryCardsProps {
  data: {
    overview: {
      totalSkus: number;
      activeSkus: number;
      warehouses: number;
      totalInventory: number;
      reservedInventory: number;
      inboundInventory: number;
      inTransitShipments: number;
    };
    salesMetrics: {
      last30DaysUnits: number;
      last30DaysRevenue: number;
      avgDailyUnits: number;
    };
    riskSummary: {
      LOW: number;
      MEDIUM: number;
      HIGH: number;
      CRITICAL: number;
      total: number;
    };
  };
}

export function DashboardSummaryCards({ data }: DashboardSummaryCardsProps) {
  const { overview, salesMetrics, riskSummary } = data;
  const highRiskCount = riskSummary.HIGH + riskSummary.CRITICAL;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <SummaryCard
        title="活跃 SKU"
        value={overview.activeSkus}
        subtitle={`共 ${overview.totalSkus} 个 SKU`}
        icon={<Box className="w-5 h-5 text-blue-600" />}
        iconBg="bg-blue-50"
      />
      <SummaryCard
        title="可用库存"
        value={overview.totalInventory.toLocaleString()}
        subtitle={`预留 ${overview.reservedInventory.toLocaleString()} 件`}
        icon={<Package className="w-5 h-5 text-green-600" />}
        iconBg="bg-green-50"
      />
      <SummaryCard
        title="30天销量"
        value={salesMetrics.last30DaysUnits.toLocaleString()}
        subtitle={`日均 ${salesMetrics.avgDailyUnits.toFixed(1)} 件`}
        icon={<TrendingUp className="w-5 h-5 text-purple-600" />}
        iconBg="bg-purple-50"
        trend="up"
        change={12.5}
        changeLabel="较上月"
      />
      <SummaryCard
        title="高风险 SKU"
        value={highRiskCount}
        subtitle={`需要关注的库存风险`}
        icon={
          highRiskCount > 0 
            ? <AlertTriangle className="w-5 h-5 text-red-600" />
            : <CheckCircle className="w-5 h-5 text-green-600" />
        }
        iconBg={highRiskCount > 0 ? 'bg-red-50' : 'bg-green-50'}
      />
      <SummaryCard
        title="在途批次"
        value={overview.inTransitShipments}
        subtitle={`入库中 ${overview.inboundInventory.toLocaleString()} 件`}
        icon={<Clock className="w-5 h-5 text-orange-600" />}
        iconBg="bg-orange-50"
      />
      <SummaryCard
        title="30天营收"
        value={`$${(salesMetrics.last30DaysRevenue / 1000).toFixed(1)}k`}
        subtitle={`总销售额`}
        icon={<DollarSign className="w-5 h-5 text-emerald-600" />}
        iconBg="bg-emerald-50"
        trend="up"
        change={8.3}
        changeLabel="较上月"
      />
      <SummaryCard
        title="运营仓库"
        value={overview.warehouses}
        subtitle={`FBA 仓库数量`}
        icon={<Box className="w-5 h-5 text-indigo-600" />}
        iconBg="bg-indigo-50"
      />
      <SummaryCard
        title="风险分布"
        value={`${riskSummary.LOW} 低风险`}
        subtitle={`${riskSummary.MEDIUM} 中等 / ${riskSummary.HIGH} 高 / ${riskSummary.CRITICAL} 紧急`}
        icon={<AlertTriangle className="w-5 h-5 text-yellow-600" />}
        iconBg="bg-yellow-50"
      />
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
