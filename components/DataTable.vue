<template>
  <div class="overflow-x-auto">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            :class="col.class"
          >
            <div class="flex items-center gap-2">
              {{ col.label }}
              <button
                v-if="col.sortable"
                @click="sortBy(col.key)"
                class="text-gray-400 hover:text-gray-600"
              >
                <span v-if="sortKey !== col.key">↕</span>
                <span v-else>{{ sortOrder === 'asc' ? '↑' : '↓' }}</span>
              </button>
            </div>
          </th>
          <th
            v-if="actions.length > 0"
            class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
          >
            操作
          </th>
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        <tr v-for="(row, rowIndex) in sortedData" :key="rowIndex" class="hover:bg-gray-50">
          <td
            v-for="col in columns"
            :key="col.key"
            class="px-4 py-3 text-sm"
            :class="col.class"
          >
            <slot
              :name="`cell-${col.key}`"
              :row="row"
              :column="col"
              :index="rowIndex"
            >
              <div v-if="col.editable">
                <input
                  v-if="col.type === 'number'"
                  :value="row[col.key]"
                  @change="(e: any) => handleCellEdit(rowIndex, col.key, parseFloat(e.target.value))"
                  type="number"
                  :step="col.step || 1"
                  class="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  v-else
                  :value="row[col.key]"
                  @change="(e: any) => handleCellEdit(rowIndex, col.key, e.target.value)"
                  type="text"
                  class="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <template v-else>
                <span v-if="col.type === 'badge'">
                  <span
                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                    :class="col.badgeClass?.(row) || 'bg-gray-100 text-gray-800'"
                  >
                    {{ row[col.key] }}
                  </span>
                </span>
                <span v-else-if="col.type === 'currency'">
                  {{ formatCurrency(row[col.key]) }}
                </span>
                <span v-else-if="col.type === 'number'">
                  {{ formatNumber(row[col.key], col.decimals || 2) }}
                </span>
                <span v-else>{{ row[col.key] }}</span>
              </template>
            </slot>
          </td>
          <td v-if="actions.length > 0" class="px-4 py-3 text-right text-sm">
            <div class="flex items-center justify-end gap-2">
              <button
                v-for="action in actions"
                :key="action.key"
                @click="() => action.onClick?.(row, rowIndex)"
                class="px-2 py-1 rounded text-sm transition-colors"
                :class="action.class || 'text-blue-600 hover:text-blue-800'"
              >
                {{ action.label }}
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  editable?: boolean;
  type?: 'text' | 'number' | 'currency' | 'badge';
  step?: number;
  decimals?: number;
  class?: string;
  badgeClass?: (row: any) => string;
}

interface Action {
  key: string;
  label: string;
  class?: string;
  onClick?: (row: any, index: number) => void;
}

interface Props {
  columns: Column[];
  data: any[];
  actions?: Action[];
}

const props = withDefaults(defineProps<Props>(), {
  actions: () => [],
});

const emit = defineEmits<{
  (e: 'cell-edit', index: number, key: string, value: any): void;
  (e: 'sort-change', key: string, order: 'asc' | 'desc'): void;
}>();

const sortKey = ref<string | null>(null);
const sortOrder = ref<'asc' | 'desc'>('asc');

const { formatCurrency, formatNumber } = useFormat();

const sortedData = computed(() => {
  if (!sortKey.value) return props.data;
  return [...props.data].sort((a, b) => {
    const aVal = a[sortKey.value!];
    const bVal = b[sortKey.value!];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder.value === 'asc' ? aVal - bVal : bVal - aVal;
    }
    const aStr = String(aVal || '');
    const bStr = String(bVal || '');
    return sortOrder.value === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
  });
});

const sortBy = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortOrder.value = 'asc';
  }
  emit('sort-change', key, sortOrder.value);
};

const handleCellEdit = (index: number, key: string, value: any) => {
  emit('cell-edit', index, key, value);
};
</script>
