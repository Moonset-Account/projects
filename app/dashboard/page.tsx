'use client';

import { useState, useEffect } from 'react';
import {
  Package,
  ClipboardCheck,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { EmptyDashboardData } from '@/components/Empty';
import {
  TICKET_STATUS_LABELS,
  QUALITY_RATING_LABELS,
  DISPOSITION_TYPE_LABELS,
  formatMoney,
  formatRelativeDate,
} from '@/lib/utils';

interface DashboardData {
  summary: {
    totalTickets: number;
    totalInspections: number;
    totalCostLoss: number;
    totalEstimatedValue: number;
    totalRepairCost: number;
  };
  ticketsByStatus: Record<string, number>;
  qualityRatings: Array<{
    rating: string;
    count: number;
    totalCostLoss: number;
    totalEstimatedValue: number;
  }>;
  dispositions: Array<{
    disposition: string;
    count: number;
    totalCostLoss: number;
  }>;
  recentTickets: Array<{
    id: string;
    orderNumber: string;
    productName: string;
    status: string;
    purchasePrice: number;
    createdAt: string;
    hasInspection: boolean;
  }>;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      const response = await fetch('/api/dashboard');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || '获取看板数据失败');
      }
    } catch (err) {
      setError('网络连接失败，请检查网络');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  const hasData = data && (
    data.summary.totalTickets > 0 ||
    data.summary.totalInspections > 0
  );

  const statusChartData = data?.ticketsByStatus
    ? Object.entries(data.ticketsByStatus).map(([status, count]) => ({
        name: TICKET_STATUS_LABELS[status as keyof typeof TICKET_STATUS_LABELS] || status,
        count,
      }))
    : [];

  const ratingChartData = data?.qualityRatings?.map((item) => ({
    name: QUALITY_RATING_LABELS[item.rating as keyof typeof QUALITY_RATING_LABELS] || item.rating,
    count: item.count,
    costLoss: item.totalCostLoss,
    estimatedValue: item.totalEstimatedValue,
  })) || [];

  const dispositionChartData = data?.dispositions?.map((item, index) => ({
    name: DISPOSITION_TYPE_LABELS[item.disposition as keyof typeof DISPOSITION_TYPE_LABELS] || item.disposition,
    value: item.count,
    costLoss: item.totalCostLoss,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">数据看板</h1>
          <p className="text-gray-500 mt-1">售后数据分析与成本损失统计</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg transition-colors font-medium disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? '刷新中...' : '刷新数据'}
        </button>
      </div>

      {loading ? (
        <Loading fullPage message="正在加载看板数据..." />
      ) : error ? (
        <Error message={error} onRetry={handleRefresh} fullPage />
      ) : !hasData ? (
        <EmptyDashboardData />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">总工单数量</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {data?.summary.totalTickets || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-primary-600" />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                {data?.recentTickets?.length || 0} 个最近创建
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">已完成质检</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-1">
                    {data?.summary.totalInspections || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                质检完成率: {data?.summary.totalTickets
                  ? `${((data.summary.totalInspections / data.summary.totalTickets) * 100).toFixed(1)}%`
                  : '-'
                }
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">总成本损失</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">
                    {formatMoney(data?.summary.totalCostLoss)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
              </div>
              {data?.summary.totalRepairCost && data.summary.totalRepairCost > 0 && (
                <p className="text-xs text-gray-400 mt-3">
                  含维修成本: {formatMoney(data.summary.totalRepairCost)}
                </p>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">预估剩余价值</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">
                    {formatMoney(data?.summary.totalEstimatedValue)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                可回收价值统计
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-400" />
                  工单状态分布
                </h3>
              </div>
              <div className="p-4 h-80">
                {statusChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={100}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        }}
                      />
                      <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    暂无数据
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-gray-400" />
                  处置建议分布
                </h3>
              </div>
              <div className="p-4 h-80">
                {dispositionChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dispositionChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {dispositionChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any, name: string, props: any) => [
                          `${value} 件 - 成本损失: ${formatMoney(props.payload.costLoss)}`,
                          name,
                        ]}
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    暂无数据
                  </div>
                )}
              </div>
            </div>
          </div>

          {ratingChartData.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-gray-400" />
                  质检评级与价值分析
                </h3>
              </div>
              <div className="p-4 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ratingChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: any, name: string) => {
                        if (name === 'costLoss') return [`成本损失: ${formatMoney(value)}`, '成本损失'];
                        if (name === 'estimatedValue') return [`预估价值: ${formatMoney(value)}`, '预估价值'];
                        return [value, name];
                      }}
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="estimatedValue" fill="#10b981" name="预估剩余价值" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="costLoss" fill="#ef4444" name="成本损失" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                最近工单
              </h3>
              <span className="text-xs text-gray-400">
                显示最近 {data?.recentTickets?.length || 0} 条记录
              </span>
            </div>
            {data?.recentTickets && data.recentTickets.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        工单编号
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        商品名称
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        金额
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        状态
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        质检状态
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        创建时间
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {data.recentTickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">
                            {ticket.orderNumber}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-700">
                            {ticket.productName}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">
                            {formatMoney(ticket.purchasePrice)}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            TICKET_STATUS_COLORS[ticket.status as keyof typeof TICKET_STATUS_COLORS] || 'bg-gray-100 text-gray-800'
                          }`}>
                            {TICKET_STATUS_LABELS[ticket.status as keyof typeof TICKET_STATUS_LABELS] || ticket.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {ticket.hasInspection ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                              <CheckCircle className="w-3.5 h-3.5" />
                              已质检
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                              <Clock className="w-3.5 h-3.5" />
                              待质检
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-500" title={ticket.createdAt}>
                            {formatRelativeDate(ticket.createdAt)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-gray-400">
                暂无最近工单记录
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
