'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addMonths, subMonths, addDays, isSameMonth, isSameDay, isBefore, isToday } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { TimeSlot } from '@/lib/types';

interface DatePickerProps {
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  timeSlots: TimeSlot[];
  selectedTimeSlot: string | null;
  onTimeSlotSelect: (slot: string) => void;
}

export function DatePicker({
  selectedDate,
  onDateSelect,
  timeSlots,
  selectedTimeSlot,
  onTimeSlotSelect,
}: DatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { locale: zhCN });
    const endDate = endOfWeek(monthEnd, { locale: zhCN });

    const rows: Date[] = [];
    let day = startDate;
    while (day <= endDate) {
      rows.push(day);
      day = addDays(day, 1);
    }
    return rows;
  }, [currentMonth]);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const isDateDisabled = (date: Date) => {
    return isBefore(date, new Date(today.setHours(0, 0, 0, 0)));
  };

  return (
    <div className="memorial-card p-6">
      <h3 className="text-lg font-semibold text-memorial-900 mb-4 flex items-center gap-2">
        <CalendarIcon className="w-5 h-5 text-memorial-500" />
        选择日期
      </h3>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 hover:bg-memorial-100 rounded-lg transition-colors"
            disabled={isBefore(subMonths(currentMonth, 1), new Date(today.setMonth(today.getMonth() - 1)))}
          >
            <ChevronLeft className="w-5 h-5 text-memorial-600" />
          </button>
          <span className="text-lg font-medium text-memorial-800">
            {format(currentMonth, 'yyyy年MM月', { locale: zhCN })}
          </span>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 hover:bg-memorial-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-memorial-600" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div key={day} className="text-center text-sm font-medium text-memorial-400 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, idx) => {
            const disabled = isDateDisabled(day);
            const notCurrentMonth = !isSameMonth(day, currentMonth);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);

            return (
              <button
                key={idx}
                onClick={() => !disabled && !notCurrentMonth && onDateSelect(day)}
                disabled={disabled || notCurrentMonth}
                className={`
                  relative p-2 text-center rounded-lg transition-all duration-200
                  ${notCurrentMonth ? 'text-memorial-200' : ''}
                  ${disabled && !notCurrentMonth ? 'text-memorial-300 cursor-not-allowed' : ''}
                  ${!disabled && !notCurrentMonth ? 'hover:bg-memorial-100 cursor-pointer' : ''}
                  ${isSelected ? 'bg-memorial-600 text-white hover:bg-memorial-700' : ''}
                  ${isTodayDate && !isSelected ? 'ring-2 ring-memorial-300' : ''}
                `}
              >
                <span className="text-sm">{format(day, 'd')}</span>
                {isTodayDate && !isSelected && (
                  <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-memorial-500 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div>
          <h4 className="text-sm font-medium text-memorial-700 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          选择时段 - {format(selectedDate, 'MM月dd日 EEEE', { locale: zhCN })}
        </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {timeSlots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => slot.available && onTimeSlotSelect(slot.value)}
                disabled={!slot.available}
                className={`
                  px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                  ${!slot.available
                    ? 'bg-memorial-100 text-memorial-400 cursor-not-allowed'
                    : selectedTimeSlot === slot.value
                    ? 'bg-memorial-600 text-white'
                    : 'bg-memorial-50 text-memorial-700 hover:bg-memorial-100'
                  }
                `}
              >
                <span>{slot.label}</span>
                {!slot.available && <span className="block text-xs mt-0.5">已满</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
