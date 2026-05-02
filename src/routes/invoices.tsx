import { Component, createResource, createSignal, Show } from 'solid-js';
import { InvoiceList } from '~/components/InvoiceList';
import { RevenueChart } from '~/components/RevenueChart';
import { ClientCard } from '~/components/ClientCard';
import { CreateInvoiceModal } from '~/components/CreateInvoiceModal';
import { EmptyState } from '~/components/EmptyState';
import { LoadingState } from '~/components/LoadingState';
import { ErrorState } from '~/components/ErrorState';
import { formatCurrency } from '~/lib/utils';
import type { Invoice, Client, Project } from '~/types';

const InvoiceManagement: Component = () => {
  const [showCreateModal, setShowCreateModal] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [activeFilter, setActiveFilter] = createSignal<string>('all');

  const [clients] = createResource<Client[]>(async () => {
    try {
      const response = await fetch('/api/clients');
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || '获取客户列表失败');
      }
      return data.data;
    } catch (e) {
      setError(String(e));
      throw e;
    }
  });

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

  const [invoices, { refetch: refetchInvoices }] = createResource<(Invoice & { client?: Client; project?: Project })[]>(async () => {
    try {
      const response = await fetch('/api/invoices');
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || '获取发票列表失败');
      }
      return data.data;
    } catch (e) {
      setError(String(e));
      throw e;
    }
  });

  const getStats = () => {
    const invs = invoices() || [];
    const total = invs.reduce((sum, inv) => sum + inv.amount, 0);
    const paid = invs
      .filter(inv => inv.status === 'PAID')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const pending = invs
      .filter(inv => inv.status === 'SENT' || inv.status === 'DRAFT')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const overdue = invs
      .filter(inv => inv.status === 'OVERDUE')
      .reduce((sum, inv) => sum + inv.amount, 0);

    return { total, paid, pending, overdue };
  };

  const filteredInvoices = () => {
    const invs = invoices() || [];
    if (activeFilter() === 'all') return invs;
    return invs.filter(inv => inv.status === activeFilter().toUpperCase());
  };

  const handleCreateInvoice = async (data: {
    clientId: string;
    projectId?: string;
    issueDate: string;
    dueDate: string;
    amount: number;
    notes?: string;
  }) => {
    try {
      const response = await fetch('/api/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          status: 'DRAFT',
        }),
      });

      const result = await response.json();
      if (result.success) {
        refetchInvoices();
      } else {
        setError(result.message || '创建发票失败');
      }
    } catch (e) {
      setError(String(e));
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const response = await fetch('/api/invoices', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          status,
          paymentDate: status === 'PAID' ? new Date().toISOString() : undefined,
        }),
      });

      const result = await response.json();
      if (result.success) {
        refetchInvoices();
      } else {
        setError(result.message || '更新发票状态失败');
      }
    } catch (e) {
      setError(String(e));
    }
  };

  const stats = getStats();
  const filterOptions = [
    { value: 'all', label: '全部' },
    { value: 'draft', label: '草稿' },
    { value: 'sent', label: '已发送' },
    { value: 'paid', label: '已付款' },
    { value: 'overdue', label: '已逾期' },
  ];

  return (
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-800">发票管理</h2>
        <button
          class="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          新建发票
        </button>
      </div>

      <Show when={error()}>
        <ErrorState message={error()!} onRetry={() => setError(null)} />
      </Show>

      <Show when={clients.loading || projects.loading || invoices.loading}>
        <LoadingState />
      </Show>

      <Show when={!clients.loading && !projects.loading && !invoices.loading && !error()}>
        <div class="grid md:grid-cols-4 gap-4">
          <div class="card">
            <div class="card-body">
              <div class="text-sm text-gray-500 mb-1">总金额</div>
              <div class="text-2xl font-bold text-gray-800">{formatCurrency(stats.total)}</div>
              <div class="text-xs text-gray-400 mt-1">{(invoices() || []).length} 张发票</div>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <div class="text-sm text-gray-500 mb-1">已收款</div>
              <div class="text-2xl font-bold text-green-600">{formatCurrency(stats.paid)}</div>
              <div class="text-xs text-green-400 mt-1">
                {stats.total > 0 ? `${Math.round((stats.paid / stats.total) * 100)}%` : '0%'}
              </div>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <div class="text-sm text-gray-500 mb-1">待收款</div>
              <div class="text-2xl font-bold text-blue-600">{formatCurrency(stats.pending)}</div>
              <div class="text-xs text-blue-400 mt-1">
                {stats.total > 0 ? `${Math.round((stats.pending / stats.total) * 100)}%` : '0%'}
              </div>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <div class="text-sm text-gray-500 mb-1">已逾期</div>
              <div class={`text-2xl font-bold ${stats.overdue > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                {formatCurrency(stats.overdue)}
              </div>
              <div class={`text-xs mt-1 ${stats.overdue > 0 ? 'text-red-400' : 'text-gray-400'}`}>
                {stats.overdue > 0 ? '需要关注' : '无逾期'}
              </div>
            </div>
          </div>
        </div>

        <div class="grid lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2">
            <RevenueChart invoices={invoices() || []} months={6} />
          </div>
          <div>
            <div class="card">
              <div class="card-header">客户开票信息</div>
              <div class="card-body">
                <Show 
                  when={clients() && clients()!.length > 0}
                  fallback={
                    <EmptyState
                      title="还没有客户"
                      description="添加客户信息来管理发票"
                    />
                  }
                >
                  <ClientCard clients={clients() || []} invoices={invoices() || []} />
                </Show>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header flex items-center justify-between">
            <span>发票记录</span>
            <div class="flex gap-2">
              {filterOptions.map(option => (
                <button
                  class={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    activeFilter() === option.value
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                  onClick={() => setActiveFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div class="card-body">
            <Show 
              when={filteredInvoices() && filteredInvoices().length > 0}
              fallback={
                <EmptyState
                  title="还没有发票记录"
                  description="点击上方按钮创建第一张发票"
                />
              }
            >
              <InvoiceList 
                invoices={filteredInvoices()} 
                onStatusChange={handleStatusChange}
              />
            </Show>
          </div>
        </div>
      </Show>

      <CreateInvoiceModal
        isOpen={showCreateModal()}
        onClose={() => setShowCreateModal(false)}
        clients={clients() || []}
        projects={projects() || []}
        onSubmit={handleCreateInvoice}
      />
    </div>
  );
};

export default InvoiceManagement;
