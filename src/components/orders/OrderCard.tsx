import { Calendar, MapPin, User, Phone, Mail, ChevronRight, Trash2, Edit, Package } from 'lucide-react';
import { Order, OrderStatus } from '@/types';
import { cn, formatDate, formatPrice, getOrderStatusColor, getOrderStatusLabel } from '@/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';

interface OrderCardProps {
  order: Order;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

export function OrderCard({
  order,
  onClick,
  onEdit,
  onDelete,
  className,
}: OrderCardProps) {
  const totalAmount = order.package?.price || 0;
  const remainingAmount = totalAmount - order.totalPaid;

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow animate-fade-in',
        className
      )}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <h3 className="font-semibold text-gray-900 truncate">{order.clientName}</h3>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getOrderStatusColor(order.status)}>
                {getOrderStatusLabel(order.status)}
              </Badge>
              {order.package && (
                <Badge variant="info">
                  <Package className="w-3 h-3 mr-1" />
                  {order.package.name}
                </Badge>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClick}
            className="flex-shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span>{formatDate(order.shootDate, 'yyyy年 MM月 dd日')}</span>
          </div>
          {order.shootLocation && (
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">{order.shootLocation}</span>
            </div>
          )}
          {order.clientPhone && (
            <div className="flex items-center gap-2 text-gray-600">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{order.clientPhone}</span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-500">进度</span>
            <span className="font-medium text-gray-700">{order.progressPercent}%</span>
          </div>
          <Progress
            value={order.progressPercent}
            color={
              order.status === OrderStatus.COMPLETED
                ? 'success'
                : order.status === OrderStatus.DELIVERED
                ? 'warning'
                : 'primary'
            }
          />
        </div>

        {order.package && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">订单金额</span>
              <span className="font-semibold text-gray-900">
                {formatPrice(order.package.price)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-gray-500">已支付</span>
              <span className={cn(
                'font-medium',
                remainingAmount > 0 ? 'text-orange-600' : 'text-green-600'
              )}>
                {formatPrice(order.totalPaid)}
                {remainingAmount > 0 && (
                  <span className="text-gray-400 ml-1">
                    (剩余 {formatPrice(remainingAmount)})
                  </span>
                )}
              </span>
            </div>
          </div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2">
          {onEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="w-4 h-4 mr-1" />
              编辑
            </Button>
          )}
          {onDelete && (
            <Button variant="destructive" size="sm" onClick={onDelete}>
              <Trash2 className="w-4 h-4 mr-1" />
              删除
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
