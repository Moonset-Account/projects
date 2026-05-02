import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, AlertTriangle } from 'lucide-react';
import {
  formatDate,
  getCalendarDays,
  getWeekDays,
  isDateInMonth,
  isTodayDate,
  isSameDate,
  addMonth,
  subtractMonth,
  getOrdersForDate,
  isDateConflicting,
} from '@/utils';
import { Order, OrderStatus } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getOrderStatusColor, getOrderStatusLabel } from '@/utils';
import { cn } from '@/utils';

interface CalendarProps {
  orders: Order[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onAddOrder?: (date?: Date) => void;
}

export function Calendar({
  orders,
  selectedDate,
  onDateSelect,
  onAddOrder,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const days = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
  const weekDays = getWeekDays();

  const handlePrevMonth = () => setCurrentMonth((prev) => subtractMonth(prev, 1));
  const handleNextMonth = () => setCurrentMonth((prev) => addMonth(prev, 1));

  const getDateOrders = (date: Date) => getOrdersForDate(date, orders);
  const hasConflict = (date: Date) => isDateConflicting(date, orders);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">
          {formatDate(currentMonth, 'yyyy年 MM月')}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handlePrevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleNextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          {onAddOrder && (
            <Button
              size="sm"
              onClick={() => onAddOrder(selectedDate)}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              新建订单
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-gray-100">
        {weekDays.map((day) => (
          <div
            key={day}
            className="px-2 py-2 text-center text-xs font-medium text-gray-500 bg-gray-50"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((date, index) => {
          const dateOrders = getDateOrders(date);
          const isSelected = isSameDate(date, selectedDate);
          const isToday = isTodayDate(date);
          const inMonth = isDateInMonth(date, currentMonth);
          const conflict = hasConflict(date) && dateOrders.length > 0;

          return (
            <div
              key={index}
              onClick={() => onDateSelect(date)}
              className={cn(
                'min-h-24 p-1 border-b border-r border-gray-100 cursor-pointer transition-colors hover:bg-gray-50',
                !inMonth && 'bg-gray-50',
                isSelected && 'bg-primary-50 ring-2 ring-inset ring-primary-500'
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={cn(
                    'text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full',
                    isToday && 'bg-primary-600 text-white',
                    isSelected && !isToday && 'text-primary-700 font-bold',
                    !inMonth && 'text-gray-400'
                  )}
                >
                  {date.getDate()}
                </span>
                {conflict && (
                  <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />
                )}
              </div>

              <div className="space-y-1">
                {dateOrders.slice(0, 2).map((order) => (
                  <div
                    key={order.id}
                    className="text-xs truncate px-1.5 py-0.5 rounded"
                  >
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-500 flex-shrink-0" />
                      <span className="truncate text-gray-700">{order.clientName}</span>
                    </div>
                    <Badge
                      className={cn(
                        'mt-0.5',
                        getOrderStatusColor(order.status)
                      )}
                    >
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </div>
                ))}
                {dateOrders.length > 2 && (
                  <p className="text-xs text-gray-500 px-1">
                    +{dateOrders.length - 2} 个订单
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
