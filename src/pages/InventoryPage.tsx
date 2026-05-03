import { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Package, 
  AlertTriangle, 
  TrendingDown, 
  ShoppingCart, 
  BarChart3,
  Search,
  Calendar,
  Plus,
  RefreshCw,
  Clock,
  Check
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend
} from 'recharts';
import db from '../db';
import Loading from '../components/Loading';
import Empty from '../components/Empty';
import Error from '../components/Error';
import Badge from '../components/Badge';
import Button from '../components/Button';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const reasonCategoryLabels: Record<string, string> = {
  natural: '自然枯萎',
  damage: '运输损坏',
  expired: '过期损耗',
  quality: '品质问题',
  other: '其他原因',
};

const reasonCategoryColors: Record<string, string> = {
  natural: '#FFBB28',
  damage: '#FF8042',
  expired: '#0088FE',
  quality: '#8884d8',
  other: '#82ca9d',
};

const batchStatusLabels: Record<string, string> = {
  active: '正常',
  partially_used: '部分使用',
  depleted: '已耗尽',
  expired: '已过期',
};

const batchStatusVariants: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
  active: 'success',
  partially_used: 'warning',
  depleted: 'info',
  expired: 'danger',
};

const urgencyLabels: Record<string, string> = {
  low: '低',
  medium: '中',
  high: '高',
};

const urgencyVariants: Record<string, 'success' | 'warning' | 'danger'> = {
  low: 'success',
  medium: 'warning',
  high: 'danger',
};

