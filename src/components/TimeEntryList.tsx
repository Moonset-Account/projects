import { Component, For } from 'solid-js';
import { formatDuration, formatDate, isSameDay } from '~/lib/utils';
import type { TimeEntry, Project } from '~/types';

interface TimeEntryListProps {
  entries: (TimeEntry & { project?: Project })[];
}

export const TimeEntryList: Component<TimeEntryListProps> = (props) => {
  const groupByDate = () => {
    const groups: Record<string, (TimeEntry & { project?: Project })[]> = {};
    
    for (const entry of props.entries) {
      const dateKey = new Date(entry.startTime).toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(entry);
    }
    
    return groups;
  };

  const getTotalMinutes = (entries: (TimeEntry & { project?: Project })[]) => {
    return entries.reduce((total, entry) => total + (entry.duration || 0), 0);
  };

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isSameDay(date, today)) {
      return '今天';
    } else if (isSameDay(date, yesterday)) {
      return '昨天';
    } else {
      return formatDate(date);
    }
  };

  const groups = groupByDate();

  return (
    <div class="space-y-6">
      <For each={Object.entries(groups)}>
        {([dateKey, entries]) => (
          <div>
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-semibold text-gray-700">{getDateLabel(dateKey)}</h3>
              <span class="text-sm text-gray-500">
                总计 {formatDuration(getTotalMinutes(entries))}
              </span>
            </div>
            <div class="space-y-2">
              <For each={entries}>
                {(entry) => (
                  <div class="card">
                    <div class="card-body">
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-3">
                          <div 
                            class="w-3 h-3 rounded-full"
                            style={{ backgroundColor: entry.project?.color || '#9CA3AF' }}
                          ></div>
                          <div>
                            <div class="font-medium text-gray-800">
                              {entry.project?.name || '未知项目'}
                            </div>
                            <div class="text-sm text-gray-500">
                              {new Date(entry.startTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                              {entry.endTime && (
                                <>
                                  {' - '}
                                  {new Date(entry.endTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div class="text-right">
                          <div class="font-semibold text-gray-800">
                            {entry.duration ? formatDuration(entry.duration) : '进行中'}
                          </div>
                          {entry.notes && (
                            <div class="text-sm text-gray-500 truncate max-w-xs">
                              {entry.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        )}
      </For>
    </div>
  );
};
