<template>
  <div class="min-h-screen">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-neutral-900">人体量体数据</h1>
        <p class="mt-1 text-sm text-neutral-500">
          录入和管理客户的56项人体维度数据，支持历史版本对比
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
        <div class="mb-6 card">
          <div class="p-4 sm:p-6">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div class="flex flex-wrap items-center gap-2 mb-2">
                  <h2 class="text-lg font-semibold text-neutral-900">
                    季节版本选择
                  </h2>
                  <span v-if="currentMeasurement" class="badge badge-secondary">
                    版本 {{ currentMeasurement.version }}
                  </span>
                </div>
                <p class="text-sm text-neutral-500">
                  选择不同季节查看历史量体数据，新季度可从历史版本复制开始
                </p>
              </div>
              
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="season in availableSeasons"
                  :key="season"
                  type="button"
                  class="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                  :class="[
                    selectedSeason === season
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50'
                  ]"
                  @click="selectedSeason = season"
                >
                  <component :is="getSeasonIcon(season)" class="h-4 w-4" />
                  {{ SEASON_LABELS[season] }}
                </button>
              </div>
            </div>
            
            <div class="divider" />
            
            <div v-if="measurementVersions.length > 0" class="flex flex-wrap gap-2">
              <span class="inline-flex items-center text-sm text-neutral-600">
                <Clock class="h-4 w-4 mr-1.5" />
                历史版本:
              </span>
              <button
                v-for="m in measurementVersions"
                :key="m.id"
                type="button"
                class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
                :class="[
                  m.id === selectedMeasurementId
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                ]"
                @click="selectedMeasurementId = m.id"
              >
                <span v-if="m.isLatest" class="inline-flex h-1.5 w-1.5 rounded-full bg-green-500 mr-1"></span>
                版本 {{ m.version }}
                <span class="text-neutral-400">·</span>
                {{ formatDate(m.measuredAt) }}
              </button>
              
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg border border-dashed border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-500 hover:border-primary-300 hover:text-primary-600 transition-colors"
                @click="createNewVersion"
              >
                <Plus class="h-3.5 w-3.5" />
                新建版本
              </button>
            </div>
          </div>
        </div>
        
        <div class="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <label class="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                v-model="showComparison"
                class="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span class="text-sm font-medium text-neutral-700">
                显示历史对比
              </span>
            </label>
            
            <div
              v-if="showComparison && hasPreviousVersion"
              class="flex items-center gap-1 text-xs text-neutral-500"
            >
              <ArrowUp class="h-3 w-3 text-green-600" />
              <span>绿色 = 增加</span>
              <ArrowDown class="h-3 w-3 text-blue-600 ml-2" />
              <span>蓝色 = 减少</span>
            </div>
          </div>
          
          <div class="flex gap-2">
            <button
              type="button"
              class="btn-secondary"
              @click="resetForm"
            >
              <RotateCcw class="h-4 w-4 mr-1.5" />
              重置
            </button>
            <button
              type="button"
              class="btn-primary"
              @click="saveForm"
              :disabled="isSaving"
            >
              <Save class="h-4 w-4 mr-1.5" v-if="!isSaving" />
              <Loader2 class="h-4 w-4 mr-1.5 animate-spin" v-else />
              {{ isSaving ? '保存中...' : '保存数据' }}
            </button>
          </div>
        </div>
        
        <div v-if="measurementsPending" class="card p-6">
          <BaseLoading text="加载量体数据中..." />
        </div>
        
        <div v-else-if="measurementsError" class="card p-6">
          <BaseError
            title="加载数据失败"
            :message="measurementsError.message"
          >
            <template #action>
              <button type="button" class="btn-primary" @click="refetchMeasurements">
                重试
              </button>
            </template>
          </BaseError>
        </div>
        
        <div v-else-if="!currentMeasurement" class="card p-6">
          <BaseEmpty
            title="暂无量体数据"
            description="该客户在此季节尚未有量体记录，可从其他季节复制或新建版本"
            icon="measurement"
          >
            <template #action>
              <button type="button" class="btn-primary" @click="createNewVersion">
                <Plus class="h-4 w-4 mr-1.5" />
                新建量体数据
              </button>
            </template>
          </BaseEmpty>
        </div>
        
        <div v-else class="space-y-4">
          <MeasurementGroup
            v-for="(group, index) in MEASUREMENT_GROUPS"
            :key="group.id"
            :group="group"
            :form-values="formValues"
            :previous-values="showComparison ? previousValues : undefined"
            :show-comparison="showComparison && hasPreviousVersion"
            :default-expanded="index < 2"
            @update:form-values="formValues = $event"
          />
        </div>
      </template>
      
      <template v-else>
        <div class="card p-8 sm:p-12">
          <BaseEmpty
            title="选择客户开始"
            description="从上方下拉框选择客户，即可查看和编辑量体数据"
            icon="user"
          />
        </div>
      </template>
    </div>
    
    <BaseDrawer
      :visible="showCompareDrawer"
      title="版本对比详情"
      :subtitle="compareDrawerSubtitle"
      @close="showCompareDrawer = false"
    >
      <div class="p-6">
        <div v-if="currentMeasurement && currentMeasurement.previousVersion" class="space-y-6">
          <div class="grid grid-cols-2 gap-4 text-center">
            <div class="rounded-lg bg-blue-50 p-3">
              <p class="text-xs text-blue-600">旧版本</p>
              <p class="text-sm font-medium text-blue-800">
                版本 {{ currentMeasurement.previousVersion.version }}
              </p>
              <p class="text-xs text-blue-600 mt-0.5">
                {{ formatDate(currentMeasurement.previousVersion.measuredAt) }}
              </p>
            </div>
            <div class="rounded-lg bg-green-50 p-3">
              <p class="text-xs text-green-600">新版本</p>
              <p class="text-sm font-medium text-green-800">
                版本 {{ currentMeasurement.version }}
              </p>
              <p class="text-xs text-green-600 mt-0.5">
                {{ formatDate(currentMeasurement.measuredAt) }}
              </p>
            </div>
          </div>
          
          <div class="divider" />
          
          <div>
            <h3 class="text-sm font-medium text-neutral-900 mb-3">
              有变化的项目 ({{ changedFields.length }}项)
            </h3>
            <div v-if="changedFields.length === 0" class="text-center py-4">
              <CheckCircle class="mx-auto h-8 w-8 text-green-500" />
              <p class="mt-2 text-sm text-neutral-500">两个版本数据完全一致</p>
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="field in changedFields"
                :key="field.code"
                class="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-3"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-8 w-8 items-center justify-center rounded-lg"
                    :class="field.difference > 0 ? 'bg-green-50' : 'bg-blue-50'"
                  >
                    <ArrowUp
                      v-if="field.difference > 0"
                      class="h-4 w-4 text-green-600"
                    />
                    <ArrowDown
                      v-else
                      class="h-4 w-4 text-blue-600"
                    />
                  </div>
                  <div>
                    <p class="text-sm font-medium text-neutral-900">{{ field.name }}</p>
                    <p class="text-xs text-neutral-500">{{ field.groupName }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <div class="flex items-center gap-2">
                    <span class="text-sm text-neutral-500">
                      {{ field.previous ?? '--' }}cm
                    </span>
                    <ChevronRight class="h-4 w-4 text-neutral-300" />
                    <span class="text-sm font-medium text-neutral-900">
                      {{ field.current ?? '--' }}cm
                    </span>
                  </div>
                  <p
                    class="text-xs mt-0.5"
                    :class="field.difference > 0 ? 'text-green-600' : 'text-blue-600'"
                  >
                    {{ field.difference > 0 ? '+' : '' }}{{ field.difference.toFixed(1) }}cm
                    ({{ field.percentage > 0 ? '+' : '' }}{{ field.percentage.toFixed(1) }}%)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-secondary" @click="showCompareDrawer = false">
            关闭
          </button>
          <button type="button" class="btn-primary">
            <Download class="h-4 w-4 mr-1.5" />
            导出对比报告
          </button>
        </div>
      </template>
    </BaseDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { format } from 'date-fns'
import {
  Clock,
  Plus,
  RotateCcw,
  Save,
  Loader2,
  Flower2,
  Sun,
  Leaf,
  Snowflake,
  CheckCircle,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Download
} from 'lucide-vue-next'
import type { Season } from '@prisma/client'
import { MEASUREMENT_GROUPS, SEASON_LABELS } from '~/types'
import type { MeasurementWithComparison } from '~/types'

const { data: customersData, pending: customersPending, error: customersError } = await useFetch('/api/customers')

const selectedCustomerId = ref<string | null>(null)
const selectedSeason = ref<Season>('AUTUMN')
const selectedMeasurementId = ref<string | null>(null)
const showComparison = ref(true)
const showCompareDrawer = ref(false)
const isSaving = ref(false)

const {
  data: measurementsData,
  pending: measurementsPending,
  error: measurementsError,
  refresh: refetchMeasurements
} = useFetch(() => selectedCustomerId.value ? `/api/measurements/${selectedCustomerId.value}?includeDifferences=true` : null, {
  watch: [selectedCustomerId],
  immediate: false
})

watch(selectedCustomerId, (newId) => {
  if (newId) {
    selectedSeason.value = 'AUTUMN'
    selectedMeasurementId.value = null
    formValues.value = {}
  }
})

const customers = computed(() => customersData.value?.data || [])

const measurements = computed((): MeasurementWithComparison[] => {
  return (measurementsData.value?.data as MeasurementWithComparison[]) || []
})

const availableSeasons = computed((): Season[] => {
  return (measurementsData.value?.availableSeasons as Season[]) || ['AUTUMN']
})

const currentSeasonMeasurements = computed(() => {
  return measurements.value.filter(m => m.season === selectedSeason.value)
})

const measurementVersions = computed(() => {
  return [...currentSeasonMeasurements.value].sort((a, b) => b.version - a.version)
})

const currentMeasurement = computed(() => {
  if (selectedMeasurementId.value) {
    return measurements.value.find(m => m.id === selectedMeasurementId.value) || null
  }
  return measurementVersions.value.find(m => m.isLatest) || measurementVersions.value[0] || null
})

const hasPreviousVersion = computed(() => {
  return !!(currentMeasurement.value?.previousVersion)
})

const previousValues = computed(() => {
  return currentMeasurement.value?.previousVersion?.values || {}
})

const formValues = ref<Record<string, number | null>>({})

watch(currentMeasurement, (m) => {
  if (m && m.values) {
    formValues.value = { ...m.values }
    selectedMeasurementId.value = m.id
  } else {
    formValues.value = {}
  }
}, { immediate: true })

const compareDrawerSubtitle = computed(() => {
  if (!currentMeasurement.value || !currentMeasurement.value.previousVersion) return ''
  return `版本 ${currentMeasurement.value.previousVersion.version} → 版本 ${currentMeasurement.value.version}`
})

const changedFields = computed(() => {
  if (!currentMeasurement.value?.differences) return []
  
  const changes: Array<{
    code: string
    name: string
    groupName: string
    current: number | null
    previous: number | null
    difference: number
    percentage: number
  }> = []
  
  const differences = currentMeasurement.value.differences
  
  for (const group of MEASUREMENT_GROUPS) {
    for (const field of group.fields) {
      const diff = differences[field.code]
      if (diff && diff.difference !== null && Math.abs(diff.difference) >= 0.5) {
        changes.push({
          code: field.code,
          name: field.name,
          groupName: group.name,
          current: diff.current,
          previous: diff.previous,
          difference: diff.difference,
          percentage: diff.percentage || 0
        })
      }
    }
  }
  
  return changes.sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference))
})

function handleCustomerSelect(customer: { id: string }) {
  selectedCustomerId.value = customer.id
}

function createNewVersion() {
  formValues.value = { ...(currentMeasurement.value?.values || {}) }
}

function resetForm() {
  if (currentMeasurement.value) {
    formValues.value = { ...currentMeasurement.value.values }
  }
}

async function saveForm() {
  isSaving.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  isSaving.value = false
}

function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'yyyy年MM月dd日')
}

function getSeasonIcon(season: Season) {
  const icons: Record<Season, typeof Flower2> = {
    SPRING: Flower2,
    SUMMER: Sun,
    AUTUMN: Leaf,
    WINTER: Snowflake,
    ALL_SEASON: CheckCircle
  }
  return icons[season]
}

useHead({
  title: '量体数据'
})
</script>
