<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { currentOperator, loading, error, transactions } from '$lib/stores';
  import { formatDate, getTransactionTypeLabel, getTransactionTypeColor, getTransactionStatusLabel, getTransactionStatusColor } from '$lib/utils';
  import type { Transaction, TransactionType, TransactionStatus, Product, Slot } from '$lib/types';
  import VirtualTable from '$lib/components/VirtualTable.svelte';
  import LoadingState from '$lib/components/LoadingState.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import ErrorState from '$lib/components/ErrorState.svelte';

  let barcode = '';
  let quantity = 1;
  let type: TransactionType = 'IN';
  let slotCode = '';
  let operator = $currentOperator;
  let status: TransactionStatus = 'NORMAL';
  let remark = '';

  let filteredTransactions: Transaction[] = [];
  let filterType = '';
  let filterStatus = '';
  let filterOperator = '';
  let filterBarcode = '';

  let productInfo: Product | null = null;
  let slotInfo: Slot | null = null;
  let barcodeInput: HTMLElement | null = null;
  let operationMessage = '';
  let operationSuccess = false;

  $: currentOperator.set(operator);

  async function fetchTransactions() {
    try {
      let url = '/api/transactions?';
      const params = new URLSearchParams();
      if (filterType) params.set('type', filterType);
      if (filterStatus) params.set('status', filterStatus);
      if (filterOperator) params.set('operator', filterOperator);
      if (filterBarcode) params.set('barcode', filterBarcode);
      url += params.toString();

      const res = await fetch(url);
      if (!res.ok) throw new Error('获取交易记录失败');
      $transactions = await res.json();
      filteredTransactions = $transactions;
    } catch (e) {
      $error = e instanceof Error ? e.message : '未知错误';
    }
  }

  async function searchProduct() {
    if (!barcode.trim()) {
      productInfo = null;
      return;
    }
    try {
      const res = await fetch(`/api/products?barcode=${encodeURIComponent(barcode)}`);
      if (!res.ok) throw new Error('查询产品失败');
      productInfo = await res.json();
    } catch (e) {
      productInfo = null;
    }
  }

  async function searchSlot() {
    if (!slotCode.trim()) {
      slotInfo = null;
      return;
    }
    try {
      const res = await fetch(`/api/slots`);
      if (!res.ok) throw new Error('查询货位失败');
      const slots = await res.json();
      slotInfo = slots.find((s: Slot) => s.code === slotCode) || null;
    } catch (e) {
      slotInfo = null;
    }
  }

  async function executeOperation() {
    if (!barcode.trim()) {
      operationMessage = '请输入条码';
      operationSuccess = false;
      return;
    }
    if (!slotCode.trim()) {
      operationMessage = '请输入货位编码';
      operationSuccess = false;
      return;
    }
    if (quantity <= 0) {
      operationMessage = '数量必须大于0';
      operationSuccess = false;
      return;
    }

    try {
      $loading = true;
      operationMessage = '';

      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type,
          barcode: barcode.trim(),
          slotCode: slotCode.trim(),
          quantity,
          operator: operator.trim() || '未知',
          status,
          remark: remark.trim() || undefined
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || '操作失败');
      }

      operationMessage = '操作成功！';
      operationSuccess = true;
      
      barcode = '';
      productInfo = null;
      quantity = 1;
      remark = '';
      
      await fetchTransactions();
      
      await tick();
      if (barcodeInput) {
        (barcodeInput as HTMLInputElement).focus();
      }
    } catch (e) {
      operationMessage = e instanceof Error ? e.message : '操作失败';
      operationSuccess = false;
    } finally {
      $loading = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (e.target instanceof HTMLInputElement) {
        const name = e.target.name;
        if (name === 'barcode') {
          searchProduct();
        } else if (name === 'slotCode') {
          searchSlot();
        }
      }
    }
    if (e.key === 'Escape') {
      resetForm();
    }
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      executeOperation();
    }
  }

  function resetForm() {
    barcode = '';
    productInfo = null;
    quantity = 1;
    slotCode = '';
    slotInfo = null;
    status = 'NORMAL';
    remark = '';
    operationMessage = '';
    if (barcodeInput) {
      (barcodeInput as HTMLInputElement).focus();
    }
  }

  $: filterType, filterStatus, filterOperator, filterBarcode, fetchTransactions();

  onMount(() => {
    fetchTransactions();
    if (barcodeInput) {
      (barcodeInput as HTMLInputElement).focus();
    }
  });
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-2xl font-bold text-gray-900">扫码出入库操作台</h1>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-1">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">操作面板</h2>
        
        <div class="space-y-4">
          <div class="flex items-center space-x-4">
            <label class="flex items-center">
              <input
                type="radio"
                bind:group={type}
                value="IN"
                class="focus:ring-green-500 h-4 w-4 text-green-600 border-gray-300"
              />
              <span class="ml-2 text-sm font-medium text-green-600">入库</span>
            </label>
            <label class="flex items-center">
              <input
                type="radio"
                bind:group={type}
                value="OUT"
                class="focus:ring-red-500 h-4 w-4 text-red-600 border-gray-300"
              />
              <span class="ml-2 text-sm font-medium text-red-600">出库</span>
            </label>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              条码扫描 <span class="text-gray-400">(Enter 确认)</span>
            </label>
            <input
              bind:this={barcodeInput}
              name="barcode"
              type="text"
              bind:value={barcode}
              on:input={searchProduct}
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm text-lg"
              placeholder="扫描或输入条码..."
            />
            {#if barcode && !productInfo}
              <p class="mt-1 text-sm text-red-500">未找到产品</p>
            {/if}
            {#if productInfo}
              <div class="mt-2 p-3 bg-green-50 rounded-md">
                <p class="text-sm font-medium text-green-800">{productInfo.name}</p>
                <p class="text-xs text-green-600">单位: {productInfo.unit}</p>
              </div>
            {/if}
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">数量</label>
            <input
              type="number"
              bind:value={quantity}
              min="1"
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              货位编码 <span class="text-gray-400">(Enter 确认)</span>
            </label>
            <input
              name="slotCode"
              type="text"
              bind:value={slotCode}
              on:input={searchSlot}
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm text-lg"
              placeholder="如: A-01, B-05..."
            />
            {#if slotCode && !slotInfo}
              <p class="mt-1 text-sm text-red-500">货位不存在</p>
            {/if}
            {#if slotInfo}
              <div class="mt-2 p-3 bg-green-50 rounded-md">
                <p class="text-sm font-medium text-green-800">{slotInfo.name}</p>
                <p class="text-xs text-green-600">容量: {slotInfo.capacity}</p>
              </div>
            {/if}
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">操作人</label>
            <input
              type="text"
              bind:value={operator}
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              placeholder="请输入操作人姓名"
            />
          </div>

          <div class="flex items-center">
            <label class="flex items-center">
              <input
                type="checkbox"
                bind:checked={$: status = status === 'ABNORMAL' ? 'NORMAL' : 'ABNORMAL'}
                checked={status === 'ABNORMAL'}
                class="focus:ring-orange-500 h-4 w-4 text-orange-600 border-gray-300 rounded"
              />
              <span class="ml-2 text-sm text-orange-600">标记为异常</span>
            </label>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              bind:value={remark}
              rows="2"
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              placeholder="输入备注信息..."
            />
          </div>

          {#if operationMessage}
            <div class={`p-3 rounded-md ${operationSuccess ? 'bg-green-50' : 'bg-red-50'}`}>
              <p class={`text-sm font-medium ${operationSuccess ? 'text-green-800' : 'text-red-800'}`}>
                {operationMessage}
              </p>
            </div>
          {/if}

          <div class="flex space-x-3">
            <button
              on:click={executeOperation}
              disabled={$loading}
              class={`flex-1 inline-flex justify-center items-center px-4 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 ${
                type === 'IN' 
                  ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' 
                  : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
              }`}
            >
              {$loading ? '处理中...' : (type === 'IN' ? '确认入库' : '确认出库')}
            </button>
            <button
              on:click={resetForm}
              class="inline-flex justify-center items-center px-4 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              title="重置 (Esc)"
            >
              重置
            </button>
          </div>

          <p class="text-xs text-gray-400 text-center">
            快捷键: Ctrl+Enter 确认 | Esc 重置
          </p>
        </div>
      </div>
    </div>

    <div class="lg:col-span-2">
      <div class="bg-white shadow rounded-lg">
        <div class="p-6 border-b">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">历史流水记录</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">操作类型</label>
              <select
                bind:value={filterType}
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">全部</option>
                <option value="IN">入库</option>
                <option value="OUT">出库</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select
                bind:value={filterStatus}
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">全部</option>
                <option value="NORMAL">正常</option>
                <option value="ABNORMAL">异常</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">操作人</label>
              <input
                type="text"
                bind:value={filterOperator}
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="搜索操作人..."
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">条码</label>
              <input
                type="text"
                bind:value={filterBarcode}
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="搜索条码..."
              />
            </div>
          </div>
        </div>

        <div class="divide-y divide-gray-200" style="height: 600px;">
          {#if $loading}
            <div class="h-full flex items-center justify-center">
              <LoadingState message="正在加载流水记录..." />
            </div>
          {:else if $error}
            <div class="h-full flex items-center justify-center">
              <ErrorState message={$error} onRetry={fetchTransactions} />
            </div>
          {:else if filteredTransactions.length === 0}
            <div class="h-full flex items-center justify-center">
              <EmptyState 
                title="暂无流水记录" 
                description="完成出入库操作后将显示记录"
              />
            </div>
          {:else}
            <div class="h-full">
              <div class="bg-gray-50 sticky top-0 z-10">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">类型</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">条码</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">货位</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">数量</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">操作人</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">状态</th>
                      <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">时间</th>
                    </tr>
                  </thead>
                </table>
              </div>
              <VirtualTable items={filteredTransactions} rowHeight={48}>
                <svelte:fragment let:item let:index>
                  {@const transaction = item as Transaction}
                  <div 
                    class="flex items-center px-4 py-3 hover:bg-gray-50 border-b border-gray-100"
                    style="height: 48px;"
                  >
                    <div class="w-24">
                      <span class={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTransactionTypeColor(transaction.type)} bg-opacity-10`}
                        style="background-color: {transaction.type === 'IN' ? '#d1fae5' : '#fee2e2'}">
                        {getTransactionTypeLabel(transaction.type)}
                      </span>
                    </div>
                    <div class="flex-1 text-sm text-gray-900 truncate">{transaction.barcode}</div>
                    <div class="flex-1 text-sm text-gray-900 truncate">{transaction.productName}</div>
                    <div class="w-20 text-sm text-gray-500">{transaction.slotCode}</div>
                    <div class="w-16 text-sm font-medium text-gray-900">{transaction.quantity}</div>
                    <div class="w-20 text-sm text-gray-500 truncate">{transaction.operator}</div>
                    <div class="w-20">
                      <span class={`text-sm ${getTransactionStatusColor(transaction.status)}`}>
                        {getTransactionStatusLabel(transaction.status)}
                      </span>
                    </div>
                    <div class="w-32 text-xs text-gray-400">{formatDate(transaction.createdAt)}</div>
                  </div>
                </svelte:fragment>
              </VirtualTable>
            </div>
          {/if}
        </div>

        <div class="px-6 py-3 bg-gray-50 border-t">
          <p class="text-sm text-gray-500">共 {filteredTransactions.length} 条记录</p>
        </div>
      </div>
    </div>
  </div>
</div>
