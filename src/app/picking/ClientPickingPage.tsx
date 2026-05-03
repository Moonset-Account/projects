'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  Order,
  OrderItem,
  PickingTask,
  Inventory,
  Shelf,
  SKU,
  InventoryCheck,
} from '@prisma/client';
import {
  TaskStatus,
  OrderStatus,
  Priority,
  CheckStatus,
} from '@/lib/constants';
import { BarcodeScanner } from '@/components/SearchInput';
import StatusBadge from '@/components/StatusBadge';
import Loading from '@/components/Loading';
import Empty, { OrderEmpty } from '@/components/Empty';
import Error from '@/components/Error';

type OrderWithDetails = Order & {
  orderItems: (OrderItem & {
    sku: SKU;
  })[];
  pickingTasks: (PickingTask & {
    inventory: Inventory & {
      shelf: Shelf;
      sku: SKU | null;
    };
  })[];
};

type InventoryCheckWithDetails = InventoryCheck & {
  inventory: Inventory & {
    shelf: Shelf;
    sku: SKU | null;
  };
};

type TabType = 'orders' | 'picking' | 'checks';

interface ClientPickingPageProps {
  initialOrders: OrderWithDetails[];
  initialInventoryChecks: InventoryCheckWithDetails[];
  initialStats: {
    totalOrders: number;
    pendingOrders: number;
    pickingOrders: number;
    completedOrders: number;
    totalPickingTasks: number;
    completedPickingTasks: number;
    totalChecks: number;
    discrepancyChecks: number;
    completedChecks: number;
  };
}

