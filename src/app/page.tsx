'use client';

import { useState, useEffect, useCallback } from 'react';
import { OrderWithItems, OrderStatus, BouquetRecipeWithItems } from '@/lib/types';
import { Loading, Empty, ErrorState } from '@/components/ui';
import { OrderCard, PrintLabel, OrderForm, StatusBadge } from '@/components/orders';

type ViewMode = 'card' | 'list';
type FilterStatus = 'ALL' | OrderStatus;

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [recipes, setRecipes] = useState<BouquetRecipeWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [showPrintLabel, setShowPrintLabel] = useState(false);
  const [printingOrder, setPrintingOrder] = useState<OrderWithItems | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, recipesRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/recipes'),
      ]);
      
      if (!ordersRes.ok || !recipesRes.ok) {
        throw new Error('获取数据失败');
      }
      
      const ordersData = await ordersRes.json();
      const recipesData = await recipesRes.json();
      
      setOrders(ordersData);
      setRecipes(recipesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = filterStatus === 'ALL' || order.status === filterStatus;
    const matchesSearch =
      searchQuery === '' ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.customerPhone && order.customerPhone.includes(searchQuery));
    return matchesStatus && matchesSearch;
  });

  const urgentOrders = filteredOrders.filter((o) => o.isUrgent);
  const pendingOrders = filteredOrders.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED');
  const preparingOrders = filteredOrders.filter((o) => o.status === 'PREPARING');

  const handleCreateOrder = async (data: Parameters<typeof fetch>[1]['body']) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        throw new Error('创建订单失败');
      }
      
      setShowNewOrderForm(false);
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '创建订单失败');
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (!res.ok) {
        throw new Error('更新订单状态失败');
      }
      
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '更新订单状态失败');
    }
  };

  const handlePrintLabel = (order: OrderWithItems) => {
    setPrintingOrder(order);
    setShowPrintLabel(true);
  };

  const getStatusCount = (status: OrderStatus) => {
    return orders.filter((o) => o.status === status).length;
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ErrorState message={error} retry={fetchData} />
      </div>
    );
  }

  if (showNewOrderForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button
          onClick={() => setShowNewOrderForm(false)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回订单列表
        </button>
        <OrderForm
          recipes={recipes}
          onSubmit={handleCreateOrder}
          onCancel={() => setShowNewOrderForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {showPrintLabel && printingOrder && (
        <PrintLabel order={printingOrder} onClose={() => setShowPrintLabel(false)} />
      )}

      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">订单管理</h1>
            <p className="text-sm text-gray-500 mt-1">管理花束订单，跟踪制作进度</p>
          </div>
          <button
            onClick={() => setShowNewOrderForm(true)}
            className="btn-primary flex items-center justify-center sm:justify-start"
          >
            <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新建订单
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4 border-l-4 border-l-yellow-500">
          <p className="text-sm text-gray-500">待处理</p>
          <p className="text-2xl font-bold text-gray-900">{getStatusCount('PENDING')}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-500">
          <p className="text-sm text-gray-500">已确认</p>
          <p className="text-2xl font-bold text-gray-900">{getStatusCount('CONFIRMED')}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-500">
          <p className="text-sm text-gray-500">制作中</p>
          <p className="text-2xl font-bold text-gray-900">{getStatusCount('PREPARING')}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-red-500">
          <p className="text-sm text-gray-500">加急订单</p>
          <p className="text-2xl font-bold text-red-600">{urgentOrders.length}</p>
        </div>
      </div>

      {urgentOrders.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center mb-3">
            <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="font-semibold text-red-800">加急订单预警</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {urgentOrders.slice(0, 6).map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-lg p-3 flex items-center justify-between cursor-pointer hover:bg-red-100 transition-colors"
                onClick={() => setSelectedOrder(order)}
              >
                <div>
                  <p className="font-medium text-gray-900 text-sm">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">{order.customerName}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索订单号、客户姓名、电话..."
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'] as FilterStatus[]).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === status
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status === 'ALL' ? '全部' : (
                    <StatusBadge status={status} />
                  )}
                  {status !== 'ALL' && (
                    <span className="ml-1">({getStatusCount(status as OrderStatus)})</span>
                  )}
                </button>
              )
            )}
          </div>

          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('card')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'card' ? 'bg-white shadow text-primary-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-white shadow text-primary-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <Loading text="加载订单中..." />
      ) : filteredOrders.length === 0 ? (
        <Empty
          title="暂无订单"
          description={
            searchQuery || filterStatus !== 'ALL'
              ? '没有找到匹配的订单，请尝试其他筛选条件'
              : '开始创建您的第一个订单吧'
          }
          action={
            searchQuery || filterStatus !== 'ALL' ? null : (
              <button onClick={() => setShowNewOrderForm(true)} className="btn-primary">
                新建订单
              </button>
            )
          }
        />
      ) : (
        <div
          className={`grid gap-6 ${
            viewMode === 'card'
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3'
              : 'grid-cols-1'
          }`}
        >
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              viewMode={viewMode}
              onStatusChange={handleStatusChange}
              onPrintLabel={handlePrintLabel}
              onViewDetails={setSelectedOrder}
            />
          ))}
        </div>
      )}
    </div>
  );
}
