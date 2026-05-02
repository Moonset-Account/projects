import { Component, For } from 'solid-js';
import { formatCurrency } from '~/lib/utils';
import type { Invoice, Client, Project } from '~/types';

interface RevenueChartProps {
  invoices: (Invoice & { client?: Client; project?: Project })[];
  months?: number;
}

export const RevenueChart: Component<RevenueChartProps> = (props) => {
  const months = props.months || 6;
  
  const getMonthlyData = () => {
    const now = new Date();
    const data: { month: string; paid: number; pending: number; overdue: number }[] = [];
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('zh-CN', { month: 'short' });
      
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthInvoices = props.invoices.filter(inv => {
        const issueDate = new Date(inv.issueDate);
        return issueDate >= monthStart && issueDate <= monthEnd;
      });
      
      const paid = monthInvoices
        .filter(inv => inv.status === 'PAID')
        .reduce((sum, inv) => sum + inv.amount, 0);
      
      const pending = monthInvoices
        .filter(inv => inv.status === 'SENT' || inv.status === 'DRAFT')
        .reduce((sum, inv) => sum + inv.amount, 0);
      
      const overdue = monthInvoices
        .filter(inv => inv.status === 'OVERDUE')
        .reduce((sum, inv) => sum + inv.amount, 0);
      
      data.push({
        month: monthName,
        paid,
        pending,
        overdue,
      });
    }
    
    return data;
  };

  const monthlyData = getMonthlyData();
  const maxValue = Math.max(
    ...monthlyData.map(d => d.paid + d.pending + d.overdue),
    1
  );
  const chartHeight = 150;

  return (
    <div class="card">
      <div class="card-header">月度收入趋势</div>
      <div class="card-body">
        <div class="flex items-center gap-4 mb-6">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded bg-green-500"></div>
            <span class="text-sm text-gray-600">已收款</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded bg-blue-500"></div>
            <span class="text-sm text-gray-600">待收款</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded bg-red-500"></div>
            <span class="text-sm text-gray-600">已逾期</span>
          </div>
        </div>

        <div class="flex items-end gap-2" style={{ height: `${chartHeight}px` }}>
          <For each={monthlyData}>
            {(data) => {
              const total = data.paid + data.pending + data.overdue;
              const paidHeight = total > 0 ? (data.paid / maxValue) * 100 : 0;
              const pendingHeight = total > 0 ? (data.pending / maxValue) * 100 : 0;
              const overdueHeight = total > 0 ? (data.overdue / maxValue) * 100 : 0;
              
              return (
                <div class="flex-1 flex flex-col items-center">
                  <div class="w-full flex flex-col justify-end" style={{ height: `${chartHeight - 30}px` }}>
                    {overdueHeight > 0 && (
                      <div
                        class="w-full bg-red-500 rounded-t group relative"
                        style={{ height: `${overdueHeight}%` }}
                        title={`已逾期: ${formatCurrency(data.overdue)}`}
                      ></div>
                    )}
                    {pendingHeight > 0 && (
                      <div
                        class="w-full bg-blue-500 group relative"
                        style={{ height: `${pendingHeight}%` }}
                        title={`待收款: ${formatCurrency(data.pending)}`}
                      ></div>
                    )}
                    {paidHeight > 0 && (
                      <div
                        class="w-full bg-green-500 rounded-b group relative"
                        style={{ height: `${paidHeight}%` }}
                        title={`已收款: ${formatCurrency(data.paid)}`}
                      ></div>
                    )}
                  </div>
                  <div class="text-xs text-gray-500 mt-2">{data.month}</div>
                </div>
              );
            }}
          </For>
        </div>
      </div>
    </div>
  );
};
