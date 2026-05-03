'use client';

import { useState, useEffect } from 'react';
import { useFetch, useMutation } from '@/hooks/useFetch';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import Empty from '@/components/Empty';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/Card';
import Button from '@/components/Button';
import { Select, Input, Textarea } from '@/components/Input';
import { Badge, OrderStatusBadge } from '@/components/Badge';
import Modal from '@/components/Modal';
import { formatDate, formatDateTime, formatCurrency, getDateLabel } from '@/lib/utils';

const OrderStatus = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

// 模拟回收员ID
const MOCK_COLLECTOR_ID = 'mock-collector-id';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  user: { name: string; phone: string };
  address: {
    building: string;
    unit: string;
    roomNumber: string;
    contactName: string;
    contactPhone: string;
  };
  timeSlot?: { startTime: string; endTime: string };
  orderItems: Array<{
    category: { name: string; icon: string };
    weight: number;
    estimatedPoints: number;
  }>;
  totalWeight?: number;
  totalPoints?: number;
  notes?: string;
  exceptionNotes?: string;
  assignedTo?: string;
  scheduledDate?: string;
  createdAt: string;
}

interface ExchangeItem {
  id: string;
  name: string;
  description: string;
  image: string;
  pointsCost: number;
  stock: number;
  isActive: boolean;
}

