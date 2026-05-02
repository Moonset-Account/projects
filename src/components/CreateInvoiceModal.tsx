import { Component, createEffect, createSignal } from 'solid-js';
import type { Client, Project } from '~/types';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  projects: Project[];
  onSubmit: (data: {
    clientId: string;
    projectId?: string;
    issueDate: string;
    dueDate: string;
    amount: number;
    notes?: string;
  }) => void;
}

export const CreateInvoiceModal: Component<CreateInvoiceModalProps> = (props) => {
  const [selectedClient, setSelectedClient] = createSignal('');
  const [selectedProject, setSelectedProject] = createSignal('');
  const [issueDate, setIssueDate] = createSignal(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = createSignal('');
  const [amount, setAmount] = createSignal('');
  const [notes, setNotes] = createSignal('');
  const [error, setError] = createSignal('');

  createEffect(() => {
    const client = props.clients.find(c => c.id === selectedClient());
    if (client && issueDate()) {
      const due = new Date(issueDate());
      due.setDate(due.getDate() + client.paymentTerms);
      setDueDate(due.toISOString().split('T')[0]);
    }
  });

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    setError('');

    if (!selectedClient()) {
      setError('请选择客户');
      return;
    }

    if (!issueDate() || !dueDate()) {
      setError('请填写开票日期和到期日期');
      return;
    }

    if (!amount() || parseFloat(amount()) <= 0) {
      setError('请输入有效的金额');
      return;
    }

    props.onSubmit({
      clientId: selectedClient(),
      projectId: selectedProject() || undefined,
      issueDate: issueDate(),
      dueDate: dueDate(),
      amount: parseFloat(amount()),
      notes: notes() || undefined,
    });

    setSelectedClient('');
    setSelectedProject('');
    setIssueDate(new Date().toISOString().split('T')[0]);
    setDueDate('');
    setAmount('');
    setNotes('');
    props.onClose();
  };

  if (!props.isOpen) return null;

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white">
          <h3 class="text-lg font-semibold text-gray-800">新建发票</h3>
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
              <label class="form-label">客户 *</label>
              <select
                class="form-select"
                value={selectedClient()}
                onChange={(e) => setSelectedClient(e.target.value)}
              >
                <option value="">-- 请选择客户 --</option>
                {props.clients.map(client => (
                  <option value={client.id}>{client.name}</option>
                ))}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">关联项目（可选）</label>
              <select
                class="form-select"
                value={selectedProject()}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                <option value="">-- 不关联项目 --</option>
                {props.projects.map(project => (
                  <option value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-group">
                <label class="form-label">开票日期 *</label>
                <input
                  type="date"
                  class="form-input"
                  value={issueDate()}
                  onChange={(e) => setIssueDate(e.target.value)}
                />
              </div>
              <div class="form-group">
                <label class="form-label">到期日期 *</label>
                <input
                  type="date"
                  class="form-input"
                  value={dueDate()}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">金额 *</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">¥</span>
                <input
                  type="number"
                  class="form-input pl-8"
                  value={amount()}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">备注（可选）</label>
              <textarea
                class="form-textarea"
                value={notes()}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="填写发票备注信息..."
              ></textarea>
            </div>
          </div>
          <div class="flex justify-end gap-3 p-4 border-t border-gray-200 sticky bottom-0 bg-white">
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
              创建发票
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
