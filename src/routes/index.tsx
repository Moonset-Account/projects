import { Component, createEffect, createResource, createSignal, Show } from 'solid-js';
import { Timer } from '~/components/Timer';
import { TimeEntryList } from '~/components/TimeEntryList';
import { CalendarHeatmap } from '~/components/CalendarHeatmap';
import { WeeklySummary } from '~/components/WeeklySummary';
import { ManualEntryModal } from '~/components/ManualEntryModal';
import { EmptyState } from '~/components/EmptyState';
import { LoadingState } from '~/components/LoadingState';
import { ErrorState } from '~/components/ErrorState';
import type { Project, TimeEntry } from '~/types';

const TimeTracking: Component = () => {
  const [isTimerRunning, setIsTimerRunning] = createSignal(false);
  const [selectedProjectId, setSelectedProjectId] = createSignal('');
  const [elapsedSeconds, setElapsedSeconds] = createSignal(0);
  const [timerStartTime, setTimerStartTime] = createSignal<Date | null>(null);
  const [showManualModal, setShowManualModal] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const [projects] = createResource<Project[]>(async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || '获取项目列表失败');
      }
      return data.data;
    } catch (e) {
      setError(String(e));
      throw e;
    }
  });

  const [timeEntries, { refetch: refetchEntries }] = createResource<(TimeEntry & { project?: Project })[]>(async () => {
    try {
      const response = await fetch('/api/time-entries');
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || '获取工时记录失败');
      }
      return data.data;
    } catch (e) {
      setError(String(e));
      throw e;
    }
  });

  createEffect(() => {
    const proj = projects();
    if (proj && proj.length > 0 && !selectedProjectId()) {
      setSelectedProjectId(proj[0].id);
    }
  });

  const handleStartTimer = async (projectId: string) => {
    if (!projectId) return;
    
    const now = new Date();
    setIsTimerRunning(true);
    setTimerStartTime(now);
    setElapsedSeconds(0);

    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);

    (window as any).timerInterval = interval;
  };

  const handleStopTimer = async () => {
    if ((window as any).timerInterval) {
      clearInterval((window as any).timerInterval);
    }

    if (timerStartTime() && selectedProjectId()) {
      const endTime = new Date();
      const seconds = elapsedSeconds();
      const duration = Math.ceil(seconds / 60);

      try {
        const response = await fetch('/api/time-entries', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            projectId: selectedProjectId(),
            startTime: timerStartTime()!.toISOString(),
            endTime: endTime.toISOString(),
            duration,
          }),
        });

        const data = await response.json();
        if (data.success) {
          refetchEntries();
        }
      } catch (e) {
        console.error('保存工时记录失败:', e);
      }
    }

    setIsTimerRunning(false);
    setTimerStartTime(null);
    setElapsedSeconds(0);
  };

  const handleManualEntry = async (data: {
    projectId: string;
    startTime: Date;
    endTime: Date;
    notes?: string;
  }) => {
    const duration = Math.ceil((data.endTime.getTime() - data.startTime.getTime()) / 60000);

    try {
      const response = await fetch('/api/time-entries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: data.projectId,
          startTime: data.startTime.toISOString(),
          endTime: data.endTime.toISOString(),
          duration,
          notes: data.notes,
        }),
      });

      const result = await response.json();
      if (result.success) {
        refetchEntries();
      } else {
        setError(result.message || '保存失败');
      }
    } catch (e) {
      setError(String(e));
    }
  };

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-800">工时记录</h2>
        <button
          class="btn btn-primary"
          onClick={() => setShowManualModal(true)}
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          手动补录
        </button>
      </div>

      <Show when={error()}>
        <ErrorState message={error()!} onRetry={() => setError(null)} />
      </Show>

      <Show when={projects.loading || timeEntries.loading}>
        <LoadingState />
      </Show>

      <Show when={!projects.loading && !timeEntries.loading && !error()}>
        <Show when={projects() && projects()!.length > 0}>
          <div class="grid lg:grid-cols-3 gap-6">
            <div class="lg:col-span-1">
              <Timer
                projects={projects() || []}
                onStart={handleStartTimer}
                onStop={handleStopTimer}
                isRunning={isTimerRunning()}
                selectedProjectId={selectedProjectId()}
                elapsedSeconds={elapsedSeconds()}
                onProjectChange={setSelectedProjectId}
              />
            </div>
            <div class="lg:col-span-2">
              <Show when={timeEntries() && timeEntries()!.length > 0}>
                <CalendarHeatmap entries={timeEntries() || []} weeks={4} />
              </Show>
            </div>
          </div>

          <div class="grid lg:grid-cols-3 gap-6">
            <div class="lg:col-span-1">
              <Show when={timeEntries() && timeEntries()!.length > 0}>
                <WeeklySummary entries={timeEntries() || []} projects={projects() || []} />
              </Show>
            </div>
            <div class="lg:col-span-2">
              <div class="card">
                <div class="card-header">最近工时记录</div>
                <div class="card-body">
                  <Show 
                    when={timeEntries() && timeEntries()!.length > 0}
                    fallback={
                      <EmptyState
                        title="还没有工时记录"
                        description="开始计时或手动补录来记录你的工作时间"
                      />
                    }
                  >
                    <TimeEntryList entries={timeEntries()!.slice(0, 10)} />
                  </Show>
                </div>
              </div>
            </div>
          </div>
        </Show>

        <Show when={projects() && projects()!.length === 0}>
          <div class="card">
            <div class="card-body">
              <EmptyState
                title="还没有项目"
                description="创建一个项目来开始记录工时"
              />
            </div>
          </div>
        </Show>
      </Show>

      <ManualEntryModal
        isOpen={showManualModal()}
        onClose={() => setShowManualModal(false)}
        projects={projects() || []}
        onSubmit={handleManualEntry}
      />
    </div>
  );
};

export default TimeTracking;