interface PointsHistory {
  id: string;
  points: number;
  type: string;
  description: string;
  order?: { orderNumber: string };
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  phone: string;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'orders' | 'exchange' | 'points'>('orders');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showExceptionModal, setShowExceptionModal] = useState(false);
  const [selectedCollectorId, setSelectedCollectorId] = useState('');
  const [completeForm, setCompleteForm] = useState({
    totalWeight: '',
    totalPoints: '',
  });
  const [exceptionNotes, setExceptionNotes] = useState('');

  // 获取订单数据
  const {
    data: orders,
    loading: ordersLoading,
    error: ordersError,
    refetch: refetchOrders,
  } = useFetch<Order[]>('/api/orders', { autoFetch: true });

  // 获取回收员列表
  const {
    data: collectors,
    loading: collectorsLoading,
  } = useFetch<User[]>('/api/collectors', { autoFetch: true });

  // 获取兑换商品
  const {
    data: exchangeItems,
    loading: exchangeItemsLoading,
    error: exchangeItemsError,
  } = useFetch<ExchangeItem[]>('/api/exchange-items?activeOnly=true', { autoFetch: true });

  // 获取积分记录 (使用第一个用户作为示例)
  const {
    data: pointsData,
    loading: pointsLoading,
    error: pointsError,
  } = useFetch<{ totalPoints: number; history: PointsHistory[] }>(
    '/api/points?userId=mock-user-id',
    { autoFetch: true }
  );

  // 更新订单状态
  const { mutate: updateOrder } = useMutation('/api/orders', 'PATCH', {
    onSuccess: () => {
      refetchOrders();
      setShowOrderDetail(false);
      setShowAssignModal(false);
      setShowCompleteModal(false);
      setShowExceptionModal(false);
    },
  });

  // 过滤订单
  const filteredOrders = orders?.filter((order) => {
    if (orderStatusFilter === 'ALL') return true;
    return order.status === orderStatusFilter;
  });

  // 按楼栋分组
  const groupedOrders = filteredOrders?.reduce((acc, order) => {
    const building = order.address.building || '未分组';
    if (!acc[building]) {
      acc[building] = [];
    }
    acc[building].push(order);
    return acc;
  }, {} as Record<string, Order[]>);

  // 统计数据
  const stats = {
    total: orders?.length || 0,
    pending: orders?.filter((o) => o.status === OrderStatus.PENDING).length || 0,
    inProgress: orders?.filter(
      (o) => o.status === OrderStatus.ASSIGNED || o.status === OrderStatus.IN_PROGRESS
    ).length || 0,
    completed: orders?.filter((o) => o.status === OrderStatus.COMPLETED).length || 0,
  };

  // 派单
  const handleAssign = () => {
    if (!selectedOrder || !selectedCollectorId) return;
    updateOrder({
      id: selectedOrder.id,
      status: OrderStatus.ASSIGNED,
      assignedTo: selectedCollectorId,
    });
  };

  // 开始回收
  const handleStart = (order: Order) => {
    updateOrder({
      id: order.id,
      status: OrderStatus.IN_PROGRESS,
    });
    setSelectedOrder(null);
  };

  // 完成回收
  const handleComplete = () => {
    if (!selectedOrder) return;
    updateOrder({
      id: selectedOrder.id,
      status: OrderStatus.COMPLETED,
      totalWeight: parseFloat(completeForm.totalWeight) || 0,
      totalPoints: parseFloat(completeForm.totalPoints) || 0,
    });
  };

  // 异常备注
  const handleException = () => {
    if (!selectedOrder || !exceptionNotes.trim()) return;
    updateOrder({
      id: selectedOrder.id,
      exceptionNotes,
    });
    setExceptionNotes('');
  };

  // 取消订单
  const handleCancel = (order: Order) => {
    if (confirm('确定要取消这个订单吗？')) {
      fetch(`/api/orders/${order.id}`, {
        method: 'DELETE',
      }).then(() => {
        refetchOrders();
        setShowOrderDetail(false);
      });
    }
  };

  // 状态标签配置
  const statusTabs = [
    { key: 'ALL', label: '全部', count: stats.total },
    { key: OrderStatus.PENDING, label: '待派单', count: stats.pending },
    { key: 'IN_PROGRESS', label: '进行中', count: stats.inProgress },
    { key: OrderStatus.COMPLETED, label: '已完成', count: stats.completed },
  ];

  if (ordersLoading && !orders) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading text="加载中..." size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800">回收管理看板</h1>
              <p className="text-sm text-gray-500 mt-1">管理回收订单、积分兑换</p>
            </div>
            <Button variant="outline" onClick={() => refetchOrders()}>
              刷新数据
            </Button>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="text-center">
            <CardContent className="py-4">
              <div className="text-3xl font-bold text-gray-800">{stats.total}</div>
              <div className="text-sm text-gray-500 mt-1">总订单</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="py-4">
              <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-500 mt-1">待派单</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="py-4">
              <div className="text-3xl font-bold text-blue-600">{stats.inProgress}</div>
              <div className="text-sm text-gray-500 mt-1">进行中</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="py-4">
              <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-sm text-gray-500 mt-1">已完成</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 主标签页 */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-4 border-b border-gray-200 mb-6">
          {[
            { key: 'orders' as const, label: '订单管理', icon: '📋' },
            { key: 'exchange' as const, label: '积分兑换', icon: '🎁' },
            { key: 'points' as const, label: '积分记录', icon: '💰' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'text-green-600 border-green-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* 订单管理标签页 */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* 状态过滤 */}
            <div className="flex flex-wrap gap-2">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setOrderStatusFilter(tab.key)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    orderStatusFilter === tab.key
                      ? 'bg-green-500 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {tab.label}
                  <span className="ml-1 opacity-70">({tab.count})</span>
                </button>
              ))}
            </div>

            {/* 订单列表 - 按楼栋分组 */}
            {ordersError ? (
              <ErrorState
                title="加载订单失败"
                message={ordersError}
                onRetry={refetchOrders}
              />
            ) : !filteredOrders || filteredOrders.length === 0 ? (
              <Empty title="暂无订单" description="当前筛选条件下没有订单" />
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedOrders || {}).map(([building, buildingOrders]) => (
                  <div key={building}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <h3 className="text-lg font-semibold text-gray-800">{building}</h3>
                      <Badge variant="info">{buildingOrders.length} 个订单</Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {buildingOrders.map((order) => (
                        <Card
                          key={order.id}
                          hoverable
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowOrderDetail(true);
                          }}
                        >
                          <CardHeader className="flex items-center justify-between pb-2">
                            <div>
                              <CardTitle className="text-sm">{order.orderNumber}</CardTitle>
                              <p className="text-xs text-gray-500 mt-1">
                                {order.scheduledDate
                                  ? `${getDateLabel(order.scheduledDate)} ${formatDate(order.scheduledDate)}`
                                  : formatDateTime(order.createdAt)}
                              </p>
                            </div>
                            <OrderStatusBadge status={order.status} />
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">📍</span>
                                <span className="text-sm">
                                  {order.address.building} {order.address.unit} {order.address.roomNumber}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">👤</span>
                                <span className="text-sm">
                                  {order.address.contactName} {order.address.contactPhone}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {order.orderItems.slice(0, 3).map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600"
                                  >
                                    {item.category.icon} {item.category.name} {item.weight}kg
                                  </span>
                                ))}
                                {order.orderItems.length > 3 && (
                                  <span className="text-xs text-gray-400">
                                    +{order.orderItems.length - 3} 种
                                  </span>
                                )}
                              </div>
                            </div>
                          </CardContent>
                          <CardFooter className="flex justify-between items-center">
                            {order.assignedTo && (
                              <span className="text-xs text-gray-500">已派单</span>
                            )}
                            <div className="flex gap-2 ml-auto">
                              {order.status === OrderStatus.PENDING && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedOrder(order);
                                    setShowAssignModal(true);
                                  }}
                                >
                                  派单
                                </Button>
                              )}
                              {order.status === OrderStatus.ASSIGNED && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStart(order);
                                  }}
                                >
                                  开始回收
                                </Button>
                              )}
                              {order.status === OrderStatus.IN_PROGRESS && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedOrder(order);
                                    // 预填预估积分
                                    const estimatedPoints = order.orderItems.reduce(
                                      (sum, item) => sum + item.estimatedPoints.toNumber(),
                                      0
                                    );
                                    const estimatedWeight = order.orderItems.reduce(
                                      (sum, item) => sum + item.weight.toNumber(),
                                      0
                                    );
                                    setCompleteForm({
                                      totalWeight: estimatedWeight.toString(),
                                      totalPoints: estimatedPoints.toString(),
                                    });
                                    setShowCompleteModal(true);
                                  }}
                                >
                                  完成
                                </Button>
                              )}
                            </div>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 积分兑换标签页 */}
        {activeTab === 'exchange' && (
          <div className="space-y-6">
            {/* 积分余额卡片 */}
            <Card>
              <CardHeader>
                <CardTitle>当前积分</CardTitle>
              </CardHeader>
              <CardContent>
                {pointsLoading ? (
                  <Loading text="加载中..." />
                ) : pointsError ? (
                  <ErrorState title="加载失败" message={pointsError} />
                ) : (
                  <div className="flex items-center justify-center py-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-green-600">
                        {formatCurrency(pointsData?.totalPoints || 0)}
                      </div>
                      <div className="text-gray-500 mt-2">可用积分</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 兑换商品列表 */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">兑换商品</h3>
              {exchangeItemsLoading ? (
                <Loading text="加载商品中..." />
              ) : exchangeItemsError ? (
                <ErrorState title="加载商品失败" message={exchangeItemsError} />
              ) : !exchangeItems || exchangeItems.length === 0 ? (
                <Empty title="暂无兑换商品" description="敬请期待" />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {exchangeItems.map((item) => (
                    <Card key={item.id} hoverable>
                      <CardContent className="text-center">
                        <div className="text-5xl mb-3">{item.image}</div>
                        <h4 className="font-medium text-gray-800">{item.name}</h4>
                        <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                        <div className="mt-3 flex items-center justify-center gap-1">
                          <span className="text-green-600 font-bold text-lg">
                            {formatCurrency(item.pointsCost)}
                          </span>
                          <span className="text-gray-400 text-sm">积分</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          库存: {item.stock}
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button
                          variant="primary"
                          fullWidth
                          size="sm"
                          disabled={item.stock <= 0 || (pointsData?.totalPoints || 0) < item.pointsCost}
                        >
                          {item.stock <= 0
                            ? '已售罄'
                            : (pointsData?.totalPoints || 0) < item.pointsCost
                            ? '积分不足'
                            : '立即兑换'}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 积分记录标签页 */}
        {activeTab === 'points' && (
          <div className="space-y-6">
            {/* 积分汇总 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500">总积分</div>
                      <div className="text-2xl font-bold text-green-600 mt-1">
                        {formatCurrency(pointsData?.totalPoints || 0)}
                      </div>
                    </div>
                    <div className="text-4xl">💰</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500">获得积分</div>
                      <div className="text-2xl font-bold text-green-600 mt-1">
                        +{formatCurrency(
                          pointsData?.history
                            .filter((h) => h.type === 'EARN')
                            .reduce((sum, h) => sum + h.points.toNumber(), 0) || 0
                        )}
                      </div>
                    </div>
                    <div className="text-4xl">📈</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500">兑换记录</div>
                      <div className="text-2xl font-bold text-red-600 mt-1">
                        -{formatCurrency(
                          pointsData?.history
                            .filter((h) => h.type === 'SPEND')
                            .reduce((sum, h) => sum + h.points.toNumber(), 0) || 0
                        )}
                      </div>
                    </div>
                    <div className="text-4xl">📊</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 积分规则可视化 */}
            <Card>
              <CardHeader>
                <CardTitle>积分规则</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { name: '废纸', points: 0.5, icon: '📄', color: 'bg-yellow-100 text-yellow-700' },
                    { name: '塑料', points: 1.0, icon: '🥤', color: 'bg-blue-100 text-blue-700' },
                    { name: '金属', points: 1.5, icon: '🥫', color: 'bg-gray-100 text-gray-700' },
                    { name: '玻璃', points: 0.8, icon: '🍾', color: 'bg-purple-100 text-purple-700' },
                    { name: '电子产品', points: 2.0, icon: '📱', color: 'bg-pink-100 text-pink-700' },
                    { name: '纺织品', points: 0.6, icon: '👕', color: 'bg-teal-100 text-teal-700' },
                    { name: '厨余垃圾', points: 0.3, icon: '🍎', color: 'bg-green-100 text-green-700' },
                    { name: '有害垃圾', points: 3.0, icon: '⚠️', color: 'bg-red-100 text-red-700' },
                  ].map((rule) => (
                    <div
                      key={rule.name}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${rule.color}`}>
                        <span className="text-xl">{rule.icon}</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{rule.name}</div>
                        <div className="text-sm text-gray-500">
                          {formatCurrency(rule.points)} 积分/kg
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 积分记录列表 */}
            <Card>
              <CardHeader>
                <CardTitle>积分明细</CardTitle>
              </CardHeader>
              <CardContent>
                {pointsLoading ? (
                  <Loading text="加载积分记录中..." />
                ) : pointsError ? (
                  <ErrorState title="加载失败" message={pointsError} />
                ) : !pointsData?.history || pointsData.history.length === 0 ? (
                  <Empty title="暂无积分记录" description="开始回收物品获得积分吧" />
                ) : (
                  <div className="divide-y divide-gray-100">
                    {pointsData.history.map((record) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              record.type === 'EARN' ? 'bg-green-100' : 'bg-red-100'
                            }`}
                          >
                            <span className="text-lg">
                              {record.type === 'EARN' ? '📥' : '📤'}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-800">{record.description}</div>
                            <div className="text-sm text-gray-500">
                              {formatDateTime(record.createdAt)}
                              {record.order?.orderNumber && (
                                <span className="ml-2 text-gray-400">
                                  订单: {record.order.orderNumber}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`font-bold text-lg ${
                            record.type === 'EARN' ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {record.type === 'EARN' ? '+' : ''}
                          {formatCurrency(record.points.toNumber())}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* 订单详情弹窗 */}
      <Modal
        isOpen={showOrderDetail}
        onClose={() => setShowOrderDetail(false)}
        title="订单详情"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* 订单状态和编号 */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">订单编号</div>
                <div className="font-mono font-medium text-gray-800">
                  {selectedOrder.orderNumber}
                </div>
              </div>
              <OrderStatusBadge status={selectedOrder.status} />
            </div>

            {/* 用户和地址 */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">🏠</span>
                </div>
                <div>
                  <div className="font-medium text-gray-800">
                    {selectedOrder.address.building} {selectedOrder.address.unit}{' '}
                    {selectedOrder.address.roomNumber}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {selectedOrder.address.contactName} {selectedOrder.address.contactPhone}
                  </div>
                  {selectedOrder.notes && (
                    <div className="text-sm text-gray-500 mt-1">
                      备注: {selectedOrder.notes}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 预约时间 */}
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">预约时间</h4>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-800">
                  {selectedOrder.scheduledDate
                    ? `${getDateLabel(selectedOrder.scheduledDate)} ${formatDate(selectedOrder.scheduledDate)}`
                    : '未预约'}
                </div>
                {selectedOrder.timeSlot && (
                  <div className="text-sm text-gray-500 mt-1">
                    {selectedOrder.timeSlot.startTime} - {selectedOrder.timeSlot.endTime}
                  </div>
                )}
              </div>
            </div>

            {/* 回收物品 */}
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">回收物品</h4>
              <div className="space-y-2">
                {selectedOrder.orderItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.category.icon}</span>
                      <div>
                        <div className="font-medium text-gray-800">{item.category.name}</div>
                        <div className="text-sm text-gray-500">{item.weight.toNumber()} kg</div>
                      </div>
                    </div>
                    <div className="text-green-600 font-medium">
                      +{formatCurrency(item.estimatedPoints.toNumber())} 积分
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 异常备注 */}
            {selectedOrder.exceptionNotes && (
              <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                <div className="flex items-start gap-2">
                  <span className="text-red-500">⚠️</span>
                  <div>
                    <div className="font-medium text-red-800">异常备注</div>
                    <div className="text-sm text-red-600 mt-1">
                      {selectedOrder.exceptionNotes}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 实际重量和积分 (已完成订单) */}
            {selectedOrder.status === OrderStatus.COMPLETED && selectedOrder.totalWeight && (
              <div className="p-4 bg-green-50 rounded-xl">
                <h4 className="text-sm font-medium text-green-800 mb-2">回收结果</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-green-600">实际重量</div>
                    <div className="text-xl font-bold text-green-800">
                      {selectedOrder.totalWeight.toNumber()} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-green-600">获得积分</div>
                    <div className="text-xl font-bold text-green-800">
                      +{formatCurrency(selectedOrder.totalPoints?.toNumber() || 0)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
              {selectedOrder.status === OrderStatus.PENDING && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowOrderDetail(false);
                    setShowAssignModal(true);
                  }}
                >
                  派单
                </Button>
              )}
              {selectedOrder.status === OrderStatus.ASSIGNED && (
                <Button
                  variant="primary"
                  onClick={() => {
                    handleStart(selectedOrder);
                  }}
                >
                  开始回收
                </Button>
              )}
              {selectedOrder.status === OrderStatus.IN_PROGRESS && (
                <>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setShowOrderDetail(false);
                      const estimatedPoints = selectedOrder.orderItems.reduce(
                        (sum, item) => sum + item.estimatedPoints.toNumber(),
                        0
                      );
                      const estimatedWeight = selectedOrder.orderItems.reduce(
                        (sum, item) => sum + item.weight.toNumber(),
                        0
                      );
                      setCompleteForm({
                        totalWeight: estimatedWeight.toString(),
                        totalPoints: estimatedPoints.toString(),
                      });
                      setShowCompleteModal(true);
                    }}
                  >
                    完成回收
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setExceptionNotes('');
                      setShowOrderDetail(false);
                      setShowExceptionModal(true);
                    }}
                  >
                    异常备注
                  </Button>
                </>
              )}
              {selectedOrder.status === OrderStatus.PENDING && (
                <Button variant="danger" onClick={() => handleCancel(selectedOrder)}>
                  取消订单
                </Button>
              )}
              <Button variant="secondary" onClick={() => setShowOrderDetail(false)}>
                关闭
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 派单弹窗 */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="指派回收员"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              disabled={!selectedCollectorId}
              onClick={handleAssign}
            >
              确认派单
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {selectedOrder && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500">订单</div>
              <div className="font-medium">{selectedOrder.orderNumber}</div>
              <div className="text-sm text-gray-500 mt-1">
                {selectedOrder.address.building} {selectedOrder.address.unit}{' '}
                {selectedOrder.address.roomNumber}
              </div>
            </div>
          )}

          {collectorsLoading ? (
            <Loading text="加载回收员列表..." />
          ) : !collectors || collectors.length === 0 ? (
            <Empty title="暂无回收员" description="请先添加回收员" />
          ) : (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">选择回收员</label>
              {collectors.map((collector) => (
                <div
                  key={collector.id}
                  onClick={() => setSelectedCollectorId(collector.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedCollectorId === collector.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-800">{collector.name}</div>
                      <div className="text-sm text-gray-500">{collector.phone}</div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedCollectorId === collector.id
                          ? 'border-green-500 bg-green-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedCollectorId === collector.id && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* 完成回收弹窗 */}
      <Modal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        title="完成回收"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCompleteModal(false)}>
              取消
            </Button>
            <Button variant="primary" onClick={handleComplete}>
              确认完成
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {selectedOrder && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500">订单</div>
              <div className="font-medium">{selectedOrder.orderNumber}</div>
            </div>
          )}

          <Input
            label="实际重量 (kg)"
            type="number"
            step="0.1"
            min="0"
            placeholder="请输入实际重量"
            value={completeForm.totalWeight}
            onChange={(e) =>
              setCompleteForm((prev) => ({ ...prev, totalWeight: e.target.value }))
            }
          />

          <Input
            label="获得积分"
            type="number"
            step="0.1"
            min="0"
            placeholder="请输入获得积分"
            value={completeForm.totalPoints}
            onChange={(e) =>
              setCompleteForm((prev) => ({ ...prev, totalPoints: e.target.value }))
            }
            helperText="根据实际重量计算积分"
          />

          {selectedOrder && (
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-sm text-gray-500 mb-2">预估信息（仅供参考）</div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500">预估重量</div>
                  <div className="font-medium">
                    {selectedOrder.orderItems.reduce(
                      (sum, item) => sum + item.weight.toNumber(),
                      0
                    )}{' '}
                    kg
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">预估积分</div>
                  <div className="font-medium">
                    +
                    {formatCurrency(
                      selectedOrder.orderItems.reduce(
                        (sum, item) => sum + item.estimatedPoints.toNumber(),
                        0
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* 异常备注弹窗 */}
      <Modal
        isOpen={showExceptionModal}
        onClose={() => setShowExceptionModal(false)}
        title="异常备注"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowExceptionModal(false)}>
              取消
            </Button>
            <Button variant="primary" disabled={!exceptionNotes.trim()} onClick={handleException}>
              保存
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {selectedOrder && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500">订单</div>
              <div className="font-medium">{selectedOrder.orderNumber}</div>
            </div>
          )}

          <Textarea
            label="异常原因"
            placeholder="请输入异常原因和处理情况..."
            value={exceptionNotes}
            onChange={(e) => setExceptionNotes(e.target.value)}
            rows={5}
          />
        </div>
      </Modal>
    </div>
  );
}
