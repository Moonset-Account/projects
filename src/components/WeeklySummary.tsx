import { Component, For } from 'solid-js';
import { formatDuration, formatCurrency, startOfWeek, endOfWeek, isSameDay } from '~/lib/utils';
import type { TimeEntry, Project } from '~/types';

interface WeeklySummaryProps {
  entries: (TimeEntry & { project?: Project })[];
  projects: Project[];
}

export const WeeklySummary: Component<WeeklySummaryProps> = (props) => {
  const getThisWeek = () => {
    const now = new Date();
    const start = startOfWeek(now);
    const end = endOfWeek(now);
    
    const weekEntries = props.entries.filter(entry => {
      const entryDate = new Date(entry.startTime);
      return entryDate >= start && entryDate <= end;
    });

    const totalMinutes = weekEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
    const totalEarnings = weekEntries.reduce((sum, entry) => {
      const hourlyRate = entry.project?.hourlyRate || 0;
      const hours = (entry.duration || 0) / 60;
      return sum + (hours * hourlyRate);
    }, 0);

    const byProject: Record<string, { minutes: number; earnings: number; name: string; color: string } = {};
    
    for (const entry of weekEntries) {
      const projectId = entry.projectId;
      if (!byProject[projectId]) {
        byProject[projectId] = {
          minutes: 0,
          earnings: 0,
          name: entry.project?.name || '未知项目',
          color: entry.project?.color || '#9CA3AF',
        };
      }
      byProject[projectId].minutes += entry.duration || 0;
      const hours = (entry.duration || 0) / 60;
      byProject[projectId].earnings += hours * (entry.project?.hourlyRate || 0);
    }

    const byDay: Record<number, { minutes: number; earnings: number }> = {};
    for (let i = 1; i <= 7; i++) {
      byDay[i] = { minutes: 0, earnings: 0 };
    }
    
    for (const entry of weekEntries) {
      const entryDate = new Date(entry.startTime);
      let dayOfWeek = entryDate.getDay();
      dayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
      byDay[dayOfWeek].minutes += entry.duration || 0;
      const hours = (entry.duration || 0) / 60;
      byDay[dayOfWeek].earnings += hours * (entry.project?.hourlyRate || 0);
    }

    return {
      totalMinutes,
      totalEarnings,
      byProject: Object.values(byProject),
      byDay,
      startDate: start,
      endDate: end,
    };
  };

  const weekData = getThisWeek();
  const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const maxMinutes = Math.max(...Object.values(weekData.byDay).map(d => d.minutes), 1);

  return (
    <div class="card">
      <div class="card-header flex items-center justify-between">
        <span>本周汇总</span>
        <span class="text-sm text-gray-500 font-normal">
          {weekData.startDate.toLocaleDateString('zh-CN')} - {weekData.endDate.toLocaleDateString('zh-CN')}
        </span>
      </div>
      <div class="card-body">
        <div class="grid md:grid-cols-3 gap-4 mb-6">
          <div class="text-center p-4 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-600">
              {formatDuration(weekData.totalMinutes)}
            </div>
            <div class="text-sm text-gray-500 mt-1">总工时</div>
          </div>
          <div class="text-center p-4 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-600">
              {formatCurrency(weekData.totalEarnings)}
            </div>
            <div class="text-sm text-gray-500 mt-1">预估收入</div>
          </div>
          <div class="text-center p-4 bg-amber-50 rounded-lg">
            <div class="text-2xl font-bold text-amber-600">
              {weekData.byProject.length}
            </div>
            <div class="text-sm text-gray-500 mt-1">活跃项目</div>
          </div>
        </div>

        <div class="mb-6">
          <h4 class="font-medium text-gray-700 mb-3">每日工时分布</h4>
          <div class="flex items-end gap-2 h-32">
            <For each={Object.entries(weekData.byDay)}>
              {([day, data], idx) => (
                <div class="flex-1 flex flex-col items-center gap-1">
                  <div class="w-full bg-gray-100 rounded-t relative" style="height: 80px;">
                    <div
                      class="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-t transition-all"
                      style={{
                        height: `${(data.minutes / maxMinutes) * 100}%`,
                        minHeight: data.minutes > 0 ? '4px' : '0',
                      }}
                    ></div>
                    {data.minutes > 0 && (
                      <div class="absolute -top-5 left-0 right-0 text-center text-xs text-gray-600">
                        {formatDuration(data.minutes)}
                      </div>
                    )}
                  </div>
                  <span class="text-xs text-gray-500">{dayNames[Number(day) - 1]}</span>
                </div>
              )}
            </For>
          </div>
        </div>

        {weekData.byProject.length > 0 && (
          <div>
            <h4 class="font-medium text-gray-700 mb-3">按项目统计</h4>
            <div class="space-y-3">
              <For each={weekData.byProject}>
                {(project) => (
                  <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex items-center gap-3">
                      <div
                        class="w-3 h-3 rounded-full"
                        style={{ backgroundColor: project.color }}
                      ></div>
                      <span class="font-medium">{project.name}</span>
                    </div>
                    <div class="text-right">
                      <div class="font-medium">{formatDuration(project.minutes)}</div>
                      <div class="text-sm text-gray-500">{formatCurrency(project.earnings)}</div>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
