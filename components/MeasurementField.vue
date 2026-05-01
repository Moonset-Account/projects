<template>
  <div class="space-y-1.5">
    <label :for="fieldId" class="block text-sm font-medium text-neutral-700">
      {{ field.name }}
      <span class="text-xs text-neutral-400 ml-1">({{ field.unit }})</span>
    </label>
    
    <div class="relative">
      <input
        :id="fieldId"
        type="number"
        :step="0.1"
        :min="field.minValue"
        :max="field.maxValue"
        :value="displayValue"
        @input="handleInput"
        @blur="handleBlur"
        class="input-field pr-20"
        :class="inputClasses"
        placeholder="--"
      />
      
      <div
        v-if="showComparison && difference"
        class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1"
      >
        <span
          :class="[
            'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium',
            differenceClass
          ]"
        >
          <component :is="differenceIcon" class="h-3 w-3" />
          {{ formattedDifference }}
        </span>
      </div>
    </div>
    
    <p v-if="showComparison && difference?.reason" class="text-xs text-neutral-500">
      {{ difference.reason }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { MeasurementField } from '~/types'
import { ArrowUp, ArrowDown, Minus } from 'lucide-vue-next'

const props = defineProps<{
  field: MeasurementField
  value: number | null
  previousValue?: number | null
  showComparison?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:value', value: number | null): void
  (e: 'blur'): void
}>()

const fieldId = computed(() => `field-${props.field.id}`)

const displayValue = computed(() => {
  return props.value !== null ? props.value : ''
})

const difference = computed(() => {
  if (!props.showComparison) return null
  
  const { value, previousValue } = props
  if (value === null || previousValue === null) return null
  
  const diff = value - previousValue
  const percentage = previousValue > 0 ? (diff / previousValue) * 100 : 0
  
  return {
    raw: diff,
    percentage,
    reason: diff > 0.5 ? `增加 ${diff.toFixed(1)}cm` : diff < -0.5 ? `减少 ${Math.abs(diff).toFixed(1)}cm` : null
  }
})

const formattedDifference = computed(() => {
  if (!difference.value) return ''
  const { raw, percentage } = difference.value
  const prefix = raw > 0 ? '+' : ''
  return `${prefix}${raw.toFixed(1)}cm (${percentage > 0 ? '+' : ''}${percentage.toFixed(1)}%)`
})

const differenceClass = computed(() => {
  if (!difference.value) return ''
  const { raw } = difference.value
  
  if (Math.abs(raw) < 0.5) return 'bg-neutral-100 text-neutral-600'
  if (raw > 0) return 'bg-green-50 text-green-700'
  return 'bg-blue-50 text-blue-700'
})

const differenceIcon = computed(() => {
  if (!difference.value) return Minus
  const { raw } = difference.value
  
  if (Math.abs(raw) < 0.5) return Minus
  if (raw > 0) return ArrowUp
  return ArrowDown
})

const inputClasses = computed(() => {
  const classes: string[] = []
  
  if (props.disabled) {
    classes.push('bg-neutral-50')
  }
  
  if (difference.value && Math.abs(difference.value.raw) >= 0.5) {
    if (difference.value.raw > 0) {
      classes.push('border-green-300 focus:border-green-500 focus:ring-green-500')
    } else {
      classes.push('border-blue-300 focus:border-blue-500 focus:ring-blue-500')
    }
  }
  
  return classes.join(' ')
})

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  const rawValue = target.value.trim()
  
  if (rawValue === '') {
    emit('update:value', null)
  } else {
    const num = parseFloat(rawValue)
    if (!isNaN(num)) {
      emit('update:value', num)
    }
  }
}

function handleBlur() {
  emit('blur')
}
</script>