export const InventoryPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'batches' | 'wastage' | 'suggestions'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const materials = useLiveQuery(() => db.flowerMaterials.toArray());
  const batches = useLiveQuery(() => db.purchaseBatches.orderBy('purchaseDate').reverse().toArray());
  const wastages = useLiveQuery(() => db.wastageRecords.orderBy('wastageDate').reverse().toArray());
  const suggestions = useLiveQuery(() => db.purchaseSuggestions.orderBy('generatedAt').reverse().toArray());

  useEffect(() => {
    const initializeDB = async () => {
      try {
        await db.initialize();
        setLoading(false);
      } catch (err) {
        setError(err as Error);
        setLoading(false);
      }
    };
    initializeDB();
  }, []);

  const getMaterialById = (id: number) => materials?.find(m => m.id === id);

  const filteredBatches = useMemo(() => {
    if (!batches) return [];
    return batches.filter(batch => {
      const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;
      const material = getMaterialById(batch.materialId);
      const matchesSearch = !searchQuery || 
        material?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        batch.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        batch.supplier.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [batches, searchQuery, statusFilter, materials]);

  const stats = useMemo(() => {
    if (!batches || !wastages) return null;
    
    const today = new Date();
    const totalStock = batches.reduce((sum, batch) => sum + batch.currentStock, 0);
    const expiringSoon = batches.filter(batch => {
      const daysUntilExpiry = differenceInDays(batch.expiryDate, today);
      const material = materials?.find(m => m.id === batch.materialId);
      const warningDays = material?.warningDays || 7;
      return daysUntilExpiry >= 0 && daysUntilExpiry <= warningDays && batch.status !== 'expired';
    }).length;
    const totalWastageCost = wastages.reduce((sum, w) => sum + w.totalCost, 0);
    const pendingSuggestions = suggestions?.filter(s => !s.isActioned).length || 0;
    
    return {
      totalStock,
      expiringSoon,
      totalWastageCost,
      pendingSuggestions,
    };
  }, [batches, wastages, suggestions]);

  const wastageByCategory = useMemo(() => {
    if (!wastages) return [];
    
    const categoryMap: Record<string, number> = {};
    wastages.forEach(w => {
      categoryMap[w.reasonCategory] = (categoryMap[w.reasonCategory] || 0) + w.totalCost;
    });
    
    return Object.entries(categoryMap).map(([key, value]) => ({
      name: reasonCategoryLabels[key] || key,
      value: Math.round(value),
      color: reasonCategoryColors[key] || COLORS[0],
    }));
  }, [wastages]);

  const wastageByMaterial = useMemo(() => {
    if (!wastages || !materials) return [];
    
    const materialMap: Record<string, number> = {};
    wastages.forEach(w => {
      const material = getMaterialById(w.materialId);
      if (material) {
        materialMap[material.name] = (materialMap[material.name] || 0) + w.totalCost;
      }
    });
    
    return Object.entries(materialMap).map(([name, cost]) => ({
      name,
      损耗成本: Math.round(cost),
    })).sort((a, b) => b.损耗成本 - a.损耗成本).slice(0, 8);
  }, [wastages, materials]);

  const expiringBatches = useMemo(() => {
    if (!batches) return [];
    
    const today = new Date();
    return batches
      .filter(batch => {
        const daysUntilExpiry = differenceInDays(batch.expiryDate, today);
        return daysUntilExpiry >= 0 && daysUntilExpiry <= 7 && batch.status !== 'expired';
      })
      .sort((a, b) => differenceInDays(a.expiryDate, today) - differenceInDays(b.expiryDate, today));
  }, [batches]);

  const stockByMaterial = useMemo(() => {
    if (!batches || !materials) return [];
    
    const materialMap: Record<string, { currentStock: number; totalStock: number }> = {};
    
    batches.forEach(batch => {
      const material = getMaterialById(batch.materialId);
      if (material) {
        if (!materialMap[material.name]) {
          materialMap[material.name] = { currentStock: 0, totalStock: 0 };
        }
        materialMap[material.name].currentStock += batch.currentStock;
        materialMap[material.name].totalStock += batch.quantity;
      }
    });
    
    return Object.entries(materialMap).map(([name, data]) => ({
      name,
      当前库存: data.currentStock,
      总采购量: data.totalStock,
    }));
  }, [batches, materials]);

  if (loading) {
    return <Loading text="正在加载库存数据..." fullPage />;
  }

  if (error) {
    return <Error title="加载失败" message={error.message} fullPage />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">花材库存管理</h1>
          <p className="text-gray-500 mt-1">管理采购批次、损耗统计和库存监控</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {[
              { key: 'overview', label: '数据概览', icon: <BarChart3 className="w-4 h-4" /> },
              { key: 'batches', label: '采购批次', icon: <Package className="w-4 h-4" /> },
              { key: 'wastage', label: '损耗分析', icon: <TrendingDown className="w-4 h-4" /> },
              { key: 'suggestions', label: '采购建议', icon: <ShoppingCart className="w-4 h-4" /> },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">当前库存总量</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">
                    {stats?.totalStock || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Package className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-5 border border-yellow-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">临期预警</p>
                  <p className="text-3xl font-bold text-yellow-600 mt-1">
                    {stats?.expiringSoon || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <AlertTriangle className="w-6 h-6 text-yellow-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-5 border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">累计损耗金额</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">
                    ¥{stats?.totalWastageCost?.toFixed(2) || '0.00'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <TrendingDown className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">待处理采购建议</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    {stats?.pendingSuggestions || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <ShoppingCart className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </div>
          </div>

          {expiringBatches && expiringBatches.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <h3 className="text-lg font-semibold text-yellow-800">临期花材提醒</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {expiringBatches.slice(0, 6).map(batch => {
                  const material = getMaterialById(batch.materialId);
                  const today = new Date();
                  const daysUntilExpiry = differenceInDays(batch.expiryDate, today);
                  
                  return (
                    <div key={batch.id} className="bg-white rounded-lg p-4 shadow-sm border border-yellow-100">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{material?.name || '未知花材'}</p>
                          <p className="text-sm text-gray-500">{batch.batchNumber}</p>
                        </div>
                        <Badge variant="warning" size="sm">
                          剩余 {daysUntilExpiry} 天
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">库存: {batch.currentStock}/{batch.quantity}</span>
                        <span className="text-gray-600">过期: {format(batch.expiryDate, 'MM-dd')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">损耗原因分布</h3>
              {wastageByCategory.length === 0 ? (
                <Empty title="暂无损耗数据" description="还没有记录任何花材损耗" type="default" />
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={wastageByCategory}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => {
                          const p = percent ?? 0;
                          return `${name} ${(p * 100).toFixed(0)}%`;
                        }}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {wastageByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `¥${value}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">各花材损耗成本</h3>
              {wastageByMaterial.length === 0 ? (
                <Empty title="暂无损耗数据" description="还没有记录任何花材损耗" type="default" />
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={wastageByMaterial}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => `¥${value}`} />
                      <Bar dataKey="损耗成本" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">当前库存分布</h3>
            {stockByMaterial.length === 0 ? (
              <Empty title="暂无库存数据" description="还没有任何采购批次" type="default" />
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stockByMaterial}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="当前库存" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="总采购量" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'batches' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索花材名称、批次号或供应商..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                >
                  <option value="all">全部状态</option>
                  <option value="active">正常</option>
                  <option value="partially_used">部分使用</option>
                  <option value="depleted">已耗尽</option>
                  <option value="expired">已过期</option>
                </select>
                <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                  新建批次
                </Button>
              </div>
            </div>
          </div>

          {!filteredBatches || filteredBatches.length === 0 ? (
            <Empty
              title="暂无采购批次"
              description={searchQuery || statusFilter !== 'all' ? '没有找到匹配的批次，请调整搜索条件' : '还没有任何采购批次'}
              type="search"
            />
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">花材信息</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">批次号</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">供应商</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">采购日期</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">库存状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">成本</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">过期日期</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredBatches.map(batch => {
                      const material = getMaterialById(batch.materialId);
                      const today = new Date();
                      const daysUntilExpiry = differenceInDays(batch.expiryDate, today);
                      const isExpiringSoon = daysUntilExpiry >= 0 && daysUntilExpiry <= 7;
                      
                      return (
                        <tr key={batch.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Package className="w-5 h-5 text-gray-500" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{material?.name || '未知'}</p>
                                <p className="text-sm text-gray-500">{material?.category} · {material?.unit}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-mono text-sm text-gray-900">{batch.batchNumber}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {batch.supplier}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {format(batch.purchaseDate, 'yyyy-MM-dd')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-gray-900">
                                  {batch.currentStock} / {batch.quantity}
                                </span>
                                <span className="text-sm text-gray-500">
                                  ({material?.unit})
                                </span>
                              </div>
                              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all ${
                                    batch.currentStock === 0 ? 'bg-gray-400' :
                                    batch.currentStock < batch.quantity * 0.3 ? 'bg-red-500' :
                                    batch.currentStock < batch.quantity * 0.6 ? 'bg-yellow-500' : 'bg-green-500'
                                  }`}
                                  style={{ width: `${(batch.currentStock / batch.quantity) * 100}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              ¥{batch.totalPrice.toFixed(2)}
                            </div>
                            <div className="text-xs text-gray-500">
                              单价: ¥{batch.unitPrice.toFixed(2)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className={`text-sm ${isExpiringSoon ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                                {format(batch.expiryDate, 'yyyy-MM-dd')}
                              </span>
                              {isExpiringSoon && (
                                <Badge variant="warning" size="sm">
                                  剩 {daysUntilExpiry} 天
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={batchStatusVariants[batch.status]} size="md">
                              {batchStatusLabels[batch.status]}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                查看详情
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'wastage' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">损耗成本按原因分布</h3>
              {wastageByCategory.length === 0 ? (
                <Empty title="暂无损耗数据" description="还没有记录任何花材损耗" type="default" />
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={wastageByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {wastageByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `¥${value}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">损耗原因统计详情</h3>
              {wastageByCategory.length === 0 ? (
                <Empty title="暂无损耗数据" description="还没有记录任何花材损耗" type="default" />
              ) : (
                <div className="space-y-4">
                  {wastageByCategory.map((category, index) => {
                    const total = wastageByCategory.reduce((sum, c) => sum + c.value, 0);
                    const percentage = (category.value / total) * 100;
                    
                    return (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: category.color }}
                            />
                            <span className="text-sm font-medium text-gray-700">{category.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold text-gray-900">¥{category.value.toFixed(2)}</span>
                            <span className="text-xs text-gray-500 ml-2">({percentage.toFixed(1)}%)</span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{ width: `${percentage}%`, backgroundColor: category.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">损耗记录列表</h3>
              <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                记录损耗
              </Button>
            </div>
            {!wastages || wastages.length === 0 ? (
              <Empty
                title="暂无损耗记录"
                description="还没有记录任何花材损耗"
                type="add"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">花材</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">损耗日期</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">损耗数量</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">损耗原因</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">成本损失</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">备注</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {wastages.map(wastage => {
                      const material = getMaterialById(wastage.materialId);
                      
                      return (
                        <tr key={wastage.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
                                <TrendingDown className="w-4 h-4 text-red-500" />
                              </div>
                              <span className="font-medium text-gray-900">{material?.name || '未知'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {format(wastage.wastageDate, 'yyyy-MM-dd')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {wastage.quantity} {material?.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge 
                              variant="default" 
                              size="sm"
                              style={{ backgroundColor: reasonCategoryColors[wastage.reasonCategory] + '20' }}
                            >
                              {reasonCategoryLabels[wastage.reasonCategory] || wastage.reasonCategory}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-semibold text-red-600">-¥{wastage.totalCost.toFixed(2)}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {wastage.notes || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'suggestions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-5 border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">高优先级建议</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">
                    {suggestions?.filter(s => s.urgency === 'high' && !s.isActioned).length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-5 border border-yellow-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">中优先级建议</p>
                  <p className="text-3xl font-bold text-yellow-600 mt-1">
                    {suggestions?.filter(s => s.urgency === 'medium' && !s.isActioned).length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Clock className="w-6 h-6 text-yellow-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">已处理建议</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    {suggestions?.filter(s => s.isActioned).length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Check className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">采购建议列表</h3>
              <Button variant="secondary" leftIcon={<RefreshCw className="w-4 h-4" />}>
                刷新建议
              </Button>
            </div>
            {!suggestions || suggestions.length === 0 ? (
              <Empty
                title="暂无采购建议"
                description="系统会根据库存情况和损耗数据自动生成采购建议"
                type="default"
              />
            ) : (
              <div className="space-y-4">
                {suggestions.map(suggestion => {
                  const material = getMaterialById(suggestion.materialId);
                  
                  return (
                    <div 
                      key={suggestion.id}
                      className={`p-5 rounded-xl border transition-all ${
                        suggestion.isActioned 
                          ? 'bg-gray-50 border-gray-200' 
                          : suggestion.urgency === 'high'
                          ? 'bg-red-50 border-red-200 hover:border-red-300'
                          : suggestion.urgency === 'medium'
                          ? 'bg-yellow-50 border-yellow-200 hover:border-yellow-300'
                          : 'bg-green-50 border-green-200 hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            suggestion.isActioned 
                              ? 'bg-gray-200' 
                              : suggestion.urgency === 'high'
                              ? 'bg-red-100'
                              : suggestion.urgency === 'medium'
                              ? 'bg-yellow-100'
                              : 'bg-green-100'
                          }`}>
                            <ShoppingCart className={`w-6 h-6 ${
                              suggestion.isActioned 
                                ? 'text-gray-500' 
                                : suggestion.urgency === 'high'
                                ? 'text-red-600'
                                : suggestion.urgency === 'medium'
                                ? 'text-yellow-600'
                                : 'text-green-600'
                            }`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900">
                                {material?.name || '未知花材'}
                              </h4>
                              <Badge 
                                variant={suggestion.isActioned ? 'info' : urgencyVariants[suggestion.urgency]} 
                                size="sm"
                              >
                                {suggestion.isActioned ? '已处理' : `${urgencyLabels[suggestion.urgency]}优先级`}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{suggestion.reason}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>建议采购数量: <strong className="text-gray-900">{suggestion.suggestedQuantity}</strong></span>
                              <span>生成时间: {format(suggestion.generatedAt, 'yyyy-MM-dd HH:mm')}</span>
                              {suggestion.actionedAt && (
                                <span>处理时间: {format(suggestion.actionedAt, 'yyyy-MM-dd HH:mm')}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {!suggestion.isActioned && (
                            <>
                              <Button variant="primary" size="sm" leftIcon={<ShoppingCart className="w-4 h-4" />}>
                                创建采购单
                              </Button>
                              <Button variant="secondary" size="sm">
                                标记已处理
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
