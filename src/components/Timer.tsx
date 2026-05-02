import { Component, createSignal, onCleanup, onMount, createEffect } from 'solid-js';
import { formatDurationHM } from '~/lib/utils';
import type { Project } from '~/types';

interface TimerProps {
  projects: Project[];
  onStart: (projectId: string) => void;
  onStop: () => void;
  isRunning: boolean;
  selectedProjectId: string;
  elapsedSeconds: number;
  onProjectChange: (projectId: string) => void;
}

export const Timer: Component<TimerProps> = (props) => {
  const [displaySeconds, setDisplaySeconds] = createSignal(0);
  let intervalId: number | null = null;

  createEffect(() => {
    setDisplaySeconds(props.elapsedSeconds);
  });

  onMount(() => {
    if (props.isRunning) {
      intervalId = window.setInterval(() => {
        setDisplaySeconds(prev => prev + 1);
      }, 1000);
    }
  });

  onCleanup(() => {
    if (intervalId) {
      clearInterval(intervalId);
    }
  });

  createEffect(() => {
    if (props.isRunning) {
      if (intervalId) clearInterval(intervalId);
      intervalId = window.setInterval(() => {
        setDisplaySeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }
  });

  const selectedProject = () => 
    props.projects.find(p => p.id === props.selectedProjectId);

  return (
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <span>计时工作台</span>
          {props.isRunning && (
            <span class="badge badge-success flex items-center gap-1">
              <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              正在计时
            </span>
          )}
        </div>
      </div>
      <div class="card-body">
        <div class="flex flex-col items-center gap-6">
          <div 
            class="text-6xl font-mono font-bold tracking-wider"
            style={{ color: props.isRunning ? '#10B981' : '#374151' }}
          >
            {formatDurationHM(displaySeconds())}
          </div>

          <div class="w-full max-w-md">
            <label class="form-label">选择项目</label>
            <select 
              class="form-select"
              value={props.selectedProjectId}
              onChange={(e) => props.onProjectChange(e.target.value)}
              disabled={props.isRunning}
            >
              <option value="">-- 请选择项目 --</option>
              {props.projects.map(project => (
                <option value={project.id}>{project.name}</option>
              ))}
            </select>
            {selectedProject() && (
              <div class="flex items-center gap-2 mt-2">
                <span 
                  class="w-3 h-3 rounded-full"
                  style={{ backgroundColor: selectedProject()!.color }}
                ></span>
                <span class="text-sm text-gray-600">
                  {selectedProject()!.name} - {formatCurrency(selectedProject()!.hourlyRate)}/小时
                </span>
              </div>
            )}
          </div>

          <div class="flex gap-4">
            {!props.isRunning ? (
              <button
                class="btn btn-success btn-lg"
                onClick={() => props.onStart(props.selectedProjectId)}
                disabled={!props.selectedProjectId}
              >
                <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                </svg>
                开始计时
              </button>
            ) : (
              <button
                class="btn btn-danger btn-lg"
                onClick={props.onStop}
              >
                <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clip-rule="evenodd" />
                </svg>
                停止计时
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(amount);
}
