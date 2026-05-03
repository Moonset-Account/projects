<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-sm text-gray-500 mb-1">{{ label }}</p>
        <p class="text-2xl sm:text-3xl font-bold text-gray-900">{{ value }}</p>
        <p v-if="trend || subtitle" class="text-xs mt-2 flex items-center gap-1">
          <span v-if="trend" :class="trendPositive ? 'text-green-600' : 'text-red-600'" class="flex items-center">
            <svg v-if="trendPositive" class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <svg v-else class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            {{ trend }}
          </span>
          <span v-if="trend && subtitle" class="text-gray-400">|</span>
          <span v-if="subtitle" class="text-gray-500">{{ subtitle }}</span>
        </p>
      </div>
      <div v-if="icon" class="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center" :class="iconBgClass">
        <component :is="icon" class="w-6 h-6 sm:w-7 sm:h-7" :class="iconColorClass" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, type Component } from 'vue'

interface Props {
  label: string
  value: string | number
  trend?: string
  trendPositive?: boolean
  subtitle?: string
  icon?: Component
  iconBgClass?: string
  iconColorClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  trendPositive: true,
  iconBgClass: 'bg-blue-50',
  iconColorClass: 'text-blue-600'
})
</script>
