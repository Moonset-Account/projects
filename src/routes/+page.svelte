<script lang="ts">
  import { onMount } from 'svelte';
  import { zones, slots, loading, error, selectedSlotId } from '$lib/stores';
  import { getOccupancyColor, enhanceSlotWithInventory } from '$lib/utils';
  import type { Slot, SlotWithInventory, Zone } from '$lib/types';
  import SlotDetailDrawer from '$lib/components/SlotDetailDrawer.svelte';
  import LoadingState from '$lib/components/LoadingState.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import ErrorState from '$lib/components/ErrorState.svelte';

  let selectedZone: string | null = null;
  let enhancedSlots: SlotWithInventory[] = [];
  let rows: number = 0;
  let cols: number = 0;

  async function fetchData() {
    $loading = true;
    $error = null;
    try {
      const zonesRes = await fetch('/api/zones');
      if (!zonesRes.ok) throw new Error('获取区域列表失败');
      $zones = await zonesRes.json();

      const slotsUrl = selectedZone 
        ? `/api/slots?zoneId=${encodeURIComponent(selectedZone)}` 
        : '/api/slots';
      const slotsRes = await fetch(slotsUrl);
      if (!slotsRes.ok) throw new Error('获取货位列表失败');
      $slots = await slotsRes.json();

      const invRes = await fetch('/api/inventories');
      if (!invRes.ok) throw new Error('获取库存列表失败');
      const inventories = await invRes.json();

      enhancedSlots = $slots.map((slot: Slot) => 
        enhanceSlotWithInventory(slot, inventories)
      );

      if (enhancedSlots.length > 0) {
        rows = Math.max(...enhancedSlots.map(s => s.row));
        cols = Math.max(...enhancedSlots.map(s => s.col));
      } else {
        rows = 0;
        cols = 0;
      }
    } catch (e) {
      $error = e instanceof Error ? e.message : '未知错误';
    } finally {
      $loading = false;
    }
  }

  function selectSlot(slot: SlotWithInventory) {
    $selectedSlotId = slot.id;
  }

  function closeDrawer() {
    $selectedSlotId = null;
  }

  $: selectedSlot = enhancedSlots.find(s => s.id === $selectedSlotId);

  onMount(() => {
    fetchData();
  });

  $: selectedZone, fetchData();
</script>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h1 class="text-2xl font-bold text-gray-900">货位可视化地图</h1>
    <div class="flex items-center space-x-4">
      <label class="flex items-center space-x-2">
        <span class="text-sm text-gray-600">区域筛选：</span>
        <select
          bind:value={selectedZone}
          class="block w-40 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          <option value={null}>全部区域</option>
          {#each $zones as zone}
            <option value={zone.id}>{zone.name}</option>
          {/each}
        </select>
      </label>
      <button
        on:click={fetchData}
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        刷新
      </button>
    </div>
  </div>

  <div class="bg-white shadow rounded-lg p-4">
    <div class="flex items-center space-x-6 mb-4">
      <span class="text-sm text-gray-500">占用率图例：</span>
      <div class="flex items-center space-x-4">
        <div class="flex items-center space-x-1">
          <div class="w-4 h-4 rounded" style="background-color: #e5e7eb"></div>
          <span class="text-xs text-gray-500">空闲</span>
        </div>
        <div class="flex items-center space-x-1">
          <div class="w-4 h-4 rounded" style="background-color: #bbf7d0"></div>
          <span class="text-xs text-gray-500">0-30%</span>
        </div>
        <div class="flex items-center space-x-1">
          <div class="w-4 h-4 rounded" style="background-color: #fef08a"></div>
          <span class="text-xs text-gray-500">30-60%</span>
        </div>
        <div class="flex items-center space-x-1">
          <div class="w-4 h-4 rounded" style="background-color: #fed7aa"></div>
          <span class="text-xs text-gray-500">60-80%</span>
        </div>
        <div class="flex items-center space-x-1">
          <div class="w-4 h-4 rounded" style="background-color: #fecaca"></div>
          <span class="text-xs text-gray-500">80-100%</span>
        </div>
      </div>
    </div>

    {#if $loading}
      <LoadingState message="正在加载货位数据..." />
    {:else if $error}
      <ErrorState message={$error} onRetry={fetchData} />
    {:else if enhancedSlots.length === 0}
      <EmptyState 
        title="暂无货位数据" 
        description="请先创建区域和货位"
      />
    {:else}
      <div class="overflow-x-auto">
        <table class="min-w-full border-collapse">
          <thead>
            <tr>
              <th class="w-12"></th>
              {#each Array.from({ length: cols }, (_, i) => i + 1) as col}
                <th class="w-16 text-center text-xs font-medium text-gray-500 py-2">
                  {String(col).padStart(2, '0')}
                </th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each Array.from({ length: rows }, (_, i) => i + 1) as row}
              <tr>
                <td class="text-center text-xs font-medium text-gray-500 w-12">
                  {String.fromCharCode(65 + row - 1)}
                </td>
                {#each Array.from({ length: cols }, (_, i) => i + 1) as col}
                  {@const slot = enhancedSlots.find(s => s.row === row && s.col === col)}
                  <td class="p-1">
                    {#if slot}
                      <button
                        on:click={() => selectSlot(slot)}
                        class="w-full h-16 rounded-md border-2 border-gray-200 flex flex-col items-center justify-center text-xs transition-all hover:border-blue-500 hover:shadow-md"
                        style="background-color: {getOccupancyColor(slot.occupancyRate)}"
                        class:active={slot.id === $selectedSlotId}
                      >
                        <span class="font-medium text-gray-700">{slot.code}</span>
                        <span class="text-gray-500">{slot.totalQuantity}/{slot.capacity}</span>
                      </button>
                    {:else}
                      <div class="w-full h-16 rounded-md bg-gray-50 border border-dashed border-gray-200"></div>
                    {/if}
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</div>

{#if selectedSlot}
  <SlotDetailDrawer 
    slot={selectedSlot} 
    on:close={closeDrawer}
    on:updated={fetchData}
  />
{/if}

<style>
  .active {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
  }
</style>
