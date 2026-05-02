import { Component, For } from 'solid-js';
import { formatCurrency, formatDate, getInvoiceStatusLabel, getInvoiceStatusColor } from '~/lib/utils';
import type { Invoice, Client, Project } from '~/types';

interface InvoiceListProps {
  invoices: (Invoice & { client?: Client; project?: Project })[];
  onStatusChange?: (id: string, status: string) => void;
}

export const InvoiceList: Component<InvoiceListProps> = (props) => {
  return (
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="border-b border-gray-200">
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">发票编号</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">客户</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">项目</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">金额</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">开票日期</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">到期日期</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">状态</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-600">操作</th>
          </tr>
        </thead>
        <tbody>
          <For each={props.invoices}>
            {(invoice) => (
              <tr 
                class={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  invoice.status === 'OVERDUE' ? 'bg-red-50' : ''
                }`}
              >
                <td class="py-3 px-4">
                  <span class="font-mono text-sm text-gray-800">{invoice.invoiceNumber}</span>
                </td>
                <td class="py-3 px-4">
                  <div class="font-medium text-gray-800">{invoice.client?.name || '未知客户'}</div>
                  {invoice.client?.email && (
                    <div class="text-xs text-gray-500">{invoice.client.email}</div>
                  )}
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    {invoice.project && (
                      <div 
                        class="w-2 h-2 rounded-full"
                        style={{ backgroundColor: invoice.project.color }}
                      ></div>
                    )}
                    <span class="text-gray-700">{invoice.project?.name || '-'}</span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <span class="font-semibold text-gray-800">{formatCurrency(invoice.amount)}</span>
                </td>
                <td class="py-3 px-4">
                  <span class="text-sm text-gray-600">{formatDate(invoice.issueDate)}</span>
                </td>
                <td class="py-3 px-4">
                  <span class={`text-sm ${
                    invoice.status === 'OVERDUE' ? 'text-red-600 font-semibold' : 'text-gray-600'
                  }`}>
                    {formatDate(invoice.dueDate)}
                    {invoice.status === 'OVERDUE' && (
                      <span class="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">已逾期</span>
                    )}
                  </span>
                </td>
                <td class="py-3 px-4">
                  <span class={`badge ${getInvoiceStatusColor(invoice.status)}`}>
                    {getInvoiceStatusLabel(invoice.status)}
                  </span>
                </td>
                <td class="py-3 px-4">
                  <div class="flex gap-2">
                    {invoice.status === 'DRAFT' && (
                      <button
                        class="btn btn-primary btn-sm"
                        onClick={() => props.onStatusChange?.(invoice.id, 'SENT')}
                      >
                        发送
                      </button>
                    )}
                    {invoice.status === 'SENT' && (
                      <button
                        class="btn btn-success btn-sm"
                        onClick={() => props.onStatusChange?.(invoice.id, 'PAID')}
                      >
                        标记已付款
                      </button>
                    )}
                    {invoice.status === 'OVERDUE' && (
                      <button
                        class="btn btn-success btn-sm"
                        onClick={() => props.onStatusChange?.(invoice.id, 'PAID')}
                      >
                        标记已付款
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
};
