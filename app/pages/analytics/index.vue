<template>
  <div class="analytics-page">
    <div class="page-header">
      <div class="header-info">
        <h1 class="page-title">物料损耗分析与呆滞料看板</h1>
        <p class="page-subtitle">实时监控物料损耗情况，识别异常行为，优化库存管理</p>
      </div>
    </div>

    <div class="filter-bar">
      <div class="filter-left">
        <div class="filter-item">
          <label class="filter-label">时间范围</label>
          <div class="date-range-selector">
            <button 
              v-for="range in quickRanges" 
              :key="range.label"
              class="range-btn"
              :class="{ 'range-btn-active': activeRange === range.label }"
              @click="selectQuickRange(range)"
            >
              {{ range.label }}
            </button>
          </div>
        </div>
        <div class="filter-item">
          <label class="filter-label">开始日期</label>
          <input v-model="startDate" type="date" class="filter-input" @change="customDateRange" />
        </div>
        <div class="filter-item">
          <label class="filter-label">结束日期</label>
          <input v-model="endDate" type="date" class="filter-input" @change="customDateRange" />
        </div>
      </div>
      <div class="filter-right">
        <button class="btn-refresh" @click="refreshData">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M23 4v6h-6" />
            <path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
          </svg>
          刷新数据
        </button>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ totalPickups }}</span>
          <span class="stat-label">领料单总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ averageLossRate }}%</span>
          <span class="stat-label">平均损耗率</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon warning">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ unusualCount }}</span>
          <span class="stat-label">异常记录</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon danger">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M9 21V9" />
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-value">{{ deadStockCount }}</span>
          <span class="stat-label">呆滞物料</span>
        </div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-card large">
        <div class="card-header">
          <h3 class="card-title">物料损耗趋势</h3>
          <div class="card-actions">
            <select v-model="lossChartType" class="chart-type-select" @change="updateLossChart">
              <option value="line">折线图</option>
              <option value="bar">柱状图</option>
            </select>
          </div>
        </div>
        <ChartWrapper
          :type="lossChartType"
          :data="lossChartData"
          :loading="materialLossLoading"
          height="280"
          @retry="loadMaterialLossData"
        />
      </div>

      <div class="chart-card">
        <div class="card-header">
          <h3 class="card-title">损耗率分布</h3>
        </div>
        <ChartWrapper
          type="doughnut"
          :data="lossDistributionData"
          :loading="materialLossLoading"
          height="280"
          @retry="loadMaterialLossData"
        />
      </div>
    </div>

    <div class="tabs-section">
      <div class="tabs-nav">
        <button 
          v-for="tab in tabs" 
          :key="tab.key"
          class="tab-btn"
          :class="{ 'tab-btn-active': activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
          <span v-if="tab.badge !== undefined" class="tab-badge" :class="tab.badgeClass">
            {{ tab.badge }}
          </span>
        </button>
      </div>

      <div class="tab-content">
        <div v-if="activeTab === 'material'" class="table-container">
          <div class="table-header">
            <div class="search-wrapper">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input 
                v-model="materialSearch" 
                type="text" 
                class="search-input"
                placeholder="搜索物料名称、编码..."
              />
            </div>
            <select v-model="lossFilter" class="filter-select">
              <option value="all">全部物料</option>
              <option value="high">高损耗 (>15%)</option>
              <option value="medium">中损耗 (5%-15%)</option>
              <option value="low">低损耗 (<5%)</option>
            </select>
          </div>

          <DataTable
            :items="filteredMaterialLossData"
            :columns="materialColumns"
            :loading="materialLossLoading"
            :pagination="true"
            :total="filteredMaterialLossData.length"
            v-model:page="materialPage"
            :page-size="10"
            @row-click="selectMaterial"
          >
            <template #actions="{ item }">
              <button class="detail-btn" @click="viewMaterialDetail(item)">
                详情
              </button>
            </template>
          </DataTable>
        </div>

        <div v-else-if="activeTab === 'employee'" class="table-container">
          <div class="table-header">
            <select v-model="departmentFilter" class="filter-select">
              <option value="all">全部部门</option>
              <option v-for="dept in departments" :key="dept" :value="dept">
                {{ dept }}
              </option>
            </select>
          </div>

          <DataTable
            :items="filteredEmployeeLossData"
            :columns="employeeColumns"
            :loading="employeeLossLoading"
            :pagination="true"
            :total="filteredEmployeeLossData.length"
            v-model:page="employeePage"
            :page-size="10"
            @row-click="selectEmployee"
          />
        </div>

        <div v-else-if="activeTab === 'deadstock'" class="deadstock-content">
          <div class="summary-cards">
            <div class="summary-card">
              <span class="summary-label">呆滞物料种类</span>
              <span class="summary-value large">{{ deadStockSummary.totalItems }}</span>
            </div>
            <div class="summary-card">
              <span class="summary-label">总库存数量</span>
              <span class="summary-value large">{{ deadStockSummary.totalStock?.toLocaleString() }}</span>
            </div>
            <div class="summary-card warning">
              <span class="summary-label">预估库存价值</span>
              <span class="summary-value large">¥{{ deadStockSummary.totalValue?.toLocaleString() }}</span>
            </div>
          </div>

          <div class="deadstock-grid">
            <div class="chart-wrapper">
              <h4 class="section-title">呆滞物料分类分布</h4>
              <ChartWrapper
                type="pie"
                :data="deadStockChartData"
                :loading="deadStockLoading"
                height="240"
                @retry="loadDeadStockData"
              />
            </div>

            <div class="table-wrapper">
              <h4 class="section-title">呆滞物料明细</h4>
              <DataTable
                :items="deadStockItems"
                :columns="deadStockColumns"
                :loading="deadStockLoading"
                :pagination="true"
                :total="deadStockItems.length"
                v-model:page="deadStockPage"
                :page-size="8"
              />
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'unusual'" class="unusual-content">
          <div class="unusual-header">
            <div class="stats-mini">
              <div class="stat-mini">
                <span class="mini-label">未处理</span>
                <span class="mini-value danger">{{ unusualStats.pending }}</span>
              </div>
              <div class="stat-mini">
                <span class="mini-label">已处理</span>
                <span class="mini-value success">{{ unusualStats.handled }}</span>
              </div>
            </div>
            <select v-model="unusualFilter" class="filter-select">
              <option value="all">全部类型</option>
              <option value="HIGH_LOSS">高损耗</option>
              <option value="FREQUENT_PICKUP">频繁领料</option>
              <option value="OVER_REQUEST">超额申请</option>
            </select>
          </div>

          <div class="unusual-list">
            <div 
              v-for="record in unusualRecords" 
              :key="record.id"
              class="unusual-card"
              :class="{ 'card-handled': record.isHandled }"
            >
              <div class="card-left">
                <div class="unusual-icon" :class="getUnusualIconClass(record.type)">
                  <svg v-if="record.type === 'HIGH_LOSS'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                  </svg>
                  <svg v-else-if="record.type === 'FREQUENT_PICKUP'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 8h1a4 4 0 010 8h-1" />
                    <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
                    <line x1="6" y1="1" x2="6" y2="4" />
                    <line x1="10" y1="1" x2="10" y2="4" />
                    <line x1="14" y1="1" x2="14" y2="4" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
              </div>
              <div class="card-center">
                <div class="card-header-row">
                  <h4 class="card-title">{{ record.description }}</h4>
                  <StatusBadge 
                    v-if="!record.isHandled" 
                    status="PENDING_APPROVAL"
                    status-type="pickup"
                  />
                  <span v-else class="handled-tag">已处理</span>
                </div>
                <div class="card-meta">
                  <span class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {{ formatDateTime(record.createdAt) }}
                  </span>
                  <span v-if="record.operator" class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    {{ record.operator.name }}
                  </span>
                  <span v-if="record.material" class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                      <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                    {{ record.material.name }}
                  </span>
                </div>
                <div v-if="record.data" class="card-data">
                  <template v-if="record.data.lossRate !== undefined">
                    <span class="data-item">
                      <span class="data-label">损耗率:</span>
                      <span class="data-value danger">{{ record.data.lossRate }}%</span>
                    </span>
                  </template>
                  <template v-if="record.data.frequency !== undefined">
                    <span class="data-item">
                      <span class="data-label">领料次数:</span>
                      <span class="data-value">{{ record.data.frequency }} 次</span>
                    </span>
                  </template>
                  <template v-if="record.data.overQty !== undefined">
                    <span class="data-item">
                      <span class="data-label">超额数量:</span>
                      <span class="data-value">{{ record.data.overQty }}</span>
                    </span>
                  </template>
                </div>
                <div v-if="record.handleNote" class="card-handle-note">
                  <span class="note-label">处理记录:</span>
                  <span class="note-content">{{ record.handleNote }}</span>
                </div>
              </div>
              <div class="card-right">
                <button 
                  v-if="!record.isHandled"
                  class="handle-btn"
                  @click="handleUnusualRecord(record)"
                >
                  处理
                </button>
              </div>
            </div>
          </div>

          <div v-if="unusualRecords.length === 0 && !unusualLoading" class="empty-unusual">
            <AppEmpty title="暂无异常记录" description="当前时间段内没有异常行为记录" />
          </div>
        </div>
      </div>
    </div>

    <div v-if="showMaterialDetail" class="modal-overlay" @click.self="showMaterialDetail = false">
      <div class="modal-content large">
        <div class="modal-header">
          <h2 class="modal-title">{{ selectedMaterial?.materialName }} - 损耗详情</h2>
          <button class="modal-close" @click="showMaterialDetail = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="detail-stats">
            <div class="detail-stat">
              <span class="stat-desc">总申请数量</span>
              <span class="stat-num">{{ selectedMaterial?.totalRequested }}</span>
            </div>
            <div class="detail-stat">
              <span class="stat-desc">实际发放</span>
              <span class="stat-num">{{ selectedMaterial?.totalIssued }}</span>
            </div>
            <div class="detail-stat">
              <span class="stat-desc">退回数量</span>
              <span class="stat-num">{{ selectedMaterial?.totalReturned }}</span>
            </div>
            <div class="detail-stat" :class="{ 'stat-warning': selectedMaterial?.lossRate > 10 }">
              <span class="stat-desc">损耗率</span>
              <span class="stat-num">{{ selectedMaterial?.lossRate }}%</span>
            </div>
          </div>
          
          <div class="detail-chart">
            <h4 class="chart-subtitle">月度损耗趋势</h4>
            <ChartWrapper
              type="bar"
              :data="materialDetailChartData"
              :loading="false"
              height="200"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-if="showHandleModal" class="modal-overlay" @click.self="showHandleModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title">处理异常记录</h2>
          <button class="modal-close" @click="showHandleModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">处理备注 <span class="required">*</span></label>
            <textarea 
              v-model="handleNote"
              class="form-textarea"
              placeholder="请输入处理说明..."
              rows="4"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="showHandleModal = false">
            取消
          </button>
          <button 
            class="btn-confirm"
            :disabled="!handleNote.trim()"
            @click="confirmHandle"
          >
            确认处理
          </button>
        </div>
      </div>
    </div>

    <div v-if="toast.show" class="toast" :class="toast.type">
      <div class="toast-icon">
        <svg v-if="toast.type === 'success'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12l3 3 5-5" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M15 9l-6 6M9 9l6 6" />
        </svg>
      </div>
      <div class="toast-content">
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MaterialLossAnalysis, EmployeeLossAnalysis } from '~/app/types'
import dayjs from 'dayjs'

