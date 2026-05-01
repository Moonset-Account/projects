'use client';

import Image from 'next/image';
import { Clock, Package, ChevronRight, Star } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { Order } from '@/lib/types';
import { getOrderStatusLabel, getOrderStatusColor } from '@/lib/mockData';

interface OrderHistoryProps {
  orders: Order[];
  selectedOrderId: string | null;
  onSelectOrder: (order: Order) => void;
}

export function OrderHistory({ orders, selectedOrderId, onSelectOrder }: OrderHistoryProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8">
        <Package className="w-12 h-12 text-memorial-300 mx-auto mb-4" />
        <p className="text-memorial-500">暂无历史订单</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const isSelected = selectedOrderId === order.id;
        const hasReview = !!order.review;
        
        return (
          <button
            key={order.id}
            onClick={() => onSelectOrder(order)}
            className={`
              w-full text-left p-4 rounded-xl transition-all duration-200
              ${isSelected
                ? 'bg-memorial-50 border-2 border-memorial-300 shadow-md'
                : 'bg-white border border-memorial-100 hover:border-memorial-200 hover:shadow-sm'
              }
            `}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-lg bg-memorial-100 overflow-hidden relative flex-shrink-0">
                {order.pet.avatarUrl ? (
                  <Image
                    src={order.pet.avatarUrl}
                    alt={order.pet.name}
                    fill
                    className="object-cover"
                  />
                ) : null}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-memorial-800 truncate">
                    {order.pet.name} - {order.package.name}
                  </h4>
                  <ChevronRight className={`w-5 h-5 flex-shrink-0 ml-2 ${
                    isSelected ? 'text-memorial-500' : 'text-memorial-300'
                  }`} />
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                    <Clock className="w-3 h-3" />
                    {getOrderStatusLabel(order.status)}
                  </span>
                  {hasReview && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                      <Star className="w-3 h-3 fill-amber-400" />
                      已评价
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-memorial-500">
                  <span>
                    {format(order.scheduledDate, 'MM月dd日', { locale: zhCN })}
                  </span>
                  <span>{order.timeSlot}</span>
                  <span className="font-medium text-memorial-600">¥{order.totalPrice}</span>
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
