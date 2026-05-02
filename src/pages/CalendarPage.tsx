import { useState, useMemo } from 'react';
import { Plus, Filter, Search, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Order, OrderStatus } from '@/types';
import {
  formatDate,
  getOrdersForDate,
  getOrderStatusColor,
  getOrderStatusLabel,
} from '@/utils';
import { Calendar } from '@/components/calendar/Calendar';
import { OrderCard } from '@/components/orders/OrderCard';
import { OrderDetail } from '@/components/orders/OrderDetail';
import { OrderForm } from '@/components/orders/OrderForm';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';

export function CalendarPage() {
  const { state, createOrder, updateOrder, deleteOrder, moveToNextPhase, moveToPreviousPhase, loadData } = useApp();
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedOrder = state.orders.find((o) => o.id === selectedOrderId) || null;
  const dateOrders = getOrdersForDate(selectedDate, state.orders);

  const filteredOrders = useMemo(() => {
    return state.orders.filter((order) => {
      if (statusFilter && order.status !== statusFilter) {
        return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          order.clientName.toLowerCase().includes(query) ||
          order.clientPhone.includes(query) ||
          (order.shootLocation && order.shootLocation.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [state.orders, statusFilter, searchQuery]);

  const handleCreateOrder = async (data: Partial<Order>) => {
    await createOrder(data);
    setShowCreateModal(false);
  };

  const handleUpdateOrder = async (data: Partial<Order>) => {
    if (selectedOrder) {
      await updateOrder({ ...selectedOrder, ...data } as Order);
      setShowEditModal(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (selectedOrderId) {
      await deleteOrder(selectedOrderId);
      setSelectedOrderId(null);
    }
  };

  const statusOptions = [
    { value: '', label: '全部状态' },
    { value: OrderStatus.PENDING, label: '待确认' },
    { value: OrderStatus.CONFIRMED, label: '已确认' },
    { value: OrderStatus.IN_PRODUCTION, label: '制作中' },
    { value: OrderStatus.DELIVERED, label: '已交付' },
    { value: OrderStatus.COMPLETED, label: '已完成' },
    { value: OrderStatus.CANCELLED, label: '已取消' },
  ];

  if (state.loadingState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading size="lg" text="加载中..." />
      </div>
    );
  }

  if (state.loadingState === 'error') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <ErrorState
          title="加载失败"
          message={state.error?.message || '无法加载数据，请重试'}
          onRetry={loadData}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">档期管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            查看和管理拍摄档期，创建新订单
          </p>
        </div>
        <Button
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreateModal(true)}
        >
          新建订单
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Calendar
            orders={state.orders}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            onAddOrder={() => setShowCreateModal(true)}
          />
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-3">
              <CalendarIcon className="w-5 h-5 text-gray-500" />
              <h3 className="font-semibold text-gray-900">
                {formatDate(selectedDate, 'MM月 dd日')} 档期
              </h3>
            </div>
            
            {dateOrders.length > 0 ? (
              <div className="space-y-3">
                {dateOrders.map((order) => (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{order.clientName}</span>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getOrderStatusColor(order.status)}>
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                      {order.package && (
                        <span className="text-xs text-gray-500">{order.package.name}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                type="calendar"
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Plus className="w-4 h-4" />}
                    onClick={() => setShowCreateModal(true)}
                  >
                    创建订单
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">全部订单</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="w-full sm:w-64">
                <Input
                  placeholder="搜索客户姓名、电话..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                />
              </div>
              <div className="w-full sm:w-40">
                <Select
                  options={statusOptions}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  placeholder="状态筛选"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4">
          {filteredOrders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onClick={() => setSelectedOrderId(order.id)}
                  onEdit={() => {
                    setSelectedOrderId(order.id);
                    setShowEditModal(true);
                  }}
                  onDelete={() => {
                    if (window.confirm('确定要删除这个订单吗？')) {
                      deleteOrder(order.id);
                    }
                  }}
                />
              ))}
            </div>
          ) : (
            <Empty
              type="orders"
              action={
                <Button
                  leftIcon={<Plus className="w-4 h-4" />}
                  onClick={() => setShowCreateModal(true)}
                >
                  创建第一个订单
                </Button>
              }
            />
          )}
        </div>
      </div>

      <OrderDetail
        isOpen={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        order={selectedOrder}
        onEdit={() => setShowEditModal(true)}
        onDelete={handleDeleteOrder}
        onMoveToNextPhase={
          selectedOrderId ? () => moveToNextPhase(selectedOrderId) : undefined
        }
        onMoveToPreviousPhase={
          selectedOrderId ? () => moveToPreviousPhase(selectedOrderId) : undefined
        }
      />

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="新建订单"
        size="xl"
      >
        <OrderForm
          packages={state.packages}
          orders={state.orders}
          initialDate={selectedDate}
          onSubmit={handleCreateOrder}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="编辑订单"
        size="xl"
      >
        {selectedOrder && (
          <OrderForm
            order={selectedOrder}
            packages={state.packages}
            orders={state.orders}
            onSubmit={handleUpdateOrder}
            onCancel={() => setShowEditModal(false)}
          />
        )}
      </Modal>
    </div>
  );
}
