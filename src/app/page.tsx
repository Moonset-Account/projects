'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { TimeRangeFilter } from '@/components/filters/TimeRangeFilter';
import { WarehouseFilter } from '@/components/filters/WarehouseFilter';
import { SKUFilter } from '@/components/filters/SKUFilter';
import { LoadingState, LoadingCard, LoadingTable } from '@/components/states/LoadingState';
import { NoSalesDataEmpty, NoDataEmpty } from '@/components/states/EmptyState';
import { ApiErrorState } from '@/components/states/ErrorState';
import { SalesTrendChart, RevenueTrendChart, DailySalesBarChart } from '@/components/charts/SalesCharts';
import { RiskLevelCard, RiskSummaryCard } from '@/components/cards/RiskLevelCards';
import { DashboardSummaryCards } from '@/components/cards/SummaryCards';
import { SalesData, RestockRecommendation, RiskLevelData, TimeRange } from '@/types';
import { BarChart3, TrendingUp, AlertTriangle, RefreshCw, Filter } from 'lucide-react';

const timeRangeToDays: Record<TimeRange, number> = {
  '7d': 7,
  '14d': 14,
  '30d': 30,
  '60d': 60,
  '90d': 90,
};

export default function SalesAnalysisPage() {
  const { state } = useAppContext();
  const { filters, loading: contextLoading } = state;
  
  const [salesData, setSalesData] = useState<(SalesData & { sku?: any })[]>([]);
  const [recommendations, setRecommendations] = useState<RestockRecommendation[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeChartTab, setActiveChartTab] = useState<'trend' | 'revenue' | 'bar'>('trend');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const days = timeRangeToDays[filters.timeRange];
      const skuParams = filters.selectedSkus.length > 0
        ? filters.selectedSkus.map(id => `skuId=${id}`).join('&')
        : '';

      const [salesRes, recommendationsRes, dashboardRes] = await Promise.all([
        fetch(`/api/sales?days=${days}${skuParams ? `&${skuParams}` : ''}`),
        fetch('/api/recommendations'),
        fetch('/api/dashboard'),
      ]);

      if (salesRes.ok) {
        const salesJson = await salesRes.json();
        setSalesData(salesJson.data || []);
      }

      if (recommendationsRes.ok) {
        const recJson = await recommendationsRes.json();
        setRecommendations(recJson.data || []);
      }

      if (dashboardRes.ok) {
        const dashJson = await dashboardRes.json();
        setDashboardData(dashJson.data);
      }
    } catch (err) {
      setError('获取数据失败，请稍后重试');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters.timeRange, filters.selectedSkus]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const riskLevelData: RiskLevelData[] = recommendations.map((rec) => ({
    skuCode: rec.sku?.skuCode || 'Unknown',
    skuName: rec.sku?.name || 'Unknown',
    riskLevel: rec.riskLevel as any,
    daysOfStock: rec.daysOfStock,
    currentStock: rec.currentStock,
    inTransitQty: rec.inTransitQty,
    avgDailySales: rec.avgDailySales,
    recommendedQty: rec.recommendedQty,
  }));

  const hasSalesData = salesData.length > 0;

  if (loading && !hasSalesData && !dashboardData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          <LoadingCard />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
          <LoadingCard />
          <LoadingTable rows={5} cols={4} />
        </div>
      </div>
    );
  }

  if (error && !hasSalesData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ApiErrorState onRetry={fetchData} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-500" />
              SKU 动销速度分析
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              分析各 SKU 销售趋势，识别断货风险与压货预警
            </p>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            刷新数据
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">筛选条件</span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <TimeRangeFilter />
          <WarehouseFilter />
          <SKUFilter />
        </div>
      </div>

      {dashboardData && (
        <div className="mb-6">
          <DashboardSummaryCards data={dashboardData} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-500" />
                  销售趋势分析
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {filters.timeRange === '7d' ? '近7天' : 
                   filters.timeRange === '14d' ? '近14天' : 
                   filters.timeRange === '30d' ? '近30天' : 
                   filters.timeRange === '60d' ? '近60天' : '近90天'} 销售数据
                </p>
              </div>
              <div className="flex bg-gray-100 rounded-lg p-1">
                {[
                  { key: 'trend' as const, label: '销量趋势' },
                  { key: 'revenue' as const, label: '营收趋势' },
                  { key: 'bar' as const, label: '每日对比' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveChartTab(tab.key)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                      activeChartTab === tab.key
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <LoadingState message="加载图表数据..." />
            ) : hasSalesData ? (
              <div className="h-80">
                {activeChartTab === 'trend' && (
                  <SalesTrendChart
                    data={salesData}
                    selectedSkus={filters.selectedSkus}
                    height={320}
                  />
                )}
                {activeChartTab === 'revenue' && (
                  <RevenueTrendChart data={salesData} height={320} />
                )}
                {activeChartTab === 'bar' && (
                  <DailySalesBarChart data={salesData} height={320} />
                )}
              </div>
            ) : (
              <NoSalesDataEmpty />
            )}
          </div>
        </div>

        <div>
          {dashboardData && (
            <RiskSummaryCard riskSummary={dashboardData.riskSummary} />
          )}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              风险等级卡
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              各 SKU 库存风险评估与补货建议
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              高风险
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              中等
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              低风险
            </span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        ) : riskLevelData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {riskLevelData.map((data, index) => (
              <RiskLevelCard
                key={`${data.skuCode}-${index}`}
                data={data}
              />
            ))}
          </div>
        ) : (
          <NoDataEmpty description="暂无风险评估数据" />
        )}
      </div>

      <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-blue-900">图表交互说明</h3>
            <ul className="mt-2 text-sm text-blue-700 space-y-1">
              <li>• <strong>悬停查看详情:</strong> 将鼠标悬停在图表数据点上可查看具体数值</li>
              <li>• <strong>图例筛选:</strong> 点击图例中的 SKU 名称可显示/隐藏对应趋势线</li>
              <li>• <strong>时间范围切换:</strong> 使用顶部时间范围筛选器切换数据周期</li>
              <li>• <strong>多 SKU 对比:</strong> 在 SKU 筛选器中选择多个 SKU 进行横向对比分析</li>
              <li>• <strong>风险等级卡点击:</strong> 点击风险等级卡可查看详细补货建议</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
