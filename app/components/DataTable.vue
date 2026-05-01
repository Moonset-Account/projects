<template>
  <div class="data-table">
    <div v-if="!loading && items.length === 0" class="table-empty">
      <AppEmpty :title="emptyTitle" :description="emptyDescription">
        <template #action>
          <slot name="empty-action" />
        </template>
      </AppEmpty>
    </div>
    
    <div v-else-if="!loading" class="table-container">
      <table class="table">
        <thead>
          <tr>
            <th v-if="selectable" class="th-checkbox">
              <input 
                type="checkbox" 
                :checked="isAllSelected"
                @change="toggleSelectAll"
              />
            </th>
            <th 
              v-for="col in columns" 
              :key="col.key"
              class="th-cell"
              :style="{ width: col.width }"
              :class="{ 'th-sortable': col.sortable }"
              @click="col.sortable && handleSort(col.key)"
            >
              <span class="th-content">
                {{ col.title }}
                <span v-if="col.sortable && sortKey === col.key" class="sort-icon">
                  {{ sortOrder === 'asc' ? '↑' : '↓' }}
                </span>
              </span>
            </th>
            <th v-if="$slots.actions" class="th-actions">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="(item, index) in displayItems" 
            :key="item[keyField] || index"
            class="table-row"
            :class="{ 'row-selected': selectedKeys.includes(item[keyField]) }"
            @click="onRowClick && onRowClick(item)"
          >
            <td v-if="selectable" class="td-checkbox" @click.stop>
              <input 
                type="checkbox"
                :checked="selectedKeys.includes(item[keyField])"
                @change="toggleSelect(item)"
              />
            </td>
            <td 
              v-for="col in columns" 
              :key="col.key"
              class="td-cell"
              :title="col.tooltip && col.formatter ? col.formatter(item[col.key], item) : String(item[col.key])"
            >
              <template v-if="col.render">
                <component :is="col.render" :item="item" :value="item[col.key]" />
              </template>
              <template v-else-if="col.formatter">
                {{ col.formatter(item[col.key], item) }}
              </template>
              <template v-else>
                {{ item[col.key] }}
              </template>
            </td>
            <td v-if="$slots.actions" class="td-actions" @click.stop>
              <slot name="actions" :item="item" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div v-if="loading" class="table-loading">
      <AppLoading text="加载中..." />
    </div>
    
    <div v-if="pagination && !loading && total > 0" class="table-pagination">
      <div class="pagination-info">
        共 {{ total }} 条，第 {{ page }} / {{ Math.ceil(total / pageSize) }} 页
      </div>
      <div class="pagination-controls">
        <button 
          class="pagination-btn"
          :disabled="page <= 1"
          @click="changePage(page - 1)"
        >
          上一页
        </button>
        <button 
          v-for="p in visiblePages" 
          :key="p"
          class="pagination-btn"
          :class="{ 'pagination-btn-active': p === page }"
          @click="changePage(p)"
        >
          {{ p }}
        </button>
        <button 
          class="pagination-btn"
          :disabled="page >= Math.ceil(total / pageSize)"
          @click="changePage(page + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ComputedRef } from 'vue'

interface Column<T = any> {
  key: string
  title: string
  width?: string
  sortable?: boolean
  formatter?: (value: any, row: T) => string
  render?: any
  tooltip?: boolean
}

const props = withDefaults(defineProps<{
  items: any[]
  columns: Column[]
  loading?: boolean
  keyField?: string
  selectable?: boolean
  selectedKeys?: (string | number)[]
  pagination?: boolean
  total?: number
  page?: number
  pageSize?: number
  emptyTitle?: string
  emptyDescription?: string
  onRowClick?: (item: any) => void
}>(), {
  loading: false,
  keyField: 'id',
  selectable: false,
  selectedKeys: () => [],
  pagination: false,
  total: 0,
  page: 1,
  pageSize: 20,
  emptyTitle: '暂无数据',
  emptyDescription: '这里还没有任何记录'
})

const emit = defineEmits<{
  'update:selectedKeys': [keys: (string | number)[]]
  'update:page': [page: number]
  'sort': [key: string, order: 'asc' | 'desc']
  'row-click': [item: any]
}>()

const sortKey = ref<string | null>(null)
const sortOrder = ref<'asc' | 'desc'>('asc')

const displayItems = computed(() => {
  if (!sortKey.value) return props.items
  
  return [...props.items].sort((a, b) => {
    const aVal = a[sortKey.value!]
    const bVal = b[sortKey.value!]
    
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder.value === 'asc' ? aVal - bVal : bVal - aVal
    }
    
    const aStr = String(aVal || '')
    const bStr = String(bVal || '')
    return sortOrder.value === 'asc' 
      ? aStr.localeCompare(bStr, 'zh-CN')
      : bStr.localeCompare(aStr, 'zh-CN')
  })
})

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = props.page
  const delta = 2
  const pages: number[] = []
  
  for (let i = 1; i <= total; i++) {
    if (
      i === 1 ||
      i === total ||
      (i >= current - delta && i <= current + delta)
    ) {
      pages.push(i)
    }
  }
  
  return pages
})

const isAllSelected = computed(() => {
  if (props.items.length === 0) return false
  return props.items.every(item => props.selectedKeys.includes(item[props.keyField]))
})

const handleSort = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
  emit('sort', sortKey.value, sortOrder.value)
}

const toggleSelectAll = (event: Event) => {
  const checked = (event.target as HTMLInputElement).checked
  if (checked) {
    const keys = props.items.map(item => item[props.keyField])
    emit('update:selectedKeys', keys)
  } else {
    emit('update:selectedKeys', [])
  }
}

const toggleSelect = (item: any) => {
  const key = item[props.keyField]
  const keys = [...props.selectedKeys]
  const index = keys.indexOf(key)
  
  if (index > -1) {
    keys.splice(index, 1)
  } else {
    keys.push(key)
  }
  
  emit('update:selectedKeys', keys)
}

const changePage = (newPage: number) => {
  emit('update:page', newPage)
}
</script>

<style scoped>
.data-table {
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: #fff;
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.table thead {
  background: #f8fafc;
  border-bottom: 2px solid #e2e8f0;
}

.th-cell {
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  color: #475569;
  white-space: nowrap;
}

.th-sortable {
  cursor: pointer;
}

.th-sortable:hover {
  color: #2563eb;
}

.th-content {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.sort-icon {
  font-size: 0.75rem;
}

.th-checkbox,
.td-checkbox {
  padding: 0.75rem 1rem;
  width: 3rem;
  text-align: center;
}

.th-actions,
.td-actions {
  padding: 0.75rem 1rem;
  text-align: right;
  white-space: nowrap;
}

.table-row {
  border-bottom: 1px solid #e2e8f0;
  transition: background 0.15s ease;
}

.table-row:hover {
  background: #f8fafc;
  cursor: pointer;
}

.row-selected {
  background: #eff6ff;
}

.td-cell {
  padding: 0.75rem 1rem;
  color: #334155;
  vertical-align: middle;
}

.table-empty,
.table-loading {
  padding: 3rem;
}

.table-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  font-size: 0.875rem;
  color: #64748b;
}

.pagination-controls {
  display: flex;
  gap: 0.25rem;
}

.pagination-btn {
  padding: 0.375rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #fff;
  color: #475569;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #cbd5e1;
  background: #f1f5f9;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn-active {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.pagination-btn-active:hover {
  background: #1d4ed8;
}

input[type="checkbox"] {
  width: 1rem;
  height: 1rem;
  cursor: pointer;
}
</style>
