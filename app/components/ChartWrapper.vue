<template>
  <div class="chart-wrapper">
    <div v-if="loading" class="chart-loading">
      <AppLoading text="加载图表数据..." />
    </div>
    <div v-else-if="error" class="chart-error">
      <AppError :title="加载失败" :message="error">
        <button class="retry-btn" @click="$emit('retry')">重试</button>
      </AppError>
    </div>
    <div v-else-if="!hasData" class="chart-empty">
      <AppEmpty title="暂无数据" description="该时间段内没有数据，请尝试调整筛选条件" />
    </div>
    <canvas v-else ref="canvasRef" :height="height"></canvas>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = withDefaults(defineProps<{
  type: 'bar' | 'line' | 'pie' | 'doughnut' | 'radar'
  data: Chart.ChartData | null
  options?: Chart.ChartOptions
  height?: number
  loading?: boolean
  error?: string
}>(), {
  height: 300,
  loading: false
})

const emit = defineEmits<{
  'retry': []
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const hasData = computed(() => {
  if (!props.data) return false
  const datasets = props.data.datasets || []
  return datasets.some(ds => ds.data && ds.data.length > 0)
})

const destroyChart = () => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
}

const createChart = () => {
  if (!canvasRef.value || !props.data) return
  
  destroyChart()
  
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return
  
  const defaultOptions: Chart.ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const
      },
      tooltip: {
        enabled: true,
        mode: 'index',
        intersect: false
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    }
  }
  
  if (props.type === 'bar' || props.type === 'line') {
    defaultOptions.scales = {
      x: {
        grid: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f1f5f9'
        }
      }
    }
  }
  
  chartInstance = new Chart(ctx, {
    type: props.type,
    data: props.data,
    options: {
      ...defaultOptions,
      ...props.options
    }
  })
}

watch(
  () => [props.data, props.type, props.options],
  () => {
    if (props.data) {
      createChart()
    }
  },
  { deep: true, immediate: true }
)

onUnmounted(() => {
  destroyChart()
})
</script>

<style scoped>
.chart-wrapper {
  position: relative;
  width: 100%;
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  padding: 1rem;
}

.chart-loading,
.chart-error,
.chart-empty {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.retry-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #475569;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.retry-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}
</style>
