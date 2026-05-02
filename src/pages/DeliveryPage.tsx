import { useState, useMemo } from 'react';
import { Search, Plus, Filter, AlertCircle, Clock, Check, ChevronRight, Package as PackageIcon } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Order, OrderStatus, ProductionPhase } from '@/types';
import {
  formatDate,
  formatPrice,
  getOrderStatusLabel,
  getOrderStatusColor,
  getPhaseLabel,
  getPhaseOrder,
  getDaysUntilDue,
  isOverdue,
  cn,
} from '@/utils';
import { OrderDetail } from '@/components/orders/OrderDetail';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';

export function DeliveryPage() {
  const { state, moveToNextPhase, moveToPreviousPhase, deleteOrder, loadData } = useApp();
  
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [phaseFilter, setPhaseFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedOrder = state.orders.find((o) => o.id === selectedOrderId) || null;
  const phaseOrder = getPhaseOrder();

  const filteredOrders = useMemo(() => {
    return state.orders.filter((order) => {
      if (order.status === OrderStatus.CANCELLED) {
        return false;
      }
      if (phaseFilter && order.currentPhase !== phaseFilter) {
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
  }, [state.orders, phaseFilter, searchQuery]);

  const ordersByPhase = useMemo(() => {
    const groups: Record<string, Order[]> = {};
    phaseOrder.forEach((phase) => {
      groups[phase] = filteredOrders.filter((o) => o.currentPhase === phase);
    });
    return groups;
  }, [filteredOrders, phaseOrder]);

  const phaseOptions = [
    { value: '', label: '全部阶段' },
    ...phaseOrder.map((phase) => ({
      value: phase,
      label: getPhaseLabel(phase),
    })),
  ];

  const handleDeleteOrder = async () => {
    if (selectedOrderId) {
      await deleteOrder(selectedOrderId);
      setSelectedOrderId(null);
    }
  };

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

  function PhaseCard({ order, phase }: { order: Order; phase: ProductionPhase }) {
    const totalAmount = order.package?.price || 0;
    const remainingAmount = totalAmount - order.totalPaid;
    const hasPaymentDue = order.paymentDueDate && remainingAmount > 0;
    const overdue = hasPaymentDue && isOverdue(order.paymentDueDate!);
    const daysDue = hasPaymentDue ? getDaysUntilDue(order.paymentDueDate!) : 0;

    return (
      <div
        onClick={() => setSelectedOrderId(order.id)}
        className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer animate-fade-in"
      >
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 truncate">{order.clientName}</h4>
              <p className="text-xs text-gray-500 mt-0.5">
                拍摄：{formatDate(order.shootDate, 'MM-dd')}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />
          </div>

          <div className="flex items-center gap-2 mb-3">
            <Badge className={getOrderStatusColor(order.status)}>
              {getOrderStatusLabel(order.status)}
            </Badge>
            {order.package && (
              <span className="text-xs text-gray-500 truncate">
                {order.package.name}
              </span>
            )}
          </div>

          <div className="space-y-2 mb-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">进度</span>
              <span className="font-medium text-gray-700">{order.progressPercent}%</span>
            </div>
            <Progress value={order.progressPercent} size="sm" />
          </div>

          <div className="pt-3 border-t border-gray-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">金额</span>
              <span className="font-medium text-gray-900">
                {formatPrice(order.totalPaid)} / {formatPrice(totalAmount)}
              </span>
            </div>

            {hasPaymentDue && (
              <div
                className={cn(
                  'flex items-center gap-1.5 text-xs p-2 rounded',
                  overdue ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-700'
                )}
              >
                {overdue ? (
                  <AlertCircle className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                <span>
                  {overdue ? '已逾期' : `剩余 ${daysDue} 天`}
                  <span className="ml-1 font-medium">
                    {formatPrice(remainingAmount)}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 rounded-b-xl">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">
              最近更新：{formatDate(order.updatedAt, 'MM-dd HH:mm')}
            </span>
            {order.clientConfirmed && (
              <Badge variant="success">
                <Check className="w-3 h-3 mr-1" />
                客户确认
              </Badge>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">后期交付</h1>
          <p className="text-sm text-gray-500 mt-1">
            追踪后期制作进度，管理成片交付
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 min-w-0">
            <Input
              placeholder="搜索客户姓名、电话..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              options={phaseOptions}
              value={phaseFilter}
              onChange={setPhaseFilter}
              placeholder="阶段筛选"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {phaseOrder.map((phase) => {
          const count = ordersByPhase[phase]?.length || 0;
          const isActive = phaseFilter === phase;
          
          return (
            <button
              key={phase}
              onClick={() => setPhaseFilter(isActive ? '' : phase)}
              className={cn(
                'p-4 rounded-xl border transition-all text-left',
                isActive
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 bg-white hover:border-primary-300'
              )}
            >
              <p className={cn(
                'text-2xl font-bold',
                isActive ? 'text-primary-600' : 'text-gray-900'
              )}>
                {count}
              </p>
              <p className={cn(
                'text-sm mt-1',
                isActive ? 'text-primary-700' : 'text-gray-500'
              )}>
                {getPhaseLabel(phase)}
              </p>
            </button>
          );
        })}
      </div>

      {filteredOrders.length > 0 ? (
        <div className="space-y-6">
          {phaseOrder.map((phase) => {
            const phaseOrders = ordersByPhase[phase] || [];
            if (phaseOrders.length === 0) return null;

            return (
              <div key={phase} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {getPhaseLabel(phase)}
                  </h3>
                  <Badge
                    variant={
                      phase === ProductionPhase.POST_PRODUCTION
                        ? 'primary'
                        : phase === ProductionPhase.DELIVERY
                        ? 'warning'
                        : phase === ProductionPhase.COMPLETED
                        ? 'success'
                        : 'default'
                    }
                  >
                    {phaseOrders.length} 个订单
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {phaseOrders.map((order) => (
                    <PhaseCard key={order.id} order={order} phase={phase} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <Empty
            type="orders"
            title="暂无订单"
            description="没有符合筛选条件的订单"
          />
        </div>
      )}

      {filteredOrders.some((o) => o.paymentDueDate && isOverdue(o.paymentDueDate)) && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-800">回款提醒</h4>
              <p className="text-sm text-red-700 mt-1">
                有订单已超过付款截止日期，请及时跟进回款。
              </p>
            </div>
          </div>
        </div>
      )}

      <OrderDetail
        isOpen={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        order={selectedOrder}
        onDelete={handleDeleteOrder}
        onMoveToNextPhase={
          selectedOrderId ? () => moveToNextPhase(selectedOrderId) : undefined
        }
        onMoveToPreviousPhase={
          selectedOrderId ? () => moveToPreviousPhase(selectedOrderId) : undefined
        }
      />
    </div>
  );
}
