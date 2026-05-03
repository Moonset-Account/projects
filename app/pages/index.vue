<template>
  <div class="roast-batch-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">烘焙批次管理</h1>
        <p class="page-subtitle">追踪每批豆子的烘焙曲线、失重率和关键节点</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="refreshData">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C15.5376 3 18.6566 5.06809 20.2 8.00021" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M21 3V8H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          刷新
        </button>
        <button class="btn btn-primary" @click="showCreateModal = true">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          新建批次
        </button>
      </div>
    </div>

    <div v-if="loading" class="state-wrapper">
      <LoadingState message="加载批次数据中..." />
    </div>

    <div v-else-if="error" class="state-wrapper">
      <ErrorState :description="error">
        <template #action>
          <button class="btn btn-primary" @click="refreshData">重试</button>
        </template>
      </ErrorState>
    </div>

    <div v-else-if="batches.length === 0" class="state-wrapper">
      <EmptyState 
        title="暂无烘焙批次"
        description="创建您的第一个烘焙批次开始记录"
      >
        <template #action>
          <button class="btn btn-primary" @click="showCreateModal = true">新建批次</button>
        </template>
      </EmptyState>
    </div>

    <template v-else>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon purple">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 11H5M19 11C20.1046 11 21 11.8954 21 13V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V13C3 11.8954 3.89543 11 5 11M19 11V9C19 7.89543 18.1046 7 17 7M5 11V9C5 7.89543 5.89543 7 7 7M7 7V5C7 3.89543 7.89543 3 9 3H15C16.1046 3 17 3.89543 17 5V7M7 7H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ batches.length }}</span>
            <span class="stat-label">总批次</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon success">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 12L11 14L15 10M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ avgWeightLoss }}%</span>
            <span class="stat-label">平均失重率</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon info">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13 7H7V5H13V7ZM13 11H7V9H13V11ZM13 15H7V13H13V15ZM17 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V7L17 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ avgRoastTime }}</span>
            <span class="stat-label">平均烘焙时间</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon warning">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ cuppingCount }}</span>
            <span class="stat-label">已杯测批次</span>
          </div>
        </div>
      </div>

      <div class="main-content-grid">
        <div class="content-left">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">烘焙批次列表</h2>
              <div class="card-actions">
                <div class="search-box">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11 6C13.7614 6 16 8.23858 16 11M16.6588 16.6549L21 21M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <input 
                    type="text" 
                    v-model="searchQuery" 
                    placeholder="搜索批次..."
                    class="search-input"
                  />
                </div>
              </div>
            </div>

            <div class="batch-list">
              <div 
                v-for="batch in filteredBatches" 
                :key="batch.id"
                class="batch-item"
                :class="{ active: selectedBatch?.id === batch.id }"
                @click="selectBatch(batch)"
              >
                <div class="batch-main">
                  <div class="batch-header">
                    <span class="batch-number">{{ batch.batchNumber }}</span>
                    <span 
                      class="badge"
                      :class="getRoastLevelBadge(batch)"
                    >
                      {{ getRoastLevel(batch) }}
                    </span>
                  </div>
                  <div class="batch-bean">
                    <span class="bean-name">{{ batch.bean?.name || '未知豆种' }}</span>
                    <span class="bean-origin">{{ batch.bean?.origin }}</span>
                  </div>
                  <div class="batch-meta">
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      {{ formatDate(batch.roastDate) }}
                    </span>
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      {{ batch.roasterName || '未记录' }}
                    </span>
                  </div>
                </div>
                <div class="batch-stats">
                  <div class="batch-stat">
                    <span class="stat-label">失重率</span>
                    <span class="stat-value" :class="getWeightLossColor(batch.weightLossPercent)">
                      {{ batch.weightLossPercent ? batch.weightLossPercent.toFixed(1) + '%' : '-' }}
                    </span>
                  </div>
                  <div class="batch-stat">
                    <span class="stat-label">烘焙时间</span>
                    <span class="stat-value">{{ getRoastTime(batch) }}</span>
                  </div>
                  <div class="batch-stat">
                    <span class="stat-label">杯测评分</span>
                    <span class="stat-value" :class="getScoreColor(getBatchScore(batch))">
                      {{ getBatchScore(batch) || '-' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="content-right">
          <div v-if="selectedBatch" class="batch-detail">
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">{{ selectedBatch.batchNumber }}</h2>
                  <p class="card-subtitle">{{ selectedBatch.bean?.name }}</p>
                </div>
                <div class="card-actions">
                  <button 
                    class="btn btn-sm btn-secondary"
                    @click="toggleCompare"
                  >
                    {{ compareMode ? '取消对比' : '添加对比' }}
                  </button>
                </div>
              </div>

              <div class="detail-section">
                <h3 class="section-title">豆种信息</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">产地</span>
                    <span class="info-value">{{ selectedBatch.bean?.origin || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">品种</span>
                    <span class="info-value">{{ selectedBatch.bean?.variety || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">处理法</span>
                    <span class="info-value">{{ selectedBatch.bean?.process || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">海拔</span>
                    <span class="info-value">{{ selectedBatch.bean?.altitude || '-' }}</span>
                  </div>
                </div>
              </div>

              <div class="detail-section">
                <h3 class="section-title">烘焙参数</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <span class="info-label">生豆重量</span>
                    <span class="info-value">{{ selectedBatch.greenWeight }}g</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">熟豆重量</span>
                    <span class="info-value">{{ selectedBatch.roastedWeight ? selectedBatch.roastedWeight + 'g' : '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">失重率</span>
                    <span class="info-value" :class="getWeightLossColor(selectedBatch.weightLossPercent)">
                      {{ selectedBatch.weightLossPercent ? selectedBatch.weightLossPercent.toFixed(1) + '%' : '-' }}
                    </span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">环境温度</span>
                    <span class="info-value">{{ selectedBatch.ambientTemp ? selectedBatch.ambientTemp + '°C' : '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">湿度</span>
                    <span class="info-value">{{ selectedBatch.humidity ? selectedBatch.humidity + '%' : '-' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">烘焙师</span>
                    <span class="info-value">{{ selectedBatch.roasterName || '-' }}</span>
                  </div>
                </div>
              </div>

              <div v-if="selectedBatch.keyNodes && selectedBatch.keyNodes.length > 0" class="detail-section">
                <h3 class="section-title">关键节点</h3>
                <div class="key-nodes">
                  <div 
                    v-for="node in selectedBatch.keyNodes" 
                    :key="node.id"
                    class="key-node"
                  >
                    <div class="node-marker" :class="getNodeTypeClass(node.nodeType)"></div>
                    <div class="node-info">
                      <span class="node-type">{{ getNodeLabel(node.nodeType) }}</span>
                      <span class="node-time">{{ formatTime(node.timeSeconds) }}</span>
                    </div>
                    <span class="node-temp">{{ node.temperature }}°C</span>
                  </div>
                </div>
              </div>

              <div v-if="selectedBatch.notes" class="detail-section">
                <h3 class="section-title">批次备注</h3>
                <p class="batch-notes">{{ selectedBatch.notes }}</p>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h2 class="card-title">温度曲线</h2>
                <div class="card-actions">
                  <span class="badge badge-purple">
                    {{ compareMode ? '对比模式' : '单批次' }}
                  </span>
                </div>
              </div>
              <div class="chart-container">
                <div ref="chartRef" class="chart"></div>
              </div>
            </div>
          </div>

          <div v-else class="card empty-detail">
            <div class="empty-detail-content">
              <div class="empty-icon-large">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 11H5M19 11C20.1046 11 21 11.8954 21 13V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V13C3 11.8954 3.89543 11 5 11M19 11V9C19 7.89543 18.1046 7 17 7M5 11V9C5 7.89543 5.89543 7 7 7M7 7V5C7 3.89543 7.89543 3 9 3H15C16.1046 3 17 3.89543 17 5V7M7 7H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h3>选择一个批次查看详情</h3>
              <p>从左侧列表选择一个烘焙批次查看详细信息和温度曲线</p>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title">新建烘焙批次</h2>
          <button class="modal-close" @click="showCreateModal = false">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createBatch">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">批次编号 *</label>
                <input 
                  type="text" 
                  v-model="newBatch.batchNumber" 
                  class="form-input"
                  placeholder="如: ETH-2026-001"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">烘焙日期 *</label>
                <input 
                  type="date" 
                  v-model="newBatch.roastDate" 
                  class="form-input"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">豆种 *</label>
              <select v-model="newBatch.beanId" class="form-input form-select" required>
                <option value="">请选择豆种</option>
                <option v-for="bean in beans" :key="bean.id" :value="bean.id">
                  {{ bean.name }} ({{ bean.origin }})
                </option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">生豆重量 (g) *</label>
                <input 
                  type="number" 
                  v-model.number="newBatch.greenWeight" 
                  class="form-input"
                  placeholder="500"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">熟豆重量 (g)</label>
                <input 
                  type="number" 
                  v-model.number="newBatch.roastedWeight" 
                  class="form-input"
                  placeholder="410"
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">烘焙师</label>
                <input 
                  type="text" 
                  v-model="newBatch.roasterName" 
                  class="form-input"
                  placeholder="烘焙师姓名"
                />
              </div>
              <div class="form-group">
                <label class="form-label">环境温度 (°C)</label>
                <input 
                  type="number" 
                  v-model.number="newBatch.ambientTemp" 
                  class="form-input"
                  placeholder="22"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">批次备注</label>
              <textarea 
                v-model="newBatch.notes" 
                class="form-input form-textarea"
                placeholder="记录烘焙过程中的观察和注意事项..."
              ></textarea>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="showCreateModal = false">取消</button>
              <button type="submit" class="btn btn-primary" :disabled="creating">
                {{ creating ? '创建中...' : '创建批次' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue'
import * as echarts from 'echarts'

interface Batch {
  id: string
  batchNumber: string
  beanId: string
  greenWeight: number
  roastedWeight?: number
  weightLossPercent?: number
  roastDate: string
  roasterName?: string
  ambientTemp?: number
  humidity?: number
  notes?: string
  bean?: {
    id: string
    name: string
    origin: string
    variety?: string
    process?: string
    altitude?: string
  }
  curvePoints?: Array<{
    id: string
    timeSeconds: number
    temperature: number
  }>
  keyNodes?: Array<{
    id: string
    nodeType: string
    timeSeconds: number
    temperature: number
    notes?: string
  }>
  cuppingScores?: Array<{
    id: string
    totalScore: number
  }>
}

interface Bean {
  id: string
  name: string
  origin: string
}

const loading = ref(true)
const error = ref('')
const batches = ref<Batch[]>([])
const beans = ref<Bean[]>([])
const selectedBatch = ref<Batch | null>(null)
const searchQuery = ref('')
const showCreateModal = ref(false)
const creating = ref(false)
const compareMode = ref(false)
const compareBatches = ref<Batch[]>([])

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const newBatch = ref({
  batchNumber: '',
  beanId: '',
  greenWeight: 500,
  roastedWeight: null as number | null,
  roastDate: new Date().toISOString().split('T')[0],
  roasterName: '',
  ambientTemp: null as number | null,
  notes: ''
})

const filteredBatches = computed(() => {
  if (!searchQuery.value) return batches.value
  const query = searchQuery.value.toLowerCase()
  return batches.value.filter(batch => 
    batch.batchNumber.toLowerCase().includes(query) ||
    batch.bean?.name.toLowerCase().includes(query) ||
    batch.bean?.origin.toLowerCase().includes(query)
  )
})

const avgWeightLoss = computed(() => {
  const validBatches = batches.value.filter(b => b.weightLossPercent !== null && b.weightLossPercent !== undefined)
  if (validBatches.length === 0) return '0.0'
  const avg = validBatches.reduce((sum, b) => sum + (b.weightLossPercent || 0), 0) / validBatches.length
  return avg.toFixed(1)
})

const avgRoastTime = computed(() => {
  const times: number[] = []
  batches.value.forEach(batch => {
    if (batch.curvePoints && batch.curvePoints.length > 0) {
      const maxTime = Math.max(...batch.curvePoints.map(p => p.timeSeconds))
      times.push(maxTime)
    }
  })
  if (times.length === 0) return '0:00'
  const avg = times.reduce((a, b) => a + b, 0) / times.length
  return formatTime(Math.round(avg))
})

const cuppingCount = computed(() => {
  return batches.value.filter(b => b.cuppingScores && b.cuppingScores.length > 0).length
})

async function fetchBatches() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await useFetch('/api/batches')
    const result = data.value as any
    if (result?.success) {
      batches.value = result.data || []
      if (batches.value.length > 0 && !selectedBatch.value) {
        selectedBatch.value = batches.value[0]
      }
    } else {
      error.value = result?.error || '加载失败'
    }
  } catch (e) {
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

async function fetchBeans() {
  try {
    const { data } = await useFetch('/api/beans')
    const result = data.value as any
    if (result?.success) {
      beans.value = result.data || []
    }
  } catch (e) {
    console.error('Failed to fetch beans:', e)
  }
}

async function refreshData() {
  await Promise.all([fetchBatches(), fetchBeans()])
}

function selectBatch(batch: Batch) {
  if (compareMode.value) {
    const index = compareBatches.value.findIndex(b => b.id === batch.id)
    if (index > -1) {
      compareBatches.value.splice(index, 1)
    } else {
      compareBatches.value.push(batch)
    }
  } else {
    selectedBatch.value = batch
  }
  nextTick(() => {
    updateChart()
  })
}

function toggleCompare() {
  compareMode.value = !compareMode.value
  if (!compareMode.value) {
    compareBatches.value = []
  } else if (selectedBatch.value) {
    compareBatches.value = [selectedBatch.value]
  }
  nextTick(() => {
    updateChart()
  })
}

async function createBatch() {
  if (!newBatch.value.batchNumber || !newBatch.value.beanId || !newBatch.value.greenWeight) {
    return
  }
  
  creating.value = true
  try {
    const response = await $fetch('/api/batches', {
      method: 'POST',
      body: {
        ...newBatch.value,
        curvePoints: generateSampleCurvePoints(),
        keyNodes: generateSampleKeyNodes()
      }
    }) as any
    
    if (response?.success) {
      showCreateModal.value = false
      newBatch.value = {
        batchNumber: '',
        beanId: '',
        greenWeight: 500,
        roastedWeight: null,
        roastDate: new Date().toISOString().split('T')[0],
        roasterName: '',
        ambientTemp: null,
        notes: ''
      }
      await fetchBatches()
    }
  } catch (e) {
    console.error('Failed to create batch:', e)
  } finally {
    creating.value = false
  }
}

function generateSampleCurvePoints() {
  const points = []
  for (let i = 0; i <= 600; i += 30) {
    let temp = 25 + (i / 600) * 220
    if (i > 420) {
      temp = 238 + ((i - 420) / 180) * 10
    }
    points.push({
      timeSeconds: i,
      temperature: Math.round(temp)
    })
  }
  return points
}

function generateSampleKeyNodes() {
  return [
    { nodeType: 'first_crack_start', timeSeconds: 420, temperature: 238, notes: '一爆开始' },
    { nodeType: 'first_crack_end', timeSeconds: 480, temperature: 245, notes: '一爆结束' },
    { nodeType: 'drop', timeSeconds: 600, temperature: 248, notes: '出炉' }
  ]
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function getRoastTime(batch: Batch) {
  if (!batch.curvePoints || batch.curvePoints.length === 0) return '-'
  const maxTime = Math.max(...batch.curvePoints.map(p => p.timeSeconds))
  return formatTime(maxTime)
}

function getRoastLevel(batch: Batch) {
  const dropNode = batch.keyNodes?.find(n => n.nodeType === 'drop')
  if (!dropNode) return '未知'
  if (dropNode.temperature < 235) return '极浅'
  if (dropNode.temperature < 245) return '浅中'
  if (dropNode.temperature < 255) return '中深'
  return '深'
}

function getRoastLevelBadge(batch: Batch) {
  const level = getRoastLevel(batch)
  switch (level) {
    case '极浅':
    case '浅中':
      return 'badge-info'
    case '中深':
      return 'badge-warning'
    case '深':
      return 'badge-danger'
    default:
      return 'badge-purple'
  }
}

function getWeightLossColor(percent?: number) {
  if (!percent) return ''
  if (percent < 12) return 'text-info'
  if (percent < 18) return 'text-success'
  if (percent < 22) return 'text-warning'
  return 'text-danger'
}

function getScoreColor(score?: number) {
  if (!score) return ''
  if (score >= 90) return 'text-success'
  if (score >= 85) return 'text-warning'
  return 'text-danger'
}

function getBatchScore(batch: Batch) {
  if (!batch.cuppingScores || batch.cuppingScores.length === 0) return null
  return batch.cuppingScores[0].totalScore
}

function getNodeTypeClass(nodeType: string) {
  const map: Record<string, string> = {
    'first_crack_start': 'first-crack',
    'first_crack_end': 'first-crack',
    'second_crack_start': 'second-crack',
    'second_crack_end': 'second-crack',
    'drop': 'drop'
  }
  return map[nodeType] || ''
}

function getNodeLabel(nodeType: string) {
  const map: Record<string, string> = {
    'first_crack_start': '一爆开始',
    'first_crack_end': '一爆结束',
    'second_crack_start': '二爆开始',
    'second_crack_end': '二爆结束',
    'drop': '出炉'
  }
  return map[nodeType] || nodeType
}

function updateChart() {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  
  const batchesToShow = compareMode.value && compareBatches.value.length > 0 
    ? compareBatches.value 
    : selectedBatch.value ? [selectedBatch.value] : []
  
  const colors = ['#8b5cf6', '#10b981', '#f59e0b', '#3b82f6', '#ef4444']
  
  const series = batchesToShow.map((batch, index) => {
    const data = batch.curvePoints?.map(p => [p.timeSeconds, p.temperature]) || []
    return {
      name: batch.batchNumber,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: {
        color: colors[index % colors.length],
        width: 2
      },
      data
    }
  })
  
  const options: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#1a1a25',
      borderColor: '#2a2a35',
      textStyle: {
        color: '#f5f5f7'
      },
      formatter: (params: any) => {
        let result = `<div style="margin-bottom: 8px;">时间: ${formatTime(params[0].value[0])}</div>`
        params.forEach((p: any) => {
          result += `<div>${p.marker} ${p.seriesName}: ${p.value[1]}°C</div>`
        })
        return result
      }
    },
    legend: {
      data: batchesToShow.map(b => b.batchNumber),
      textStyle: {
        color: '#a0a0b0'
      },
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '时间 (分:秒)',
      nameTextStyle: {
        color: '#6b6b7a'
      },
      axisLabel: {
        color: '#6b6b7a',
        formatter: (value: number) => formatTime(value)
      },
      axisLine: {
        lineStyle: {
          color: '#2a2a35'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#1a1a25'
        }
      }
    },
    yAxis: {
      type: 'value',
      name: '温度 (°C)',
      nameTextStyle: {
        color: '#6b6b7a'
      },
      axisLabel: {
        color: '#6b6b7a'
      },
      axisLine: {
        lineStyle: {
          color: '#2a2a35'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#1a1a25'
        }
      },
      min: 20,
      max: 260
    },
    series
  }
  
  chartInstance.setOption(options)
}

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  refreshData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})

watch(() => selectedBatch.value, () => {
  nextTick(() => {
    if (!compareMode.value) {
      updateChart()
    }
  })
})
</script>

<style scoped>
.roast-batch-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
}

.header-left {
  flex: 1;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
}

.page-subtitle {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.state-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
}

.stat-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon svg {
  width: 1.25rem;
  height: 1.25rem;
}

.stat-icon.purple {
  background: rgba(139, 92, 246, 0.15);
  color: var(--accent-primary);
}

.stat-icon.success {
  background: rgba(16, 185, 129, 0.15);
  color: var(--success);
}

.stat-icon.info {
  background: rgba(59, 130, 246, 0.15);
  color: var(--info);
}

.stat-icon.warning {
  background: rgba(245, 158, 11, 0.15);
  color: var(--warning);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.main-content-grid {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 1.5rem;
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.card-subtitle {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-box svg {
  position: absolute;
  left: 0.75rem;
  width: 1rem;
  height: 1rem;
  color: var(--text-muted);
}

.search-input {
  padding-left: 2.25rem !important;
  width: 200px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 0.5rem 0.75rem;
  color: var(--text-primary);
  font-size: 0.875rem;
  transition: all var(--transition-fast);
}

.search-input:focus {
  outline: none;
  border-color: var(--accent-primary);
}

.batch-list {
  max-height: 600px;
  overflow-y: auto;
}

.batch-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.batch-item:hover {
  background: var(--bg-tertiary);
}

.batch-item.active {
  background: rgba(139, 92, 246, 0.1);
  border-left: 3px solid var(--accent-primary);
}

.batch-item:last-child {
  border-bottom: none;
}

.batch-main {
  flex: 1;
}

.batch-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.batch-number {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
}

.batch-bean {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.bean-name {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.bean-origin {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.batch-meta {
  display: flex;
  gap: 1rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.meta-item svg {
  width: 0.875rem;
  height: 0.875rem;
}

.batch-stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.batch-stat {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.batch-stat .stat-label {
  font-size: 0.6875rem;
  color: var(--text-muted);
}

.batch-stat .stat-value {
  font-size: 0.8125rem;
  font-weight: 600;
}

.text-success {
  color: var(--success);
}

.text-warning {
  color: var(--warning);
}

.text-danger {
  color: var(--danger);
}

.text-info {
  color: var(--info);
}

.content-right {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-section {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.detail-section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.info-value {
  font-size: 0.875rem;
  color: var(--text-primary);
  font-weight: 500;
}

.key-nodes {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.key-node {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
}

.node-marker {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
}

.node-marker.first-crack {
  background: var(--info);
}

.node-marker.second-crack {
  background: var(--warning);
}

.node-marker.drop {
  background: var(--accent-primary);
}

.node-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.node-type {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-primary);
}

.node-time {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.node-temp {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.batch-notes {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.empty-detail {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-detail-content {
  text-align: center;
}

.empty-icon-large {
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  background: var(--bg-tertiary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
}

.empty-icon-large svg {
  width: 2rem;
  height: 2rem;
}

.empty-detail-content h3 {
  font-size: 1rem;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.empty-detail-content p {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.chart-container {
  padding: 1rem 1.25rem;
}

.chart {
  height: 300px;
  width: 100%;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.modal-content {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.modal-close {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  color: var(--text-muted);
  transition: all var(--transition-fast);
}

.modal-close:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.modal-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-body {
  padding: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-color);
}

@media (max-width: 1200px) {
  .main-content-grid {
    grid-template-columns: 1fr;
  }
  
  .content-right {
    order: -1;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
  }
  
  .header-actions .btn {
    flex: 1;
  }
}
</style>
