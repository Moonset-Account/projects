'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Loading from '@/components/Loading';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import {
  Vehicle,
  CommissionRule,
  Document,
  STATUS_LABELS,
  STATUS_COLORS,
  DOCUMENT_TYPE_LABELS,
} from '@/types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const calculateCommission = (profit: number, rules: CommissionRule[]): number => {
  const cost = 100000;
  const profitMargin = cost > 0 ? (profit / cost) * 100 : 0;

  for (const rule of rules) {
    if (profitMargin >= rule.minProfitMargin) {
      if (rule.maxProfitMargin === null || profitMargin < rule.maxProfitMargin) {
        return profit * (Number(rule.commissionRate) / 100);
      }
    }
  }
  return 0;
};

const getDaysUntilExpiry = (date: Date | null): number => {
  if (!date) return Infinity;
  const today = new Date();
  const targetDate = new Date(date);
  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export default function ProfitPage() {
  const searchParams = useSearchParams();
  const selectedVehicleId = searchParams.get('vehicleId');

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [saleData, setSaleData] = useState({
    salePrice: '',
    salesPerson: '',
    saleDate: new Date().toISOString().split('T')[0],
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [vehiclesResponse, rulesResponse] = await Promise.all([
        fetch('/api/vehicles'),
        fetch('/api/commission-rules'),
      ]);

      if (!vehiclesResponse.ok) throw new Error('Failed to fetch vehicles');
      if (!rulesResponse.ok) throw new Error('Failed to fetch commission rules');

      const vehiclesData = await vehiclesResponse.json();
      const rulesData = await rulesResponse.json();

      setVehicles(vehiclesData);
      setCommissionRules(rulesData);
      setError(null);

      if (selectedVehicleId) {
        const vehicle = vehiclesData.find((v: Vehicle) => v.id === selectedVehicleId);
        if (vehicle) {
          setSelectedVehicle(vehicle);
        }
      }
    } catch (err) {
      setError('加载数据失败');
    } finally {
      setLoading(false);
    }
  }, [selectedVehicleId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaleSubmit = async () => {
    if (!selectedVehicle) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/vehicles/${selectedVehicle.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...saleData,
          salePrice: parseFloat(saleData.salePrice) || 0,
          status: 'SOLD',
        }),
      });

      if (!response.ok) throw new Error('Failed to update vehicle');

      toast.success('销售信息已更新！');
      setEditMode(false);
      fetchData();
    } catch (err) {
      toast.error('更新失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading text="加载利润结算数据中..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchData} />;
  }

  const soldVehicles = vehicles.filter(v => v.status === 'SOLD');

  const calculateVehicleMetrics = (vehicle: Vehicle) => {
    const intakePrice = Number(vehicle.intakePrice);
    const salePrice = vehicle.salePrice ? Number(vehicle.salePrice) : 0;

    const prepCost = vehicle.preparationItems
      .filter(i => i.isCompleted)
      .reduce((sum, i) => sum + Number(i.actualCost || i.estimatedCost), 0);

    const defectCost = vehicle.defects
      .filter(d => d.isFixed)
      .reduce((sum, d) => sum + Number(d.estimatedCost), 0);

    const expenseCost = vehicle.expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    const totalCost = intakePrice + prepCost + defectCost + expenseCost;
    const profit = salePrice - totalCost;
    const profitMargin = totalCost > 0 ? (profit / totalCost) * 100 : 0;
    const commission = calculateCommission(profit, commissionRules);

    return {
      intakePrice,
      salePrice,
      prepCost,
      defectCost,
      expenseCost,
      totalCost,
      profit,
      profitMargin,
      commission,
    };
  };

  const getExpiringDocuments = () => {
    const allDocuments: { vehicle: Vehicle; document: Document; daysLeft: number }[] = [];

    vehicles.forEach(vehicle => {
      vehicle.documents.forEach(doc => {
        const daysLeft = getDaysUntilExpiry(doc.expiryDate);
        if (daysLeft <= 90 && daysLeft >= 0) {
          allDocuments.push({ vehicle, document: doc, daysLeft });
        }
      });
    });

    return allDocuments.sort((a, b) => a.daysLeft - b.daysLeft);
  };

  const expiringDocuments = getExpiringDocuments();

  const totalMetrics = soldVehicles.reduce(
    (acc, vehicle) => {
      const metrics = calculateVehicleMetrics(vehicle);
      return {
        totalSales: acc.totalSales + metrics.salePrice,
        totalCost: acc.totalCost + metrics.totalCost,
        totalProfit: acc.totalProfit + metrics.profit,
        totalCommission: acc.totalCommission + metrics.commission,
      };
    },
    { totalSales: 0, totalCost: 0, totalProfit: 0, totalCommission: 0 }
  );

  const profitChartData = selectedVehicle
    ? (() => {
        const metrics = calculateVehicleMetrics(selectedVehicle);
        return {
          labels: ['车辆收购', '整备成本', '缺陷修复', '其他支出', '利润'],
          datasets: [
            {
              data: [
                metrics.intakePrice,
                metrics.prepCost,
                metrics.defectCost,
                metrics.expenseCost,
                Math.max(0, metrics.profit),
              ],
              backgroundColor: [
                '#3B82F6',
                '#F59E0B',
                '#EF4444',
                '#8B5CF6',
                '#10B981',
              ],
              borderWidth: 0,
            },
          ],
        };
      })()
    : null;

  const salesTrendData = {
    labels: soldVehicles.map(v => `${v.brand} ${v.model}`),
    datasets: [
      {
        label: '售价',
        data: soldVehicles.map(v => Number(v.salePrice || 0)),
        backgroundColor: '#3B82F6',
      },
      {
        label: '成本',
        data: soldVehicles.map(v => calculateVehicleMetrics(v).totalCost),
        backgroundColor: '#F59E0B',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  const pieChartOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.parsed || 0;
            return `${label}: ¥${value.toLocaleString()}`;
          },
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">利润结算看板</h1>
          <p className="text-sm text-gray-500 mt-1">
            收入支出明细、利润分析、销售提成与证件管理
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-blue-100 text-sm">总销售额</p>
          <p className="text-3xl font-bold mt-1">
            ¥{totalMetrics.totalSales.toLocaleString()}
          </p>
          <p className="text-blue-200 text-sm mt-2">{soldVehicles.length} 辆车已售出</p>
        </div>

        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <p className="text-orange-100 text-sm">总成本</p>
          <p className="text-3xl font-bold mt-1">
            ¥{totalMetrics.totalCost.toLocaleString()}
          </p>
          <p className="text-orange-200 text-sm mt-2">含收购、整备、支出</p>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-green-100 text-sm">总利润</p>
          <p className="text-3xl font-bold mt-1">
            ¥{totalMetrics.totalProfit.toLocaleString()}
          </p>
          <p className="text-green-200 text-sm mt-2">
            利润率：{totalMetrics.totalCost > 0 ? ((totalMetrics.totalProfit / totalMetrics.totalCost) * 100).toFixed(1) : 0}%
          </p>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <p className="text-purple-100 text-sm">待付提成</p>
          <p className="text-3xl font-bold mt-1">
            ¥{totalMetrics.totalCommission.toLocaleString()}
          </p>
          <p className="text-purple-200 text-sm mt-2">按利润比例计算</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">已售车辆利润明细</h2>
            
            {soldVehicles.length === 0 ? (
              <EmptyState
                title="暂无已售车辆"
                description="选择车辆并录入销售信息后，这里将显示利润明细"
              />
            ) : (
              <div className="space-y-4">
                {soldVehicles.map(vehicle => {
                  const metrics = calculateVehicleMetrics(vehicle);
                  return (
                    <div
                      key={vehicle.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedVehicle?.id === vehicle.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedVehicle(vehicle)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-4">
                          {vehicle.images.length > 0 && (
                            <img
                              src={vehicle.images[0].url}
                              alt={vehicle.brand}
                              className="w-20 h-14 object-cover rounded"
                            />
                          )}
                          <div>
                            <div className="font-semibold text-gray-900">
                              {vehicle.brand} {vehicle.model}
                            </div>
                            <div className="text-sm text-gray-500">
                              {vehicle.year}年 · {vehicle.mileage.toLocaleString()}公里 · {vehicle.salesPerson || '未分配'}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              售出日期：{vehicle.saleDate ? new Date(vehicle.saleDate).toLocaleDateString() : '-'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">
                            利润：¥{metrics.profit.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            售价：¥{metrics.salePrice.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-400">
                            利润率：{metrics.profitMargin.toFixed(1)}%
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
                        <div className="bg-gray-50 rounded p-2">
                          <span className="text-gray-500">收购价</span>
                          <div className="font-medium">¥{metrics.intakePrice.toLocaleString()}</div>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <span className="text-gray-500">整备成本</span>
                          <div className="font-medium">¥{metrics.prepCost.toLocaleString()}</div>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <span className="text-gray-500">其他支出</span>
                          <div className="font-medium">¥{(metrics.defectCost + metrics.expenseCost).toLocaleString()}</div>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <span className="text-gray-500">提成金额</span>
                          <div className="font-medium text-purple-600">¥{metrics.commission.toFixed(0)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
            <div className="space-y-3">
              <button
                onClick={() => setEditMode(true)}
                className="w-full btn-primary text-center"
                disabled={!selectedVehicle || selectedVehicle.status === 'SOLD'}
              >
                录入销售信息
              </button>
              <button
                onClick={fetchData}
                className="w-full btn-secondary text-center"
              >
                刷新数据
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">提成规则</h2>
            <div className="space-y-3">
              {commissionRules.map(rule => (
                <div key={rule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium text-gray-900">{rule.name}</div>
                    <div className="text-sm text-gray-500">
                      利润率 {Number(rule.minProfitMargin)}% - {rule.maxProfitMargin ? Number(rule.maxProfitMargin) + '%' : '不限'}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-purple-600">
                    {Number(rule.commissionRate)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">证件到期提醒</h2>
            
            {expiringDocuments.length === 0 ? (
              <div className="text-center py-6">
                <svg className="w-12 h-12 text-green-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-gray-500">所有证件均在有效期内</p>
              </div>
            ) : (
              <div className="space-y-3">
                {expiringDocuments.slice(0, 5).map((item, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded border ${
                      item.daysLeft <= 30
                        ? 'border-red-200 bg-red-50'
                        : item.daysLeft <= 60
                        ? 'border-yellow-200 bg-yellow-50'
                        : 'border-blue-200 bg-blue-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-gray-900">
                          {item.vehicle.brand} {item.vehicle.model}
                        </div>
                        <div className="text-sm text-gray-500">
                          {DOCUMENT_TYPE_LABELS[item.document.type]}
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${
                        item.daysLeft <= 30
                          ? 'text-red-600'
                          : item.daysLeft <= 60
                          ? 'text-yellow-600'
                          : 'text-blue-600'
                      }`}>
                        {item.daysLeft === 0 ? '今天到期' : `${item.daysLeft}天后到期`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedVehicle && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {selectedVehicle.brand} {selectedVehicle.model} - 利润构成
            </h2>
            {profitChartData && (
              <div className="h-80">
                <Pie data={profitChartData} options={pieChartOptions} />
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {selectedVehicle.brand} {selectedVehicle.model} - 支出明细
            </h2>
            <div className="space-y-4">
              {(() => {
                const metrics = calculateVehicleMetrics(selectedVehicle);
                const items = [
                  { label: '车辆收购价', amount: metrics.intakePrice, color: 'bg-blue-100 text-blue-700' },
                  { label: '整备成本', amount: metrics.prepCost, color: 'bg-orange-100 text-orange-700' },
                  { label: '缺陷修复', amount: metrics.defectCost, color: 'bg-red-100 text-red-700' },
                  { label: '其他支出', amount: metrics.expenseCost, color: 'bg-purple-100 text-purple-700' },
                ];

                const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

                return (
                  <>
                    {items.map((item, index) => (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">{item.label}</span>
                          <span className="text-sm font-bold text-gray-900">¥{item.amount.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full ${item.color.split(' ')[0]}`}
                            style={{
                              width: totalAmount > 0 ? `${(item.amount / totalAmount) * 100}%` : '0%',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                    <hr className="my-4" />
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-700">总成本</span>
                      <span className="text-xl font-bold text-red-600">¥{metrics.totalCost.toLocaleString()}</span>
                    </div>
                    {metrics.salePrice > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-700">销售价</span>
                        <span className="text-xl font-bold text-blue-600">¥{metrics.salePrice.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-700">净利润</span>
                      <span className={`text-xl font-bold ${metrics.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ¥{metrics.profit.toLocaleString()}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {soldVehicles.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">销售趋势对比</h2>
          <div className="h-80">
            <Bar data={salesTrendData} options={chartOptions} />
          </div>
        </div>
      )}

      {editMode && selectedVehicle && selectedVehicle.status !== 'SOLD' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">录入销售信息</h2>
            <p className="text-sm text-gray-500 mb-4">
              车辆：{selectedVehicle.brand} {selectedVehicle.model}
            </p>

            <div className="space-y-4">
              <div>
                <label className="form-label">销售价格（元）</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="请输入销售价格"
                  value={saleData.salePrice}
                  onChange={e => setSaleData(prev => ({ ...prev, salePrice: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">销售顾问</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="请输入销售顾问姓名"
                  value={saleData.salesPerson}
                  onChange={e => setSaleData(prev => ({ ...prev, salesPerson: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">销售日期</label>
                <input
                  type="date"
                  className="form-input"
                  value={saleData.saleDate}
                  onChange={e => setSaleData(prev => ({ ...prev, saleDate: e.target.value }))}
                />
              </div>

              {saleData.salePrice && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    预估利润：¥{(parseFloat(saleData.salePrice) - calculateVehicleMetrics(selectedVehicle).totalCost).toLocaleString()}
                  </p>
                  <p className="text-sm text-blue-600">
                    预估提成：¥{calculateCommission(
                      parseFloat(saleData.salePrice) - calculateVehicleMetrics(selectedVehicle).totalCost,
                      commissionRules
                    ).toFixed(0)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditMode(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleSaleSubmit}
                disabled={loading || !saleData.salePrice}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? '保存中...' : '确认销售'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
