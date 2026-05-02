import { OrderWithItems, OrderStatus } from '@/lib/types';
import StatusBadge from './StatusBadge';
import CountdownTimer from './CountdownTimer';

interface OrderCardProps {
  order: OrderWithItems;
  viewMode?: 'card' | 'list';
  onStatusChange?: (id: string, status: OrderStatus) => void;
  onPrintLabel?: (order: OrderWithItems) => void;
  onViewDetails?: (order: OrderWithItems) => void;
}

const statusFlow: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'];

export default function OrderCard({
  order,
  viewMode = 'card',
  onStatusChange,
  onPrintLabel,
  onViewDetails,
}: OrderCardProps) {
  const currentIndex = statusFlow.indexOf(order.status as OrderStatus);
  const nextStatus = currentIndex < statusFlow.length - 1 ? statusFlow[currentIndex + 1] : null;

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusActionLabels: Partial<Record<OrderStatus, string>> = {
    PENDING: '确认订单',
    CONFIRMED: '开始制作',
    PREPARING: '完成制作',
    READY: '完成交付',
  };

  if (viewMode === 'list') {
    return (
      <div
        className="card card-hover p-4"
        onClick={() => onViewDetails?.(order)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-900">{order.orderNumber}</span>
                <StatusBadge status={order.status} />
                {order.isUrgent && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                    加急
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">
                {order.customerName} · {order.items.reduce((acc, item) => acc + item.quantity, 0)}束
              </p>
            </div>
          </div>
          <div className="text-right">
            <CountdownTimer deliveryTime={order.deliveryTime} isUrgent={order.isUrgent} />
            <p className="text-sm font-medium text-gray-900 mt-1">
              ¥{order.totalAmount.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card card-hover">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900">{order.orderNumber}</h3>
              <StatusBadge status={order.status} />
              {order.isUrgent && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                  加急
                </span>
              )}
            </div>
            <CountdownTimer deliveryTime={order.deliveryTime} isUrgent={order.isUrgent} />
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600">¥{order.totalAmount.toFixed(2)}</p>
            <p className="text-xs text-gray-500">预计送达: {formatDateTime(order.deliveryTime)}</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center space-x-2">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-sm text-gray-700">{order.customerName}</span>
          {order.customerPhone && (
            <span className="text-sm text-gray-500">{order.customerPhone}</span>
          )}
        </div>

        {order.customerAddress && (
          <div className="flex items-start space-x-2">
            <svg className="w-4 h-4 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-sm text-gray-600">{order.customerAddress}</span>
          </div>
        )}

        {order.customerNote && (
          <div className="flex items-start space-x-2">
            <svg className="w-4 h-4 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            <span className="text-sm text-gray-600 bg-yellow-50 px-2 py-1 rounded">{order.customerNote}</span>
          </div>
        )}

        <div className="border-t border-gray-100 pt-3 mt-3">
          <p className="text-xs text-gray-500 mb-2">花束清单</p>
          <div className="space-y-1">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">
                  {item.bouquetRecipe?.name || item.customName || '定制花束'} × {item.quantity}
                </span>
                <span className="text-gray-500">
                  {item.unitPrice ? `¥${(item.unitPrice * item.quantity).toFixed(2)}` : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails?.(order);
            }}
            className="btn-outline text-sm py-1.5 px-3"
          >
            详情
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrintLabel?.(order);
            }}
            className="btn-outline text-sm py-1.5 px-3"
          >
            打印标签
          </button>
        </div>
        <div className="flex items-center space-x-2">
          {order.labelPrinted && (
            <span className="text-xs text-gray-500 flex items-center">
              <svg className="w-3 h-3 mr-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              已打印
            </span>
          )}
          {nextStatus && onStatusChange && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStatusChange(order.id, nextStatus);
              }}
              className="btn-primary text-sm py-1.5 px-3"
            >
              {statusActionLabels[order.status as OrderStatus] || '下一状态'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
