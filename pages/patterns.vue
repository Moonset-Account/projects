<template>
  <div class="min-h-screen">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-neutral-900">版型库管理</h1>
        <p class="mt-1 text-sm text-neutral-500">
          管理历史样板图纸、修改记录和面料损耗信息
        </p>
      </div>
      
      <div class="mb-6">
        <CustomerSelector
          :customers="customers"
          :selected-id="selectedCustomerId"
          :is-loading="customersPending"
          @select="handleCustomerSelect"
        />
      </div>
      
      <template v-if="selectedCustomerId">
        <div class="mb-6 flex flex-col sm:flex-row gap-4 justify-between">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="(category, key) in categoryOptions"
              :key="key"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              :class="[
                selectedCategory === key
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50'
              ]"
              @click="selectedCategory = key"
            >
              <component :is="categoryIcon(key)" class="h-4 w-4" />
              {{ category.label }}
              <span
                v-if="category.count > 0"
                class="inline-flex items-center justify-center rounded-full bg-neutral-100 px-1.5 py-0.5 text-xs"
                :class="selectedCategory === key ? 'bg-primary-500/20' : ''"
              >
                {{ category.count }}
              </span>
            </button>
          </div>
          
          <div class="flex gap-2">
            <button
              type="button"
              class="btn-secondary"
              @click="showTimeline = true"
            >
              <Clock class="h-4 w-4 mr-1.5" />
              查看时间线
            </button>
            <button type="button" class="btn-primary">
              <Plus class="h-4 w-4 mr-1.5" />
              新建版型
            </button>
          </div>
        </div>
        
        <div v-if="patternsPending" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div v-for="i in 3" :key="i" class="card overflow-hidden">
            <div class="h-40 bg-neutral-100 animate-pulse"></div>
            <div class="p-4 space-y-3">
              <div class="h-5 w-3/4 rounded bg-neutral-100 animate-pulse"></div>
              <div class="h-4 w-1/2 rounded bg-neutral-100 animate-pulse"></div>
              <div class="flex gap-1">
                <div class="h-5 w-16 rounded bg-neutral-100 animate-pulse"></div>
                <div class="h-5 w-12 rounded bg-neutral-100 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else-if="patternsError" class="card p-6">
          <BaseError
            title="加载版型数据失败"
            :message="patternsError.message"
          >
            <template #action>
              <button type="button" class="btn-primary" @click="refetchPatterns">
                重试
              </button>
            </template>
          </BaseError>
        </div>
        
        <div v-else-if="filteredPatterns.length === 0" class="card p-8">
          <BaseEmpty
            :title="selectedCategory === 'all' ? '暂无版型数据' : '该分类暂无版型'"
            description="从其他分类浏览或新建版型"
            icon="pattern"
          >
            <template #action>
              <button type="button" class="btn-primary">
                <Plus class="h-4 w-4 mr-1.5" />
                新建版型
              </button>
            </template>
          </BaseEmpty>
        </div>
        
        <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <PatternCard
            v-for="pattern in filteredPatterns"
            :key="pattern.id"
            :pattern="pattern"
            @click="openPatternDetail(pattern)"
          />
        </div>
      </template>
      
      <template v-else>
        <div class="card p-8 sm:p-12">
          <BaseEmpty
            title="选择客户开始"
            description="从上方下拉框选择客户，即可查看和管理版型数据"
            icon="user"
          />
        </div>
      </template>
    </div>
    
    <BaseDrawer
      :visible="showDetailDrawer"
      title="版型详情"
      :subtitle="selectedPattern?.name"
      @close="showDetailDrawer = false"
    >
      <div v-if="selectedPattern" class="p-6 space-y-6">
        <div class="rounded-lg bg-neutral-50 p-4">
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span
                  v-if="selectedPattern.isLatest"
                  class="badge badge-success"
                >
                  最新版
                </span>
                <span
                  class="badge"
                  :class="[
                    selectedPattern.status === 'ACTIVE' ? 'badge-primary' :
                    selectedPattern.status === 'DRAFT' ? 'badge-warning' :
                    selectedPattern.status === 'ARCHIVED' ? 'badge-secondary' :
                    'badge-danger'
                  ]"
                >
                  {{ PATTERN_STATUS_LABELS[selectedPattern.status] }}
                </span>
                <span class="badge badge-secondary">
                  v{{ selectedPattern.version }}
                </span>
              </div>
              <h3 class="text-lg font-semibold text-neutral-900">
                {{ selectedPattern.name }}
              </h3>
              <p v-if="selectedPattern.code" class="text-sm text-neutral-500 mt-1">
                编号: {{ selectedPattern.code }}
              </p>
            </div>
            
            <div class="flex gap-2">
              <button
                v-if="selectedPattern.fileUrl"
                type="button"
                class="btn-ghost px-2 py-1"
                title="预览文件"
              >
                <Eye class="h-4 w-4" />
              </button>
              <button
                type="button"
                class="btn-ghost px-2 py-1"
                title="编辑"
              >
                <Edit3 class="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div v-if="selectedPattern.description" class="mt-4">
            <p class="text-sm text-neutral-600">{{ selectedPattern.description }}</p>
          </div>
          
          <div class="divider" />
          
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-neutral-500">分类</span>
              <p class="font-medium text-neutral-900">
                {{ PATTERN_CATEGORY_LABELS[selectedPattern.category] }}
              </p>
            </div>
            <div>
              <span class="text-neutral-500">适用季节</span>
              <p class="font-medium text-neutral-900">
                {{ selectedPattern.season ? SEASON_LABELS[selectedPattern.season] : '四季通用' }}
              </p>
            </div>
            <div>
              <span class="text-neutral-500">创建时间</span>
              <p class="font-medium text-neutral-900">
                {{ formatDateTime(selectedPattern.createdAt) }}
              </p>
            </div>
            <div>
              <span class="text-neutral-500">最后更新</span>
              <p class="font-medium text-neutral-900">
                {{ formatDateTime(selectedPattern.updatedAt) }}
              </p>
            </div>
          </div>
          
          <div v-if="selectedPattern.tags.length > 0">
            <span class="text-sm text-neutral-500 mb-2 block">标签</span>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="(tag, index) in selectedPattern.tags"
                :key="index"
                class="inline-flex items-center rounded bg-primary-50 px-2 py-1 text-xs text-primary-700"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
        
        <div
          v-if="selectedPattern.fileName || selectedPattern.fileUrl"
          class="card"
        >
          <div class="card-header">
            <h3 class="font-medium text-neutral-900">样板图纸</h3>
          </div>
          <div class="card-body">
            <div class="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
                  <FileText class="h-5 w-5 text-neutral-500" />
                </div>
                <div>
                  <p class="text-sm font-medium text-neutral-900">
                    {{ selectedPattern.fileName || '样板图纸文件' }}
                  </p>
                  <p v-if="selectedPattern.fileSize" class="text-xs text-neutral-500">
                    {{ formatFileSize(selectedPattern.fileSize) }}
                  </p>
                </div>
              </div>
              <div class="flex gap-2">
                <button type="button" class="btn-secondary">
                  <Eye class="h-4 w-4 mr-1.5" />
                  预览
                </button>
                <button type="button" class="btn-ghost">
                  <Download class="h-4 w-4 mr-1.5" />
                  下载
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <FabricInfo
          :fabric-info="{
            fabricType: selectedPattern.fabricType,
            fabricWidth: selectedPattern.fabricWidth,
            fabricConsumption: selectedPattern.fabricConsumption,
            liningConsumption: selectedPattern.liningConsumption,
            interfacingConsumption: selectedPattern.interfacingConsumption
          }"
        />
        
        <div v-if="selectedPattern.modifications?.length > 0" class="card">
          <div class="card-header">
            <h3 class="font-medium text-neutral-900">修改记录</h3>
            <span class="badge badge-secondary">
              {{ selectedPattern.modifications.length }} 次修改
            </span>
          </div>
          <div class="card-body">
            <Timeline :events="timelineEvents" />
          </div>
        </div>
      </div>
      
      <template #footer>
        <div class="flex justify-between">
          <button type="button" class="btn-secondary" @click="showDetailDrawer = false">
            关闭
          </button>
          <div class="flex gap-2">
            <button type="button" class="btn-secondary">
              <Copy class="h-4 w-4 mr-1.5" />
              复制版本
            </button>
            <button type="button" class="btn-primary">
              <Save class="h-4 w-4 mr-1.5" />
              保存修改
            </button>
          </div>
        </div>
      </template>
    </BaseDrawer>
    
    <BaseDrawer
      :visible="showTimeline"
      title="版本时间线"
      subtitle="所有版型的修改记录"
      @close="showTimeline = false"
    >
      <div class="p-6">
        <BaseLoading v-if="patternsPending" text="加载时间线中..." />
        
        <template v-else-if="allTimelineEvents.length > 0">
          <Timeline :events="allTimelineEvents" />
        </template>
        
        <template v-else>
          <BaseEmpty
            title="暂无时间线记录"
            description="该客户还没有版型修改记录"
            icon="list"
          />
        </template>
      </div>
    </BaseDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { format } from 'date-fns'
