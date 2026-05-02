import { Component, For } from 'solid-js';
import { formatCurrency } from '~/lib/utils';
import type { Client, Invoice, Project } from '~/types';

interface ClientCardProps {
  clients: Client[];
  invoices: (Invoice & { client?: Client; project?: Project })[];
}

export const ClientCard: Component<ClientCardProps> = (props) => {
  const getClientStats = (clientId: string) => {
    const clientInvoices = props.invoices.filter(inv => inv.clientId === clientId);
    
    const totalAmount = clientInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const paidAmount = clientInvoices
      .filter(inv => inv.status === 'PAID')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const pendingAmount = clientInvoices
      .filter(inv => inv.status === 'SENT' || inv.status === 'DRAFT')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const overdueAmount = clientInvoices
      .filter(inv => inv.status === 'OVERDUE')
      .reduce((sum, inv) => sum + inv.amount, 0);

    return {
      totalAmount,
      paidAmount,
      pendingAmount,
      overdueAmount,
      invoiceCount: clientInvoices.length,
    };
  };

  return (
    <div class="space-y-4">
      <For each={props.clients}>
        {(client) => {
          const stats = getClientStats(client.id);
          return (
            <div class="card">
              <div class="card-body">
                <div class="flex items-start justify-between mb-4">
                  <div>
                    <h4 class="font-semibold text-gray-800 text-lg">{client.name}</h4>
                    {client.email && (
                      <div class="text-sm text-gray-500 mt-1">{client.email}</div>
                    )}
                    {client.phone && (
                      <div class="text-sm text-gray-500">{client.phone}</div>
                    )}
                  </div>
                  <div class="text-right">
                    <div class="text-sm text-gray-500">付款条款</div>
                    <div class="font-medium text-gray-800">Net {client.paymentTerms}</div>
                  </div>
                </div>
                
                {client.address && (
                  <div class="mb-4">
                    <div class="text-xs text-gray-500 mb-1">地址</div>
                    <div class="text-sm text-gray-700">{client.address}</div>
                  </div>
                )}
                
                {client.taxId && (
                  <div class="mb-4">
                    <div class="text-xs text-gray-500 mb-1">税号</div>
                    <div class="text-sm text-gray-700 font-mono">{client.taxId}</div>
                  </div>
                )}

                <div class="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
                  <div class="text-center p-2 bg-green-50 rounded-lg">
                    <div class="text-lg font-semibold text-green-600">
                      {formatCurrency(stats.paidAmount)}
                    </div>
                    <div class="text-xs text-gray-500">已收款</div>
                  </div>
                  <div class="text-center p-2 bg-blue-50 rounded-lg">
                    <div class="text-lg font-semibold text-blue-600">
                      {formatCurrency(stats.pendingAmount)}
                    </div>
                    <div class="text-xs text-gray-500">待收款</div>
                  </div>
                  <div class="text-center p-2 bg-red-50 rounded-lg">
                    <div class={`text-lg font-semibold ${stats.overdueAmount > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                      {formatCurrency(stats.overdueAmount)}
                    </div>
                    <div class="text-xs text-gray-500">已逾期</div>
                  </div>
                </div>
              </div>
            </div>
          );
        }}
      </For>
    </div>
  );
};