const analytics = useAnalytics()

const startDate = ref(dayjs().subtract(30, 'day').format('YYYY-MM-DD'))
const endDate = ref(dayjs().format('YYYY-MM-DD'))
const activeRange = ref('近30天')

const quickRanges = [
  { label: '今天', getValue: () => ({ start: dayjs().format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }) },
  { label: '近7天', getValue: () => ({ start: dayjs().subtract(7, 'day').format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }) },
  { label: '近30天', getValue: () => ({ start: dayjs().subtract(30, 'day').format('YYYY-MM-DD'), end: dayjs().format('YYYY-MM-DD') }) },
  { label: '本月', getValue: () => ({ start: dayjs().startOf('month').format('YYYY-MM-DD'), end: dayjs().endOf('month').format('YYYY-MM-DD') }) },
  { label: '上月', getValue: () => ({ start: dayjs().subtract(1, 'month').startOf('month').format('YYYY-MM-DD'), end: dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD') }) }
]

const tabs = [
  { key: 'material', label: '物料损耗分析', badge: computed(() => analytics.materialLossData.value.length), badgeClass: 'primary' },
  { key: 'employee', label: '员工维度分析', badge: computed(() => analytics.employeeLossData.value.length), badgeClass: 'info' },
  { key: 'deadstock', label: '呆滞料看板', badgeClass: 'warning' },
  { key: 'unusual', label: '异常行为标记', badge: computed(() => unusualStats.value.total), badgeClass: 'danger' }
]
const activeTab = ref('material')

const lossChartType = ref<'line' | 'bar'>('line')
const materialSearch = ref('')
const lossFilter = ref('all')
const departmentFilter = ref('all')
const unusualFilter = ref('all')

const materialPage = ref(1)
const employeePage = ref(1)
const deadStockPage = ref(1)

const materialLossLoading = ref(false)
const employeeLossLoading = ref(false)
const deadStockLoading = ref(false)
const unusualLoading = ref(false)

const showMaterialDetail = ref(false)
const selectedMaterial = ref<MaterialLossAnalysis | null>(null)

const showHandleModal = ref(false)
const selectedUnusualRecord = ref<any>(null)
const handleNote = ref('')

const deadStockItems = ref<any[]>([])
const deadStockSummary = ref({
  totalItems: 0,
  totalStock: 0,
  totalValue: 0,
  categories: [] as any[]
})

const unusualRecords = ref<any[]>([])
const unusualStats = ref({
  total: 0,
  pending: 0,
  handled: 0
})

const toast = ref({
  show: false,
  message: '',
  type: 'success' as 'success' | 'error'
})

const departments = computed(() => {
  return [...new Set(analytics.employeeLossData.value.map(e => e.department))]
})

const totalPickups = computed(() => {
  return analytics.employeeLossData.value.reduce((sum, e) => sum + e.totalPickups, 0)
})

const averageLossRate = computed(() => {
  if (analytics.materialLossData.value.length === 0) return '0.00'
  const total = analytics.materialLossData.value.reduce((sum, m) => sum + m.lossRate, 0)
  return (total / analytics.materialLossData.value.length).toFixed(2)
})

const unusualCount = computed(() => unusualStats.value.pending)

const deadStockCount = computed(() => deadStockSummary.value.totalItems)

const filteredMaterialLossData = computed(() => {
  let data = analytics.materialLossData.value
  
  if (materialSearch.value) {
    const search = materialSearch.value.toLowerCase()
    data = data.filter(m => 
      m.materialName.toLowerCase().includes(search) ||
      m.materialId.toLowerCase().includes(search) ||
      m.category.toLowerCase().includes(search)
    )
  }
  
  if (lossFilter.value === 'high') {
    data = data.filter(m => m.lossRate > 15)
  } else if (lossFilter.value === 'medium') {
    data = data.filter(m => m.lossRate >= 5 && m.lossRate <= 15)
  } else if (lossFilter.value === 'low') {
    data = data.filter(m => m.lossRate < 5)
  }
  
  return data
})

const filteredEmployeeLossData = computed(() => {
  let data = analytics.employeeLossData.value
  
  if (departmentFilter.value !== 'all') {
    data = data.filter(e => e.department === departmentFilter.value)
  }
  
  return data
})

const materialColumns = ref([
  {
    key: 'materialName',
    title: '物料名称',
    width: '200px',
    sortable: true
  },
  {
    key: 'category',
    title: '分类',
    width: '120px'
  },
  {
    key: 'totalRequested',
    title: '申请数量',
    width: '100px',
    sortable: true
  },
  {
    key: 'totalIssued',
    title: '发放数量',
    width: '100px',
    sortable: true
  },
  {
    key: 'totalReturned',
    title: '退回数量',
    width: '100px'
  },
  {
    key: 'lossQty',
    title: '损耗数量',
    width: '100px',
    sortable: true
  },
  {
    key: 'lossRate',
    title: '损耗率',
    width: '100px',
    sortable: true,
    formatter: (val: number) => `${val}%`,
    render: (item: any) => {
      const color = item.lossRate > 15 ? '#ef4444' : item.lossRate > 5 ? '#f59e0b' : '#10b981'
      return h('span', { style: { color, fontWeight: '600' } }, `${item.lossRate}%`)
    }
  }
])

const employeeColumns = ref([
  {
    key: 'employeeName',
    title: '员工姓名',
    width: '120px',
    sortable: true
  },
  {
    key: 'department',
    title: '部门',
    width: '120px',
    sortable: true
  },
  {
    key: 'totalPickups',
    title: '领料次数',
    width: '100px',
    sortable: true
  },
  {
    key: 'totalLossRate',
    title: '平均损耗率',
    width: '120px',
    sortable: true,
    formatter: (val: number) => `${val}%`,
    render: (item: any) => {
      const color = item.totalLossRate > 15 ? '#ef4444' : item.totalLossRate > 5 ? '#f59e0b' : '#10b981'
      return h('span', { style: { color, fontWeight: '600' } }, `${item.totalLossRate}%`)
    }
  },
  {
    key: 'unusualCount',
    title: '异常记录',
    width: '100px',
    sortable: true,
    render: (item: any) => {
      if (item.unusualCount > 0) {
        return h('span', { 
          style: { 
            color: '#ef4444', 
            background: '#fef2f2',
            padding: '0.125rem 0.5rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: '600'
          } 
        }, item.unusualCount)
      }
      return h('span', { style: { color: '#64748b' } }, '0')
    }
  }
])

const deadStockColumns = ref([
  {
    key: 'name',
    title: '物料名称',
    width: '180px'
  },
  {
    key: 'materialCode',
    title: '物料编码',
    width: '120px'
  },
  {
    key: 'category',
    title: '分类',
    width: '100px'
  },
  {
    key: 'stock',
    title: '库存数量',
    width: '100px',
    sortable: true
  },
  {
    key: 'daysSinceUse',
    title: '未使用天数',
    width: '100px',
    sortable: true,
    render: (item: any) => {
      return h('span', { 
        style: { 
          color: item.daysSinceUse > 180 ? '#ef4444' : '#f59e0b',
          fontWeight: '500'
        } 
      }, `${item.daysSinceUse} 天`)
    }
  }
])

const lossChartData = computed(() => {
  const data = analytics.materialLossData.value
  if (data.length === 0) {
    return {
      labels: [],
      datasets: []
    }
  }

  const top10 = data.slice(0, 10)
  
  return {
    labels: top10.map(m => m.materialName.length > 8 ? m.materialName.substring(0, 8) + '...' : m.materialName),
    datasets: [
      {
        label: '损耗率 (%)',
        data: top10.map(m => m.lossRate),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: lossChartType.value === 'line',
        tension: 0.4
      },
      {
        label: '损耗数量',
        data: top10.map(m => m.lossQty),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: false,
        tension: 0.4,
        yAxisID: 'y1'
      }
    ]
  }
})

const lossDistributionData = computed(() => {
  const data = analytics.materialLossData.value
  if (data.length === 0) {
    return {
      labels: [],
      datasets: []
    }
  }

  const low = data.filter(m => m.lossRate < 5).length
  const medium = data.filter(m => m.lossRate >= 5 && m.lossRate <= 15).length
  const high = data.filter(m => m.lossRate > 15).length

  return {
    labels: ['低损耗 (<5%)', '中损耗 (5%-15%)', '高损耗 (>15%)'],
    datasets: [
      {
        data: [low, medium, high],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 0
      }
    ]
  }
})

const deadStockChartData = computed(() => {
  const categories = deadStockSummary.value.categories || []
  if (categories.length === 0) {
    return {
      labels: [],
      datasets: []
    }
  }

  return {
    labels: categories.map(c => c.category),
    datasets: [
      {
        data: categories.map(c => c.stockValue),
        backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
        borderWidth: 0
      }
    ]
  }
})

const materialDetailChartData = computed(() => {
  return {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
    datasets: [
      {
        label: '损耗率 (%)',
        data: [3.2, 5.8, 12.4, 8.1, selectedMaterial.value?.lossRate || 0, 0],
        backgroundColor: 'rgba(245, 158, 11, 0.8)',
        borderColor: '#f59e0b',
        borderWidth: 2
      }
    ]
  }
})

const formatDateTime = (date: string | Date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

const selectQuickRange = (range: typeof quickRanges[0]) => {
  activeRange.value = range.label
  const dates = range.getValue()
  startDate.value = dates.start
  endDate.value = dates.end
  loadAllData()
}

const customDateRange = () => {
  activeRange.value = ''
  loadAllData()
}

const refreshData = () => {
  loadAllData()
  showToast('数据已刷新', 'success')
}

const loadMaterialLossData = async () => {
  materialLossLoading.value = true
  await analytics.getMaterialLossAnalysis({
    startDate: startDate.value,
    endDate: endDate.value
  })
  materialLossLoading.value = false
}

const loadEmployeeLossData = async () => {
  employeeLossLoading.value = true
  await analytics.getEmployeeLossAnalysis({
    startDate: startDate.value,
    endDate: endDate.value
  })
  employeeLossLoading.value = false
}

const loadDeadStockData = async () => {
  deadStockLoading.value = true
  
  try {
    const result = await analytics.getDeadStockAnalysis({ daysOverdue: 90 })
    if (result.success && result.data) {
      deadStockItems.value = result.data.items || []
      deadStockSummary.value = result.data.summary || {
        totalItems: 0,
        totalStock: 0,
        totalValue: 0,
        categories: []
      }
    }
  } catch (e) {
    console.error('Failed to load dead stock data:', e)
  }
  
  deadStockLoading.value = false
}

const loadUnusualData = async () => {
  unusualLoading.value = true
  
  const mockRecords: any[] = [
    {
      id: '1',
      type: 'HIGH_LOSS',
      description: '物料损耗率超过20%',
      materialId: 'mat-1',
      operatorId: 'emp-1',
      data: { lossRate: 23.5, threshold: 15 },
      isHandled: false,
      createdAt: new Date().toISOString(),
      material: { id: 'mat-1', name: '模具钢A3' },
      operator: { id: 'emp-1', name: '张三', department: '生产部' }
    },
    {
      id: '2',
      type: 'FREQUENT_PICKUP',
      description: '单日领料超过5次',
      operatorId: 'emp-2',
      data: { frequency: 7, period: '2026-04-28' },
      isHandled: false,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      operator: { id: 'emp-2', name: '李四', department: '生产部' }
    },
    {
      id: '3',
      type: 'OVER_REQUEST',
      description: '申请数量超过BOM定额30%',
      materialId: 'mat-2',
      operatorId: 'emp-3',
      data: { overQty: 15, bomQty: 50, requestedQty: 65 },
      isHandled: true,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      material: { id: 'mat-2', name: '不锈钢304' },
      operator: { id: 'emp-3', name: '王五', department: '加工部' },
      handleNote: '已确认是补料需求，正常放行',
      handledAt: new Date().toISOString()
    }
  ]
  
  unusualRecords.value = mockRecords
  unusualStats.value = {
    total: mockRecords.length,
    pending: mockRecords.filter(r => !r.isHandled).length,
    handled: mockRecords.filter(r => r.isHandled).length
  }
  
  unusualLoading.value = false
}

const loadAllData = () => {
  loadMaterialLossData()
  loadEmployeeLossData()
  loadDeadStockData()
  loadUnusualData()
}

const updateLossChart = () => {}

const selectMaterial = (material: MaterialLossAnalysis) => {}

const selectEmployee = (employee: EmployeeLossAnalysis) => {}

const viewMaterialDetail = (material: MaterialLossAnalysis) => {
  selectedMaterial.value = material
  showMaterialDetail.value = true
}

const getUnusualIconClass = (type: string) => {
  switch (type) {
    case 'HIGH_LOSS': return 'danger'
    case 'FREQUENT_PICKUP': return 'warning'
    case 'OVER_REQUEST': return 'info'
    default: return ''
  }
}

const handleUnusualRecord = (record: any) => {
  selectedUnusualRecord.value = record
  handleNote.value = ''
  showHandleModal.value = true
}

const confirmHandle = () => {
  if (!selectedUnusualRecord.value) return
  
  const record = unusualRecords.value.find(r => r.id === selectedUnusualRecord.value.id)
  if (record) {
    record.isHandled = true
    record.handleNote = handleNote.value
    record.handledAt = new Date().toISOString()
    
    unusualStats.value.pending--
    unusualStats.value.handled++
  }
  
  showHandleModal.value = false
  selectedUnusualRecord.value = null
  handleNote.value = ''
  showToast('已标记为已处理', 'success')
}

onMounted(() => {
  loadAllData()
})
</script>

<style scoped>
.analytics-page {
  max-width: 1600px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 1.5rem;
}

.header-info h1 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
}

.header-info p {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
}

.filter-left {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.filter-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: #64748b;
}

.date-range-selector {
  display: flex;
  gap: 0.25rem;
}

.range-btn {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 0.375rem;
  font-size: 0.8125rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s ease;
}

.range-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.range-btn-active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #2563eb;
  font-weight: 500;
}

.filter-input,
.filter-select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: #fff;
  min-width: 120px;
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: #2563eb;
}

.btn-refresh {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-refresh:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.btn-refresh svg {
  width: 1rem;
  height: 1rem;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
}

.stat-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.primary {
  background: #eff6ff;
  color: #2563eb;
}

.stat-icon.success {
  background: #ecfdf5;
  color: #10b981;
}

.stat-icon.warning {
  background: #fffbeb;
  color: #f59e0b;
}

.stat-icon.danger {
  background: #fef2f2;
  color: #ef4444;
}

.stat-icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  font-size: 0.8125rem;
  color: #64748b;
}

.charts-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.chart-card {
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.chart-card.large {
  grid-column: span 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.chart-type-select {
  padding: 0.375rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.8125rem;
  background: #fff;
}

.tabs-section {
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.tabs-nav {
  display: flex;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 1rem;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.875rem 1.25rem;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  font-size: 0.875rem;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s ease;
}

.tab-btn:hover {
  color: #334155;
}

.tab-btn-active {
  color: #2563eb;
  border-bottom-color: #2563eb;
}

.tab-badge {
  padding: 0.125rem 0.5rem;
  font-size: 0.6875rem;
  font-weight: 600;
  border-radius: 9999px;
}

.tab-badge.primary {
  background: #eff6ff;
  color: #2563eb;
}

.tab-badge.info {
  background: #f0f9ff;
  color: #0284c7;
}

.tab-badge.warning {
  background: #fffbeb;
  color: #d97706;
}

.tab-badge.danger {
  background: #fef2f2;
  color: #dc2626;
}

.tab-content {
  padding: 1rem;
}

.table-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.search-wrapper {
  position: relative;
  flex: 1;
  max-width: 300px;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1rem;
  height: 1rem;
  color: #94a3b8;
}

.search-input {
  width: 100%;
  padding: 0.625rem 1rem 0.625rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: #fff;
}

.search-input:focus {
  outline: none;
  border-color: #2563eb;
}

.detail-btn {
  padding: 0.25rem 0.75rem;
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  color: #475569;
  cursor: pointer;
}

.detail-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.deadstock-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.summary-card {
  padding: 1rem 1.25rem;
  background: #f8fafc;
  border-radius: 0.5rem;
  border-left: 3px solid #2563eb;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.summary-card.warning {
  border-left-color: #f59e0b;
}

.summary-label {
  font-size: 0.8125rem;
  color: #64748b;
}

.summary-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}

.summary-value.large {
  font-size: 1.5rem;
}

.deadstock-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
}

.chart-wrapper,
.table-wrapper {
  background: #f8fafc;
  border-radius: 0.5rem;
  padding: 1rem;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  margin: 0 0 0.75rem 0;
}

.unusual-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.unusual-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stats-mini {
  display: flex;
  gap: 1.5rem;
}

.stat-mini {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.mini-label {
  font-size: 0.75rem;
  color: #64748b;
}

.mini-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}

.mini-value.danger {
  color: #ef4444;
}

.mini-value.success {
  color: #10b981;
}

.unusual-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.unusual-card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  transition: all 0.15s ease;
}

.unusual-card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-handled {
  opacity: 0.7;
}

.card-left {
  flex-shrink: 0;
}

.unusual-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.unusual-icon.danger {
  background: #fef2f2;
  color: #ef4444;
}

.unusual-icon.warning {
  background: #fffbeb;
  color: #f59e0b;
}

.unusual-icon.info {
  background: #eff6ff;
  color: #2563eb;
}

.unusual-icon svg {
  width: 1.25rem;
  height: 1.25rem;
}

.card-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card-header-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.card-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.handled-tag {
  padding: 0.125rem 0.5rem;
  font-size: 0.6875rem;
  font-weight: 600;
  border-radius: 9999px;
  background: #ecfdf5;
  color: #059669;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: #64748b;
}

.meta-item svg {
  width: 0.875rem;
  height: 0.875rem;
}

.card-data {
  display: flex;
  gap: 1rem;
}

.data-item {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  font-size: 0.8125rem;
}

.data-label {
  color: #64748b;
}

.data-value {
  font-weight: 600;
  color: #1e293b;
}

.data-value.danger {
  color: #ef4444;
}

.card-handle-note {
  display: flex;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem;
  background: #f0fdf4;
  border-radius: 0.25rem;
  font-size: 0.75rem;
}

.note-label {
  color: #059669;
  font-weight: 500;
}

.note-content {
  color: #047857;
}

.card-right {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.handle-btn {
  padding: 0.5rem 1rem;
  background: #2563eb;
  border: none;
  border-radius: 0.375rem;
  color: #fff;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.handle-btn:hover {
  background: #1d4ed8;
}

.empty-unusual {
  padding: 2rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  border-radius: 0.75rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-content.large {
  max-width: 700px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.modal-close {
  width: 2rem;
  height: 2rem;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
}

.modal-close:hover {
  background: #f1f5f9;
  color: #334155;
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.detail-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.detail-stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.875rem;
  background: #f8fafc;
  border-radius: 0.5rem;
  text-align: center;
}

.detail-stat.stat-warning {
  background: #fffbeb;
}

.stat-desc {
  font-size: 0.75rem;
  color: #64748b;
}

.stat-num {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}

.detail-chart {
  background: #f8fafc;
  border-radius: 0.5rem;
  padding: 1rem;
}

.chart-subtitle {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  margin: 0 0 0.75rem 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}

.required {
  color: #ef4444;
}

.form-textarea {
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: #fff;
  resize: vertical;
  font-family: inherit;
  min-height: 100px;
}

.form-textarea:focus {
  outline: none;
  border-color: #2563eb;
}

.btn-cancel {
  padding: 0.625rem 1.25rem;
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 0.375rem;
  color: #475569;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-cancel:hover {
  background: #f8fafc;
}

.btn-confirm {
  padding: 0.625rem 1.25rem;
  border: none;
  background: #2563eb;
  border-radius: 0.375rem;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.btn-confirm:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toast {
  position: fixed;
  top: 1.5rem;
  right: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 2000;
  animation: slideIn 0.3s ease;
}

.toast.success {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
}

.toast.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.toast-icon {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.toast-icon svg {
  width: 100%;
  height: 100%;
}

.toast-message {
  font-size: 0.875rem;
  font-weight: 500;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
