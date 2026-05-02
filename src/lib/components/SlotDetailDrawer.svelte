<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { zones, loading } from '$lib/stores';
  import type { SlotWithInventory, Zone } from '$lib/types';
  import { formatDate } from '$lib/utils';

  export let slot: SlotWithInventory;
  
  const dispatch = createEventDispatcher();

  let isEditing = false;
  let editName = '';
  let editCapacity = 0;
  let editZoneId = '';

  function startEdit() {
    editName = slot.name;
    editCapacity = slot.capacity;
    editZoneId = slot.zoneId;
    isEditing = true;
  }

  function cancelEdit() {
    isEditing = false;
  }

  async function saveEdit() {
    try {
      $loading = true;
      const response = await fetch(`/api/slots/${slot.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          code: slot.code,
          name: editName,
          row: slot.row,
          col: slot.col,
          capacity: editCapacity,
          zoneId: editZoneId
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '更新失败');
      }

      isEditing = false;
      dispatch('updated');
    } catch (e) {
      alert(e instanceof Error ? e.message : '更新失败');
    } finally {
      $loading = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      dispatch('close');
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="fixed inset-0 z-50 overflow-hidden">
  <div 
    class="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
    on:click={() => dispatch('close')}
  ></div>
  <div class="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform">
    <div class="h-full flex flex-col">
      <div class="flex items-center justify-between px-6 py-4 border-b">
        <h2 class="text-lg font-semibold text-gray-900">货位详情</h2>
        <button
          on:click={() => dispatch('close')}
          class="text-gray-400 hover:text-gray-600"
        >
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-6">
        <div class="space-y-6">
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-center">
              <p class="text-2xl font-bold text-gray-900">{slot.code}</p>
              <p class="text-sm text-gray-500 mt-1">{slot.zone?.name || '未分配区域'}</p>
            </div>
            <div class="mt-4 grid grid-cols-3 gap-4 text-center">
              <div>
                <p class="text-2xl font-bold text-blue-600">{slot.totalQuantity}</p>
                <p class="text-xs text-gray-500">当前库存</p>
              </div>
              <div>
                <p class="text-2xl font-bold text-gray-900">{slot.capacity}</p>
                <p class="text-xs text-gray-500">容量</p>
              </div>
              <div>
                <p class="text-2xl font-bold text-orange-600">{Math.round(slot.occupancyRate)}%</p>
                <p class="text-xs text-gray-500">占用率</p>
              </div>
            </div>
          </div>

          {#if isEditing}
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">货位名称</label>
                <input
                  type="text"
                  bind:value={editName}
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">容量</label>
                <input
                  type="number"
                  bind:value={editCapacity}
                  min="1"
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">区域</label>
                <select
                  bind:value={editZoneId}
                  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                >
                  {#each $zones as zone}
                    <option value={zone.id}>{zone.name}</option>
                  {/each}
                </select>
              </div>
            </div>
          {:else}
            <div class="space-y-3">
              <div class="flex justify-between">
                <span class="text-sm text-gray-500">货位名称</span>
                <span class="text-sm font-medium text-gray-900">{slot.name}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-500">位置</span>
                <span class="text-sm font-medium text-gray-900">
                  第 {String.fromCharCode(65 + slot.row - 1)} 行，第 {slot.col} 列
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-500">更新时间</span>
                <span class="text-sm text-gray-500">{formatDate(slot.updatedAt)}</span>
              </div>
            </div>
          {/if}

          <div>
            <h3 class="text-sm font-medium text-gray-900 mb-3">库存明细</h3>
            {#if slot.inventories.length === 0}
              <div class="text-center py-4 text-gray-500 text-sm">
                暂无库存
              </div>
            {:else}
              <div class="space-y-2">
                {#each slot.inventories as inv}
                  <div class="bg-gray-50 rounded-lg p-3">
                    <div class="flex justify-between items-center">
                      <div>
                        <p class="text-sm font-medium text-gray-900">{inv.product?.name}</p>
                        <p class="text-xs text-gray-500">条码: {inv.product?.barcode}</p>
                      </div>
                      <span class="text-lg font-bold text-blue-600">{inv.quantity}</span>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      </div>

      <div class="px-6 py-4 border-t bg-gray-50">
        {#if isEditing}
          <div class="flex space-x-3">
            <button
              on:click={saveEdit}
              disabled={$loading}
              class="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {$loading ? '保存中...' : '保存'}
            </button>
            <button
              on:click={cancelEdit}
              class="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              取消
            </button>
          </div>
        {:else}
          <button
            on:click={startEdit}
            class="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            编辑货位
          </button>
        {/if}
      </div>
    </div>
  </div>
</div>