export default function ClientPickingPage({
  initialOrders,
  initialInventoryChecks,
  initialStats,
}: ClientPickingPageProps) {
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [orders, setOrders] = useState<OrderWithDetails[]>(initialOrders);
  const [inventoryChecks, setInventoryChecks] = useState<InventoryCheckWithDetails[]>(initialInventoryChecks);
  const [stats, setStats] = useState(initialStats);
  
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    {
      key: 'orders',
      label: '订单列表',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      key: 'picking',
      label: `拣货中 (${stats.pickingOrders})`,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      key: 'checks',
      label: `盘点差异 (${stats.discrepancyChecks})`,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  const filteredOrders = orders.filter((order) => {
    let match = true;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      match =
        order.orderNo.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.pickingTasks.some(
          (t) =>
            t.inventory.sku?.skuCode.toLowerCase().includes(term) ||
            t.inventory.sku?.name.toLowerCase().includes(term) ||
            t.inventory.shelf.code.toLowerCase().includes(term) ||
            false
        );
    }

    if (filterStatus !== 'all') {
      match = match && order.status === filterStatus;
    }

    if (filterPriority !== 'all') {
      match = match && order.priority === filterPriority;
    }

    if (activeTab === 'picking') {
      match = match && (order.status === OrderStatus.PICKING || order.status === OrderStatus.PENDING);
    }

    return match;
  });

  const handleScan = useCallback(async (code: string) => {
    setSearchTerm(code);
    setNotification(`扫码成功: ${code}`);
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const handleStartPicking = async (order: OrderWithDetails) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: OrderStatus.PICKING }),
      });

      if (response.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: OrderStatus.PICKING } : o
          )
        );
        setSelectedOrder({ ...order, status: OrderStatus.PICKING });
        setNotification('拣货任务已开始');
        setTimeout(() => setNotification(null), 3000);
      } else {
        setError('开始拣货失败');
      }
    } catch (err) {
      setError('操作失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTask = async (task: PickingTask & { inventory: Inventory & { shelf: Shelf; sku: SKU } }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/picking-tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: TaskStatus.COMPLETED, pickedQty: task.qty }),
      });

      if (response.ok) {
        setOrders((prev) =>
          prev.map((order) => {
            if (order.id === task.orderId) {
              const updatedTasks = order.pickingTasks.map((t) =>
                t.id === task.id
                  ? { ...t, status: TaskStatus.COMPLETED, pickedQty: task.qty, pickedAt: new Date() }
                  : t
              );
              const allCompleted = updatedTasks.every((t) => t.status === TaskStatus.COMPLETED);
              return {
                ...order,
                pickingTasks: updatedTasks,
                status: allCompleted ? OrderStatus.COMPLETED : order.status,
              };
            }
            return order;
          })
        );

        if (selectedOrder && selectedOrder.id === task.orderId) {
          const updatedTasks = selectedOrder.pickingTasks.map((t) =>
            t.id === task.id
              ? { ...t, status: TaskStatus.COMPLETED, pickedQty: task.qty, pickedAt: new Date() }
              : t
          );
          const allCompleted = updatedTasks.every((t) => t.status === TaskStatus.COMPLETED);
          setSelectedOrder({
            ...selectedOrder,
            pickingTasks: updatedTasks,
            status: allCompleted ? OrderStatus.COMPLETED : selectedOrder.status,
          });
        }

        setNotification('拣货任务已完成');
        setTimeout(() => setNotification(null), 3000);
      } else {
        setError('完成拣货任务失败');
      }
    } catch (err) {
      setError('操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 通知
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  if (error) {
    return <Error message={error} onRetry={() => setError(null)} />;
  }

  return (
    <div className="space-y-6">
      {/* 通知 */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-pulse-slow">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {notification}
        </div>
      )}

      {/* 统计卡片 */}
      <div className="grid grid-cols-6 gap-4">
        <StatCard
          title="总订单"
          value={stats.totalOrders}
          color="blue"
        />
        <StatCard
          title="待拣货"
          value={stats.pendingOrders}
          color="gray"
        />
        <StatCard
          title="拣货中"
          value={stats.pickingOrders}
          color="purple"
          highlight={stats.pickingOrders > 0}
        />
        <StatCard
          title="已完成"
          value={stats.completedOrders}
          color="green"
        />
        <StatCard
          title="拣货完成率"
          value={stats.totalPickingTasks > 0 ? Math.round((stats.completedPickingTasks / stats.totalPickingTasks) * 100) : 0}
          suffix="%"
          color="blue"
        />
        <StatCard
          title="盘点差异"
          value={stats.discrepancyChecks}
          color="red"
          highlight={stats.discrepancyChecks > 0}
        />
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <BarcodeScanner
              onScan={handleScan}
              placeholder="扫码或输入订单号/SKU/货架编码..."
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">全部状态</option>
            <option value={OrderStatus.PENDING}>待拣货</option>
            <option value={OrderStatus.PICKING}>拣货中</option>
            <option value={OrderStatus.COMPLETED}>已完成</option>
            <option value={OrderStatus.CANCELLED}>已取消</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">全部优先级</option>
            <option value={Priority.URGENT}>紧急</option>
            <option value={Priority.HIGH}>高</option>
            <option value={Priority.NORMAL}>普通</option>
            <option value={Priority.LOW}>低</option>
          </select>
        </div>
      </div>

      {/* 标签页 */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'orders' && (
            <OrdersTab
              orders={filteredOrders}
              onSelectOrder={setSelectedOrder}
              selectedOrderId={selectedOrder?.id}
            />
          )}

          {activeTab === 'picking' && (
            <PickingTab
              orders={filteredOrders}
              onStartPicking={handleStartPicking}
              onCompleteTask={handleCompleteTask}
              onSelectOrder={setSelectedOrder}
              selectedOrder={selectedOrder}
              loading={loading}
            />
          )}

          {activeTab === 'checks' && (
            <ChecksTab
              checks={inventoryChecks}
            />
          )}
        </div>
      </div>

      {/* 订单详情模态框 */}
      {selectedOrder && showModal === 'order-detail' && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => {
            setShowModal(null);
          }}
          onStartPicking={handleStartPicking}
          onCompleteTask={handleCompleteTask}
          loading={loading}
        />
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
  suffix = '',
  highlight = false,
}: {
  title: string;
  value: number;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'gray';
  suffix?: string;
  highlight?: boolean;
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
    gray: 'bg-gray-50 text-gray-600',
  };

  const ringClasses = highlight ? 'ring-2 ring-red-500 animate-pulse-slow' : '';

  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-4 ${ringClasses}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">
            {value}{suffix}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function OrdersTab({
  orders,
  onSelectOrder,
  selectedOrderId,
}: {
  orders: OrderWithDetails[];
  onSelectOrder: (order: OrderWithDetails) => void;
  selectedOrderId?: string;
}) {
  if (orders.length === 0) {
    return <OrderEmpty />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full table-dense">
        <thead>
          <tr className="bg-gray-50">
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">订单号</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">客户</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">优先级</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">状态</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">商品数</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">拣货进度</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">创建时间</th>
            <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">操作</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const totalTasks = order.pickingTasks.length;
            const completedTasks = order.pickingTasks.filter(
              (t) => t.status === TaskStatus.COMPLETED
            ).length;
            const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

            return (
              <tr
                key={order.id}
                className={`border-b hover:bg-gray-50 cursor-pointer ${
                  selectedOrderId === order.id ? 'bg-primary-50' : ''
                }`}
                onClick={() => onSelectOrder(order)}
              >
                <td className="px-4 py-3 text-sm font-medium text-primary-600">
                  {order.orderNo}
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">{order.customerName}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.priority} type="priority" />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} type="order" />
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {order.orderItems.length} 项
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600">{progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {new Date(order.createdAt).toLocaleString('zh-CN')}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectOrder(order);
                    }}
                    className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                  >
                    查看
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PickingTab({
  orders,
  onStartPicking,
  onCompleteTask,
  onSelectOrder,
  selectedOrder,
  loading,
}: {
  orders: OrderWithDetails[];
  onStartPicking: (order: OrderWithDetails) => void;
  onCompleteTask: (task: any) => void;
  onSelectOrder: (order: OrderWithDetails) => void;
  selectedOrder: OrderWithDetails | null;
  loading: boolean;
}) {
  const pickingOrders = orders.filter(
    (o) => o.status === OrderStatus.PICKING || o.status === OrderStatus.PENDING
  );

  if (pickingOrders.length === 0) {
    return <OrderEmpty />;
  }

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* 订单列表 */}
      <div className="col-span-1 space-y-4">
        <h3 className="text-lg font-semibold">待拣货订单</h3>
        <div className="space-y-3">
          {pickingOrders.map((order) => {
            const totalTasks = order.pickingTasks.length;
            const completedTasks = order.pickingTasks.filter(
              (t) => t.status === TaskStatus.COMPLETED
            ).length;
            const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
            const isSelected = selectedOrder?.id === order.id;

            return (
              <div
                key={order.id}
                onClick={() => onSelectOrder(order)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 shadow-lg'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{order.orderNo}</p>
                    <p className="text-sm text-gray-500">{order.customerName}</p>
                  </div>
                  <StatusBadge status={order.priority} type="priority" />
                </div>
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-500">拣货进度</span>
                    <span className="text-gray-900 font-medium">
                      {completedTasks}/{totalTasks}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                {order.status === OrderStatus.PENDING && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartPicking(order);
                    }}
                    disabled={loading}
                    className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium"
                  >
                    开始拣货
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 拣货路径和任务 */}
      <div className="col-span-2">
        {selectedOrder ? (
          <div className="space-y-6">
            {/* 订单信息 */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{selectedOrder.orderNo}</h3>
                  <p className="text-sm text-gray-500">{selectedOrder.customerName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedOrder.status} type="order" />
                  <StatusBadge status={selectedOrder.priority} type="priority" />
                </div>
              </div>

              {/* 路径可视化 */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">拣货路径</h4>
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedOrder.pickingTasks.map((task, index) => {
                    const isCompleted = task.status === TaskStatus.COMPLETED;
                    const isCurrent = task.status === TaskStatus.PICKING || 
                      (index === selectedOrder.pickingTasks.findIndex(t => t.status === TaskStatus.PENDING) && 
                       selectedOrder.status === OrderStatus.PICKING);

                    return (
                      <div key={task.id} className="flex items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                            isCompleted
                              ? 'bg-green-500 text-white'
                              : isCurrent
                              ? 'bg-primary-500 text-white animate-pulse-slow'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {isCompleted ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            index + 1
                          )}
                        </div>
                        {index < selectedOrder.pickingTasks.length - 1 && (
                          <div
                            className={`w-8 h-1 ${
                              isCompleted ? 'bg-green-500' : 'bg-gray-200'
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 拣货任务列表 */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">拣货任务</h4>
                <div className="space-y-3">
                  {selectedOrder.pickingTasks.map((task, index) => {
                    const isCompleted = task.status === TaskStatus.COMPLETED;
                    const isPending = task.status === TaskStatus.PENDING;
                    const canComplete = isPending && selectedOrder.status === OrderStatus.PICKING;

                    return (
                      <div
                        key={task.id}
                        className={`p-4 rounded-lg border ${
                          isCompleted
                            ? 'bg-green-50 border-green-200'
                            : isPending
                            ? 'bg-white border-gray-200'
                            : 'bg-blue-50 border-blue-200'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                isCompleted
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {task.inventory.sku!.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                SKU: {task.inventory.sku!.skuCode} | 货架:{' '}
                                {task.inventory.shelf.code}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                需拣数量: <span className="font-bold text-gray-900">{task.qty}</span>{' '}
                                {task.inventory.sku!.unit} | 库存:{' '}
                                <span
                                  className={`font-bold ${
                                    task.inventory.quantity < task.qty
                                      ? 'text-red-600'
                                      : 'text-green-600'
                                  }`}
                                >
                                  {task.inventory.quantity}
                                </span>{' '}
                                {task.inventory.sku!.unit}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <StatusBadge status={task.status} type="task" />
                            {canComplete && (
                              <button
                                onClick={() => onCompleteTask(task)}
                                disabled={loading || task.inventory.quantity < task.qty}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                              >
                                确认拣货
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <Empty
            title="请选择一个订单"
            description="从左侧列表选择订单查看拣货详情"
          />
        )}
      </div>
    </div>
  );
}

function ChecksTab({
  checks,
}: {
  checks: InventoryCheckWithDetails[];
}) {
  if (checks.length === 0) {
    return <Empty title="暂无盘点记录" description="请先进行盘点操作" />;
  }

  return (
    <div className="space-y-6">
      {/* 统计 */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500">总盘点数</p>
          <p className="text-2xl font-bold text-gray-900">{checks.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500">正常完成</p>
          <p className="text-2xl font-bold text-green-600">
            {checks.filter((c) => c.status === CheckStatus.COMPLETED).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500">存在差异</p>
          <p className="text-2xl font-bold text-red-600">
            {checks.filter((c) => c.status === CheckStatus.DISCREPANCY).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500">完成率</p>
          <p className="text-2xl font-bold text-blue-600">
            {checks.length > 0
              ? Math.round(
                  (checks.filter((c) => c.status === CheckStatus.COMPLETED).length /
                    checks.length) *
                    100
                )
              : 0}
            %
          </p>
        </div>
      </div>

      {/* 盘点记录表格 */}
      <div className="overflow-x-auto">
        <table className="w-full table-dense">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">盘点时间</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">货架编码</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">SKU</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">商品名称</th>
              <th className="text-center px-4 py-3 text-sm font-medium text-gray-600">期望数量</th>
              <th className="text-center px-4 py-3 text-sm font-medium text-gray-600">实际数量</th>
              <th className="text-center px-4 py-3 text-sm font-medium text-gray-600">差异</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">状态</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">盘点人</th>
            </tr>
          </thead>
          <tbody>
            {checks.map((check) => (
              <tr
                key={check.id}
                className={`border-b hover:bg-gray-50 ${
                  check.status === CheckStatus.DISCREPANCY ? 'bg-red-50/50' : ''
                }`}
              >
                <td className="px-4 py-3 text-sm text-gray-500">
                  {check.checkedAt
                    ? new Date(check.checkedAt).toLocaleString('zh-CN')
                    : '-'}
                </td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {check.inventory?.shelf?.code || '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {check.inventory?.sku?.skuCode || '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">
                  {check.inventory?.sku?.name || '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-900 text-center">
                  {check.expectedQty}
                </td>
                <td className="px-4 py-3 text-sm text-gray-900 text-center">
                  {check.actualQty}
                </td>
                <td
                  className={`px-4 py-3 text-sm font-bold text-center ${
                    check.difference < 0
                      ? 'text-red-600'
                      : check.difference > 0
                      ? 'text-green-600'
                      : 'text-gray-600'
                  }`}
                >
                  {check.difference > 0 ? '+' : ''}
                  {check.difference}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={check.status} type="check" />
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {check.checkedBy || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrderDetailModal({
  order,
  onClose,
  onStartPicking,
  onCompleteTask,
  loading,
}: {
  order: OrderWithDetails;
  onClose: () => void;
  onStartPicking: (order: OrderWithDetails) => void;
  onCompleteTask: (task: any) => void;
  loading: boolean;
}) {
  const totalTasks = order.pickingTasks.length;
  const completedTasks = order.pickingTasks.filter(
    (t) => t.status === TaskStatus.COMPLETED
  ).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-screen overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">{order.orderNo}</h3>
            <p className="text-sm text-gray-500">{order.customerName}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} type="order" />
            <StatusBadge status={order.priority} type="priority" />
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* 进度条 */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">拣货进度</span>
              <span className="text-sm font-bold text-gray-900">
                {completedTasks}/{totalTasks} ({progress}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-primary-600 h-3 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* 订单项 */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">订单项</h4>
            <div className="overflow-x-auto">
              <table className="w-full table-dense">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-4 py-2 text-sm font-medium text-gray-600">SKU</th>
                    <th className="text-left px-4 py-2 text-sm font-medium text-gray-600">商品名称</th>
                    <th className="text-center px-4 py-2 text-sm font-medium text-gray-600">需求数量</th>
                    <th className="text-center px-4 py-2 text-sm font-medium text-gray-600">已拣数量</th>
                    <th className="text-left px-4 py-2 text-sm font-medium text-gray-600">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {order.orderItems.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="px-4 py-3 text-sm text-gray-600">{item.sku.skuCode}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.sku.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-center">
                        {item.requestedQty}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-center">
                        {item.pickedQty}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} type="task" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 拣货任务 */}
          {order.pickingTasks.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">拣货任务</h4>
              <div className="space-y-3">
                {order.pickingTasks.map((task, index) => {
                  const isCompleted = task.status === TaskStatus.COMPLETED;
                  const canComplete = task.status === TaskStatus.PENDING && order.status === OrderStatus.PICKING;

                  return (
                    <div
                      key={task.id}
                      className={`p-4 rounded-lg border ${
                        isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{task.inventory.sku!.name}</p>
                            <p className="text-sm text-gray-500">
                              货架: {task.inventory.shelf.code} | 库存: {task.inventory.quantity}
                            </p>
                            <p className="text-sm text-gray-600">
                              需拣: {task.qty} {task.inventory.sku!.unit}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge status={task.status} type="task" />
                          {canComplete && (
                            <button
                              onClick={() => onCompleteTask(task)}
                              disabled={loading || task.inventory.quantity < task.qty}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                            >
                              确认拣货
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            关闭
          </button>
          {order.status === OrderStatus.PENDING && (
            <button
              onClick={() => onStartPicking(order)}
              disabled={loading}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              开始拣货
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
