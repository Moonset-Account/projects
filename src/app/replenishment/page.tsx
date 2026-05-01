'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { LoadingState, LoadingCard, LoadingTable } from '@/components/states/LoadingState';
import { NoShipmentsEmpty, NoDataEmpty } from '@/components/states/EmptyState';
import { ApiErrorState } from '@/components/states/ErrorState';
import {
  ShipmentTimeline,
  ShipmentCard,
  ShipmentStatusSummary,
} from '@/components/shipments/ShipmentTimeline';
import {
  RestockRecommendationCard,
  RestockRecommendationList,
  ReplenishmentSummary,
} from '@/components/recommendations/RestockRecommendationCards';
import { DashboardSummaryCards } from '@/components/cards/SummaryCards';
import { Shipment, RestockRecommendation } from '@/types';
import {
  Package,
  Clock,
  TrendingUp,
  RefreshCw,
  Filter,
  ChevronRight,
  MapPin,
  Truck,
  Ship,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';

const shipmentStatusLabels: Record<string, string> = {
  'all': '全部状态',
  'CREATED': '已创建',
  'IN_TRANSIT': '运输中',
  'AT_PORT': '到港待清关',
  'CUSTOMS_CLEARANCE': '清关中',
  'DELIVERED': '已签收',
};

export default function ReplenishmentPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [recommendations, setRecommendations] = useState<RestockRecommendation[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'shipments' | 'recommendations'>('shipments');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [shipmentsRes, recommendationsRes, dashboardRes] = await Promise.all([
        fetch('/api/shipments?includeCompleted=true'),
        fetch('/api/recommendations'),
        fetch('/api/dashboard'),
      ]);

      if (shipmentsRes.ok) {
        const shipJson = await shipmentsRes.json();
        setShipments(shipJson.data || []);
        if (shipJson.data?.length > 0) {
          const inTransitShipments = shipJson.data.filter(
            (s: Shipment) => s.status !== 'DELIVERED'
          );
          setSelectedShipment(inTransitShipments[0] || shipJson.data[0]);
        }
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
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredShipments = statusFilter === 'all'
    ? shipments
    : shipments.filter(s => s.status === statusFilter);

  const inTransitShipments = shipments.filter(s => 
    ['IN_TRANSIT', 'AT_PORT', 'CUSTOMS_CLEARANCE', 'CREATED'].includes(s.status)
  );

  const urgentRecommendations = recommendations.filter(r =>
    r.riskLevel === 'HIGH' || r.riskLevel === 'CRITICAL'
  );

  if (loading && !shipments.length && !dashboardData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          <LoadingCard />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <LoadingCard />
            <LoadingCard />
          </div>
        </div>
      </div>
    );
  }

  if (error && !shipments.length) {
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
              <Package className="w-6 h-6 text-blue-500" />
              补货预测与在途跟踪
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              实时跟踪在途批次，智能计算建议补货量
            </p>
          </div>
          <div className="flex items-center gap-3">
            {urgentRecommendations.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-700">
                  <strong>{urgentRecommendations.length}</strong> 个 SKU 需要紧急补货
                </span>
              </div>
            )}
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
      </div>

      {dashboardData && (
        <div className="mb-6">
          <DashboardSummaryCards data={dashboardData} />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('shipments')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === 'shipments'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Truck className="w-4 h-4" />
              在途跟踪
              {inTransitShipments.length > 0 && (
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                  {inTransitShipments.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === 'recommendations'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              补货建议
              {urgentRecommendations.length > 0 && (
                <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                  {urgentRecommendations.length}
                </span>
              )}
            </button>
          </div>

          {activeTab === 'shipments' && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Object.entries(shipmentStatusLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'shipments' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Ship className="w-5 h-5 text-blue-500" />
                    在途批次列表
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    共 {filteredShipments.length} 个批次
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <LoadingCard key={i} />
                  ))}
                </div>
              ) : filteredShipments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                  {filteredShipments.map((shipment) => (
                    <ShipmentCard
                      key={shipment.id}
                      shipment={shipment}
                      onClick={() => setSelectedShipment(shipment)}
                      isSelected={selectedShipment?.id === shipment.id}
                    />
                  ))}
                </div>
              ) : (
                <NoShipmentsEmpty />
              )}
            </div>
          </div>

          <div className="space-y-6">
            <ShipmentStatusSummary shipments={shipments} />

            {selectedShipment && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <h3 className="text-sm font-semibold text-gray-900">物流时间线</h3>
                </div>
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900">
                    {selectedShipment.shipmentNumber}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {selectedShipment.sku?.skuCode} - {selectedShipment.sku?.name}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    数量: {selectedShipment.quantity.toLocaleString()} 件
                  </div>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  <ShipmentTimeline shipment={selectedShipment} />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    补货建议详情
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    基于动销速度和在途批次的智能计算
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <LoadingCard key={i} />
                  ))}
                </div>
              ) : recommendations.length > 0 ? (
                <div className="space-y-6">
                  {urgentRecommendations.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-red-600 mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        紧急补货 ({urgentRecommendations.length})
                      </h3>
                      <RestockRecommendationList
                        recommendations={urgentRecommendations}
                        showOnlyActionable={true}
                      />
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      全部建议 ({recommendations.length})
                    </h3>
                    <RestockRecommendationList
                      recommendations={recommendations.filter(r =>
                        !['HIGH', 'CRITICAL'].includes(r.riskLevel)
                      )}
                    />
                  </div>
                </div>
              ) : (
                <NoDataEmpty description="暂无补货建议数据" />
              )}
            </div>
          </div>

          <div className="space-y-6">
            <ReplenishmentSummary recommendations={recommendations} />

            <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-blue-900">补货建议说明</h3>
                  <ul className="mt-2 text-sm text-blue-700 space-y-1">
                    <li>• <strong>建议补货量:</strong> 基于日均销量 × 交货期 + 安全库存计算</li>
                    <li>• <strong>在途批次:</strong> 已计算在未来库存中，避免重复补货</li>
                    <li>• <strong>风险等级:</strong> 根据可售天数自动评估</li>
                    <li>• <strong>≤ 7天:</strong> 紧急风险，需立即补货</li>
                    <li>• <strong>≤ 14天:</strong> 高风险，建议安排补货</li>
                    <li>• <strong>≥ 60天:</strong> 库存过高，注意压货风险</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 bg-gray-50 rounded-xl border border-gray-200 p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">关键图表交互验证说明</h3>
            <ul className="mt-2 text-sm text-gray-600 space-y-1">
              <li>1. <strong>批次卡片点击:</strong> 点击左侧任意批次卡片，右侧时间线会同步更新显示该批次的详细物流节点</li>
              <li>2. <strong>状态筛选:</strong> 使用顶部状态下拉菜单筛选不同状态的批次（已创建/运输中/到港/清关/已签收）</li>
              <li>3. <strong>时间线交互:</strong> 时间线中已完成的节点显示绿色勾选，当前进行中的节点高亮显示</li>
              <li>4. <strong>补货建议切换:</strong> 点击顶部「补货建议」标签页查看智能计算的补货建议</li>
              <li>5. <strong>风险等级排序:</strong> 补货建议卡片按风险等级排序，紧急风险和高风险优先显示</li>
              <li>6. <strong>数据联动:</strong> 建议补货量自动考虑在途批次数量，避免重复计算</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