import {
  Clock,
  Plus,
  Eye,
  Edit3,
  Download,
  FileText,
  Copy,
  Save,
  Shirt,
  Jacket,
  Pants,
  User,
  Coat,
  Dress,
  Skirt,
  BriefcaseBusiness,
  MoreHorizontal,
  Layers
} from 'lucide-vue-next'
import type { Season, PatternCategory, PatternStatus, PatternModification } from '@prisma/client'
import { SEASON_LABELS, PATTERN_CATEGORY_LABELS, PATTERN_STATUS_LABELS } from '~/types'

const { data: customersData, pending: customersPending } = await useFetch('/api/customers')

const selectedCustomerId = ref<string | null>(null)
const selectedCategory = ref<string>('all')
const showDetailDrawer = ref(false)
const showTimeline = ref(false)
const selectedPattern = ref<PatternDetail | null>(null)

interface PatternDetail {
  id: string
  name: string
  code: string | null
  category: PatternCategory
  season: Season | null
  version: number
  description: string | null
  fileUrl: string | null
  fileName: string | null
  fileType: string | null
  fileSize: string | null
  fabricConsumption: number | null
  fabricType: string | null
  fabricWidth: number | null
  liningConsumption: number | null
  interfacingConsumption: number | null
  isLatest: boolean
  status: PatternStatus
  tags: string[]
  modificationCount: number
  modifications?: Array<PatternModification & {
    modifiedBy: string | null
    changes: Record<string, unknown> | null
  }>
  createdAt: string
  updatedAt: string
}

