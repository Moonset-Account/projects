'use client';

import { useAppContext } from '@/context/AppContext';
import { TimeRange } from '@/types';
import { Calendar } from 'lucide-react';

const timeRangeOptions: { value: TimeRange; label: string }[] = [
  { value: '7d', label: '7天' },
  { value: '14d', label: '14天' },
  { value: '30d', label: '30天' },
  { value: '60d', label: '60天' },
  { value: '90d', label: '90天' },
];

export function TimeRangeFilter() {
  const { state, setTimeRange } = useAppContext();
  const { timeRange } = state.filters;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 text-gray-600">
        <Calendar className="w-4 h-4" />
        <span className="text-sm font-medium">时间范围:</span>
      </div>
      <div className="flex bg-gray-100 rounded-lg p-1">
        {timeRangeOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setTimeRange(option.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
              timeRange === option.value
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
