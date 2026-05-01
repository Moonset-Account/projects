'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn, getTimeSlotOptions, formatDate } from '@/lib/utils';
import type { Section } from '@/types';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Filter, Calendar, Clock, MapPin, X, RefreshCw } from 'lucide-react';

interface BookingFiltersProps {
  sections: Section[];
  className?: string;
}

export function BookingFilters({ sections, className }: BookingFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedSection, setSelectedSection] = useState<string | null>(
    searchParams.get('section') || null
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    searchParams.get('date') || formatDate(new Date())
  );
  const [startTime, setStartTime] = useState<number>(
    Number(searchParams.get('startTime')) || 9
  );
  const [duration, setDuration] = useState<number>(
    Number(searchParams.get('duration')) || 3
  );

  const timeSlotOptions = getTimeSlotOptions();
  const durationOptions = [
    { label: '1 小时', value: 1 },
    { label: '2 小时', value: 2 },
    { label: '3 小时', value: 3 },
    { label: '4 小时', value: 4 },
    { label: '半天 (4.5 小时)', value: 4.5 },
    { label: '全天 (8 小时)', value: 8 },
  ];

  useEffect(() => {
    const params = new URLSearchParams();
    
    if (selectedSection) params.set('section', selectedSection);
    if (selectedDate) params.set('date', selectedDate);
    params.set('startTime', startTime.toString());
    params.set('duration', duration.toString());

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    router.push(newUrl, { scroll: false });
  }, [selectedSection, selectedDate, startTime, duration, router]);

  const clearFilters = () => {
    setSelectedSection(null);
    setSelectedDate(formatDate(new Date()));
    setStartTime(9);
    setDuration(3);
  };

  const hasActiveFilters = selectedSection || startTime !== 9 || duration !== 3;

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">筛选条件</span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="ml-auto">
              <X className="w-3 h-3 mr-1" />
              清除
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              区域
            </label>
            <select
              value={selectedSection || ''}
              onChange={(e) => setSelectedSection(e.target.value || null)}
              className="select-base"
            >
              <option value="">全部区域</option>
              {sections.map(section => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              日期
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input-base"
              min={formatDate(new Date())}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              开始时间
            </label>
            <select
              value={startTime}
              onChange={(e) => setStartTime(Number(e.target.value))}
              className="select-base"
            >
              {timeSlotOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              时长
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="select-base"
            >
              {durationOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
            <span className="text-xs text-gray-500">当前选择:</span>
            {selectedSection && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-600 text-xs rounded-full">
                {sections.find(s => s.id === selectedSection)?.name}
                <button onClick={() => setSelectedSection(null)} className="hover:text-primary-800">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {startTime !== 9 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-600 text-xs rounded-full">
                {timeSlotOptions.find(t => t.value === startTime)?.label} 开始
                <button onClick={() => setStartTime(9)} className="hover:text-primary-800">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {duration !== 3 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-600 text-xs rounded-full">
                {durationOptions.find(d => d.value === duration)?.label}
                <button onClick={() => setDuration(3)} className="hover:text-primary-800">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
