import { Component, For } from 'solid-js';
import { formatDateShort, startOfDay, addDays, isSameDay } from '~/lib/utils';
import type { TimeEntry, Project } from '~/types';

interface CalendarHeatmapProps {
  entries: (TimeEntry & { project?: Project })[];
  weeks?: number;
}

export const CalendarHeatmap: Component<CalendarHeatmapProps> = (props) => {
  const weeks = props.weeks || 4;
  
  const getDateMap = () => {
    const map: Record<string, number> = {};
    for (const entry of props.entries) {
      const date = startOfDay(new Date(entry.startTime)).toISOString().split('T')[0];
      map[date] = (map[date] || 0) + (entry.duration || 0);
    }
    return map;
  };

  const getWeeksData = () => {
    const dateMap = getDateMap();
    const today = startOfDay(new Date());
    const weeksData: { date: Date; minutes: number }[][] = [];
    
    let currentDate = new Date(today);
    const dayOfWeek = currentDate.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    currentDate.setDate(currentDate.getDate() - daysToMonday - ((weeks - 1) * 7));
    
    for (let w = 0; w < weeks; w++) {
      const week: { date: Date; minutes: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = currentDate.toISOString().split('T')[0];
        week.push({
          date: new Date(currentDate),
          minutes: dateMap[dateStr] || 0,
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }
      weeksData.push(week);
    }
    
    return weeksData;
  };

  const getColor = (minutes: number) => {
    if (minutes === 0) return 'bg-gray-100';
    if (minutes < 60) return 'bg-green-100';
    if (minutes < 180) return 'bg-green-200';
    if (minutes < 300) return 'bg-green-300';
    if (minutes < 420) return 'bg-green-400';
    return 'bg-green-500';
  };

  const dayLabels = ['一', '二', '三', '四', '五', '六', '日'];
  const weeksData = getWeeksData();

  return (
    <div class="card">
      <div class="card-header">工时热力图</div>
      <div class="card-body">
        <div class="flex gap-2">
          <div class="flex flex-col gap-1 pt-6">
            <For each={dayLabels}>
              {(label, idx) => (
                <div 
                  class="h-8 w-8 flex items-center justify-center text-xs text-gray-500"
                  style={{ display: idx() % 2 === 0 ? 'flex' : 'none' }}
                >
                  {label}
                </div>
              )}
            </For>
          </div>
          <div class="flex gap-1 overflow-x-auto pb-2">
            <For each={weeksData}>
              {(week, weekIdx) => (
                <div class="flex flex-col gap-1">
                  <For each={week}>
                    {(day, dayIdx) => (
                      <div
                        class={`w-8 h-8 rounded ${getColor(day.minutes)} cursor-pointer hover:ring-2 hover:ring-blue-300 transition-all relative group`}
                        title={`${formatDateShort(day.date)}: ${day.minutes > 0 ? `${Math.floor(day.minutes / 60)}小时${day.minutes % 60}分钟` : '无工时'}`}
                      >
                        {isSameDay(day.date, new Date()) && (
                          <div class="absolute inset-0 ring-2 ring-blue-500 rounded"></div>
                        )}
                      </div>
                    )}
                  </For>
                </div>
              )}
            </For>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 mt-4">
          <span class="text-xs text-gray-500">少</span>
          <div class="flex gap-1">
            <div class="w-4 h-4 rounded bg-gray-100"></div>
            <div class="w-4 h-4 rounded bg-green-100"></div>
            <div class="w-4 h-4 rounded bg-green-200"></div>
            <div class="w-4 h-4 rounded bg-green-300"></div>
            <div class="w-4 h-4 rounded bg-green-400"></div>
            <div class="w-4 h-4 rounded bg-green-500"></div>
          </div>
          <span class="text-xs text-gray-500">多</span>
        </div>
      </div>
    </div>
  );
};
