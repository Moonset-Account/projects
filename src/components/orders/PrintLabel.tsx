import { OrderWithItems } from '@/lib/types';
import StatusBadge from './StatusBadge';

interface PrintLabelProps {
  order: OrderWithItems;
  onClose: () => void;
}

export default function PrintLabel({ order, onClose }: PrintLabelProps) {
  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto no-print">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        ></div>

        <div className="relative inline-block w-full max-w-lg p-6 my-8 text-left align-middle bg-white shadow-xl rounded-2xl">
          <div className="flex items-center justify-between mb-4 no-print">
            <h3 className="text-lg font-semibold text-gray-900">打印标签预览</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 mb-6 print-only:block">
            <div className="text-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 mb-1">🌸 花递鲜花</h2>
              <p className="text-xs text-gray-500">用心传递每一份美好</p>
            </div>

            <div className="border-t border-b border-gray-200 py-4 mb-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-xs text-gray-500">订单号</p>
                  <p className="font-mono font-semibold text-gray-900">{order.orderNumber}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500">收件人</p>
                  <p className="font-medium text-gray-900">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">联系电话</p>
                  <p className="font-medium text-gray-900">{order.customerPhone || '-'}</p>
                </div>
              </div>

              {order.customerAddress && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500">配送地址</p>
                  <p className="font-medium text-gray-900 text-sm">{order.customerAddress}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-500">预计送达</p>
                <p className="font-medium text-gray-900">{formatDateTime(order.deliveryTime)}</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">花束清单</p>
              <div className="space-y-1">
                {order.items.map((item, index) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">
                      {index + 1}. {item.bouquetRecipe?.name || item.customName || '定制花束'}
                    </span>
                    <span className="text-gray-500">×{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {order.customerNote && (
              <div className="bg-yellow-50 rounded-lg p-3 mb-4">
                <p className="text-xs text-gray-500 mb-1">客户备注</p>
                <p className="text-sm text-gray-700">{order.customerNote}</p>
              </div>
            )}

            <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-200">
              <p>感谢您的订购！如有问题请联系客服</p>
              <p className="mt-1">打印时间: {new Date().toLocaleString('zh-CN')}</p>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 no-print">
            <button
              onClick={onClose}
              className="btn-outline"
            >
              取消
            </button>
            <button
              onClick={handlePrint}
              className="btn-primary"
            >
              打印标签
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
