import { Component, createSignal } from 'solid-js';
import type { Project } from '~/types';

interface ManualEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onSubmit: (data: {
    projectId: string;
    startTime: Date;
    endTime: Date;
    notes?: string;
  }) => void;
}

export const ManualEntryModal: Component<ManualEntryModalProps> = (props) => {
  const [selectedProject, setSelectedProject] = createSignal('');
  const [date, setDate] = createSignal(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = createSignal('09:00');
  const [endTime, setEndTime] = createSignal('12:00');
  const [notes, setNotes] = createSignal('');
  const [error, setError] = createSignal('');

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    setError('');

    if (!selectedProject()) {
      setError('请选择项目');
      return;
    }

    if (!date() || !startTime() || !endTime()) {
      setError('请填写完整的时间信息');
      return;
    }

    const start = new Date(`${date()}T${startTime()}`);
    const end = new Date(`${date()}T${endTime()}`);

    if (end <= start) {
      setError('结束时间必须晚于开始时间');
      return;
    }

    props.onSubmit({
      projectId: selectedProject(),
      startTime: start,
      endTime: end,
      notes: notes() || undefined,
    });

    setSelectedProject('');
    setDate(new Date().toISOString().split('T')[0]);
    setStartTime('09:00');
    setEndTime('12:00');
    setNotes('');
    props.onClose();
  };

  if (!props.isOpen) return null;

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
        <div class="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-800">手动补录工时</h3>
          <button
            class="text-gray-400 hover:text-gray-600"
            onClick={props.onClose}
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div class="p-4 space-y-4">
            {error() && (
              <div class="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {error()}
              </div>
            )}

            <div class="form-group">
              <label class="form-label">选择项目</label>
              <select
                class="form-select"
                value={selectedProject()}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                <option value="">-- 请选择项目 --</option>
                {props.projects.map(project => (
                  <option value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">日期</label>
              <input
                type="date"
                class="form-input"
                value={date()}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">开始时间</label>
                <input
                  type="time"
                  class="form-input"
                  value={startTime()}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
              <div class="form-group">
                <label class="form-label">结束时间</label>
                <input
                  type="time"
                  class="form-input"
                  value={endTime()}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">备注（可选）</label>
              <textarea
                class="form-textarea"
                value={notes()}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="记录这次工作的内容..."
              ></textarea>
            </div>
          </div>
          <div class="flex justify-end gap-3 p-4 border-t border-gray-200">
            <button
              type="button"
              class="btn btn-secondary"
              onClick={props.onClose}
            >
              取消
            </button>
            <button
              type="submit"
              class="btn btn-primary"
            >
              确认添加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
