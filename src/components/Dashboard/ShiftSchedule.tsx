import React from 'react';
import type { Shift } from '../../lib/types';
import { Loading, Empty, Error } from '../Status';

interface ShiftScheduleProps {
  shifts: Shift[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const ShiftSchedule: React.FC<ShiftScheduleProps> = ({ shifts, loading, error, onRetry }) => {
  // 格式化日期
  const formatDate = (dateStr: string): { date: string; weekday: string } => {
    const date = new Date(dateStr);
    return {
      date: date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
      weekday: date.toLocaleDateString('zh-CN', { weekday: 'short' })
    };
  };

  // 获取日期分组
  const groupShiftsByDate = (): Record<string, Shift[]> => {
    const grouped: Record<string, Shift[]> = {};
    shifts.forEach(shift => {
      if (!grouped[shift.shift_date]) {
        grouped[shift.shift_date] = [];
      }
      grouped[shift.shift_date].push(shift);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">志愿者值班表</h3>
        <Loading message="加载值班表..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">志愿者值班表</h3>
        <Error title="加载失败" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (shifts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">志愿者值班表</h3>
        <Empty title="暂无安排" description="近期没有安排志愿者值班" />
      </div>
    );
  }

  const groupedShifts = groupShiftsByDate();
  const sortedDates = Object.keys(groupedShifts).sort();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <span className="mr-2">📅</span>
          志愿者值班表
        </h3>
        <p className="text-sm text-gray-500 mt-1">未来两周值班安排</p>
      </div>
      
      <div className="divide-y divide-gray-100">
        {sortedDates.map((date) => {
          const { date: formattedDate, weekday } = formatDate(date);
          const dayShifts = groupedShifts[date];
          
          return (
            <div key={date} className="p-4">
              {/* 日期头 */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-blue-600">{formattedDate}</span>
                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    {weekday}
                  </span>
                </div>
              </div>
              
              {/* 值班人员卡片 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dayShifts.map((shift) => (
                  <div 
                    key={shift.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {/* 头像 */}
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-medium">
                        {shift.volunteer?.name?.charAt(0) || '?'}
                      </span>
                    </div>
                    
                    {/* 信息 */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {shift.volunteer?.name || '未知志愿者'}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {shift.shift_time}
                        </span>
                        {shift.volunteer?.phone && (
                          <span className="inline-flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            {shift.volunteer.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ShiftSchedule;