const {
  data: patternsData,
  pending: patternsPending,
  error: patternsError,
  refresh: refetchPatterns
} = useFetch(() => selectedCustomerId.value ? `/api/patterns/${selectedCustomerId.value}?includeModifications=true` : null, {
  watch: [selectedCustomerId],
  immediate: false
})

watch(selectedCustomerId, (newId) => {
  if (newId) {
    selectedCategory.value = 'all'
  }
})

const customers = computed(() => customersData.value?.data || [])

const patterns = computed((): PatternDetail[] => {
  return (patternsData.value?.data as PatternDetail[]) || []
})

const allTimelineEvents = computed(() => {
  return (patternsData.value?.timeline as Array<{
    id: string
    type: 'creation' | 'modification' | 'measurement' | 'order'
    date: string
    title: string
    description?: string
    version?: number
    modifiedBy?: string | null
    changes?: Record<string, unknown> | null
  }>) || []
})

const categoryOptions = computed(() => {
  const options: Record<string, { label: string; count: number }> = {
    all: { label: '全部', count: patterns.value.length }
  }
  
  for (const pattern of patterns.value) {
    const cat = pattern.category
    if (!options[cat]) {
      options[cat] = {
        label: PATTERN_CATEGORY_LABELS[cat],
        count: 0
      }
    }
    options[cat].count++
  }
  
  return options
})

const filteredPatterns = computed(() => {
  if (selectedCategory.value === 'all') return patterns.value
  return patterns.value.filter(p => p.category === selectedCategory.value)
})

const timelineEvents = computed(() => {
  if (!selectedPattern.value?.modifications) return []
  
  return selectedPattern.value.modifications.map(mod => ({
    id: mod.id,
    type: (mod.version === 1 ? 'creation' : 'modification') as 'creation' | 'modification',
    date: mod.modifiedAt,
    title: mod.description,
    description: mod.reason || '',
    version: mod.version,
    modifiedBy: mod.modifiedBy,
    changes: mod.changes
  }))
})

function handleCustomerSelect(customer: { id: string }) {
  selectedCustomerId.value = customer.id
}

function openPatternDetail(pattern: PatternDetail) {
  selectedPattern.value = pattern
  showDetailDrawer.value = true
}

function categoryIcon(category: string) {
  const icons: Record<string, typeof Shirt> = {
    all: Layers,
    SHIRT: Shirt,
    JACKET: Jacket,
    TROUSERS: Pants,
    VEST: User,
    COAT: Coat,
    DRESS: Dress,
    SKIRT: Skirt,
    SUIT: BriefcaseBusiness,
    OTHER: MoreHorizontal
  }
  return icons[category] || MoreHorizontal
}

function formatDateTime(dateStr: string) {
  return format(new Date(dateStr), 'yyyy年MM月dd日 HH:mm')
}

function formatFileSize(sizeStr: string) {
  const size = parseInt(sizeStr, 10)
  if (isNaN(size)) return sizeStr
  
  const units = ['B', 'KB', 'MB', 'GB']
  let unitIndex = 0
  let s = size
  
  while (s >= 1024 && unitIndex < units.length - 1) {
    s /= 1024
    unitIndex++
  }
  
  return `${s.toFixed(1)} ${units[unitIndex]}`
}

useHead({
  title: '版型库'
})
</script>
