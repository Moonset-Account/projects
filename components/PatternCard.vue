<template>
  <div class="card hover:shadow-md transition-shadow cursor-pointer" @click="$emit('click')">
    <div class="relative h-40 bg-gradient-to-br from-neutral-100 to-neutral-50">
      <div class="absolute inset-0 flex items-center justify-center">
        <div class="relative">
          <div class="h-24 w-32 rounded border-2 border-dashed border-neutral-300 bg-white p-2">
            <div class="h-full w-full rounded border border-neutral-200 flex items-center justify-center">
              <component :is="categoryIcon" class="h-8 w-8 text-neutral-400" />
            </div>
          </div>
          <div class="absolute -right-1 -top-1 flex h-24 w-32 rounded border border-neutral-200 bg-white -z-10 transform rotate-2"></div>
        </div>
      </div>
      
      <div class="absolute top-3 right-3 flex gap-2">
        <span
          v-if="pattern.isLatest"
          class="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700"
        >
          <Check class="h-3 w-3 mr-1" />
          最新版
        </span>
        <span
          class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium"
          :class="statusClass"
        >
          {{ statusLabel }}
        </span>
      </div>
    </div>
    
    <div class="p-4">
      <div class="flex items-start justify-between gap-2 mb-2">
        <div class="min-w-0">
          <h3 class="font-medium text-neutral-900 truncate">{{ pattern.name }}</h3>
          <p v-if="pattern.code" class="text-xs text-neutral-500 mt-0.5">
            {{ pattern.code }}
          </p>
        </div>
        <span class="badge badge-secondary shrink-0">
          v{{ pattern.version }}
        </span>
      </div>
      
      <div class="flex flex-wrap items-center gap-2 mb-3 text-xs text-neutral-500">
        <span class="inline-flex items-center gap-1">
          <Tag class="h-3.5 w-3.5" />
          {{ categoryLabel }}
        </span>
        <span v-if="pattern.season" class="inline-flex items-center gap-1">
          <component :is="seasonIcon" class="h-3.5 w-3.5" />
          {{ SEASON_LABELS[pattern.season] }}
        </span>
        <span class="inline-flex items-center gap-1">
          <Clock class="h-3.5 w-3.5" />
          {{ formatDate(pattern.updatedAt) }}
        </span>
      </div>
      
      <div v-if="pattern.tags.length > 0" class="flex flex-wrap gap-1.5 mb-3">
        <span
          v-for="(tag, index) in displayTags"
          :key="index"
          class="inline-flex items-center rounded bg-primary-50 px-2 py-0.5 text-xs text-primary-700"
        >
          {{ tag }}
        </span>
        <span
          v-if="pattern.tags.length > 3"
          class="inline-flex items-center rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600"
        >
          +{{ pattern.tags.length - 3 }}
        </span>
      </div>
      
      <div class="divider my-3"></div>
      
      <div class="grid grid-cols-2 gap-3 text-xs">
        <div v-if="pattern.fabricConsumption" class="flex items-center gap-1.5">
          <Scissors class="h-3.5 w-3.5 text-primary-600" />
          <span class="text-neutral-600">面料: </span>
          <span class="font-medium text-neutral-900">{{ pattern.fabricConsumption }}m</span>
        </div>
        <div class="flex items-center gap-1.5">
          <Edit3 class="h-3.5 w-3.5 text-primary-600" />
          <span class="text-neutral-600">修改: </span>
          <span class="font-medium text-neutral-900">{{ pattern.modificationCount }}次</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format } from 'date-fns'
import {
  Check,
  Tag,
  Clock,
  Scissors,
  Edit3,
  Shirt,
  Jacket,
  Pants,
  User,
  Coat,
  Dress,
  Skirt,
  BriefcaseBusiness,
  MoreHorizontal,
  Flower2,
  Sun,
  Leaf,
  Snowflake
} from 'lucide-vue-next'
import type { Season, PatternCategory, PatternStatus } from '@prisma/client'
import { SEASON_LABELS, PATTERN_CATEGORY_LABELS, PATTERN_STATUS_LABELS } from '~/types'

interface PatternProps {
  id: string
  name: string
  code: string | null
  category: PatternCategory
  season: Season | null
  version: number
  isLatest: boolean
  status: PatternStatus
  tags: string[]
  fabricConsumption: number | null
  modificationCount: number
  updatedAt: string
}

const props = defineProps<{
  pattern: PatternProps
}>()

defineEmits<{
  (e: 'click'): void
}>()

const displayTags = computed(() => {
  return props.pattern.tags.slice(0, 3)
})

const categoryLabel = computed(() => {
  return PATTERN_CATEGORY_LABELS[props.pattern.category]
})

const statusLabel = computed(() => {
  return PATTERN_STATUS_LABELS[props.pattern.status]
})

const statusClass = computed(() => {
  const classes: Record<PatternStatus, string> = {
    DRAFT: 'bg-yellow-100 text-yellow-700',
    ACTIVE: 'bg-blue-100 text-blue-700',
    ARCHIVED: 'bg-neutral-100 text-neutral-700',
    OBSOLETE: 'bg-red-100 text-red-700'
  }
  return classes[props.pattern.status]
})

const categoryIconMap: Record<PatternCategory, typeof Shirt> = {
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

const categoryIcon = computed(() => categoryIconMap[props.pattern.category] || MoreHorizontal)

const seasonIconMap: Record<Season, typeof Flower2> = {
  SPRING: Flower2,
  SUMMER: Sun,
  AUTUMN: Leaf,
  WINTER: Snowflake,
  ALL_SEASON: MoreHorizontal
}

const seasonIcon = computed(() => {
  if (!props.pattern.season) return MoreHorizontal
  return seasonIconMap[props.pattern.season] || MoreHorizontal
})

function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'MM-dd')
}
</script>
