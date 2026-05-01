<template>
  <div class="space-y-1">
    <div
      v-for="(event, index) in events"
      :key="event.id"
      class="flex gap-4"
    >
      <div class="flex flex-col items-center">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-full"
          :class="[
            event.type === 'creation' ? 'bg-green-100' :
            event.type === 'modification' ? 'bg-blue-100' :
            event.type === 'measurement' ? 'bg-yellow-100' :
            'bg-neutral-100'
          ]"
        >
          <component
            :is="getEventIcon(event.type)"
            class="h-4 w-4"
            :class="[
              event.type === 'creation' ? 'text-green-700' :
              event.type === 'modification' ? 'text-blue-700' :
              event.type === 'measurement' ? 'text-yellow-700' :
              'text-neutral-700'
            ]"
          />
        </div>
        <div
          v-if="index < events.length - 1"
          class="w-px bg-neutral-200 flex-1 min-h-6"
        ></div>
      </div>
      
      <div class="flex-1 pb-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
          <h4 class="text-sm font-medium text-neutral-900">
            {{ event.title }}
          </h4>
          <span class="text-xs text-neutral-500">
            {{ formatDateTime(event.date) }}
          </span>
        </div>
        
        <p v-if="event.description" class="text-sm text-neutral-600 mb-2">
          {{ event.description }}
        </p>
        
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span
            v-if="event.modifiedBy"
            class="inline-flex items-center gap-1 text-neutral-500"
          >
            <User class="h-3 w-3" />
            {{ event.modifiedBy }}
          </span>
          <span
            v-if="event.version"
            class="inline-flex items-center gap-1 text-neutral-500"
          >
            <Tag class="h-3 w-3" />
            版本 {{ event.version }}
          </span>
        </div>
        
        <div
          v-if="event.changes && Object.keys(event.changes).length > 0"
          class="mt-3 rounded-lg bg-neutral-50 p-3"
        >
          <p class="text-xs font-medium text-neutral-700 mb-2">修改内容</p>
          <div class="space-y-1">
            <div
              v-for="(value, key) in event.changes"
              :key="key"
              class="flex items-start justify-between gap-2 text-xs"
            >
              <span class="text-neutral-600">{{ formatFieldName(key) }}</span>
              <span
                v-if="typeof value === 'object' && value !== null"
                class="text-neutral-900 text-right"
              >
                <template v-if="value.from !== undefined && value.to !== undefined">
                  <span class="text-neutral-400 line-through">{{ value.from }}</span>
                  <ArrowRight class="inline h-3 w-3 mx-1 text-neutral-400" />
                  <span class="font-medium">{{ value.to }}</span>
                  <span v-if="value.unit" class="text-neutral-500 ml-0.5">{{ value.unit }}</span>
                </template>
                <template v-else>
                  {{ JSON.stringify(value) }}
                </template>
              </span>
              <span
                v-else
                class="text-neutral-900"
              >
                {{ String(value) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format } from 'date-fns'
import {
  Plus,
  Edit3,
  Ruler,
  ShoppingCart,
  User,
  Tag,
  ArrowRight
} from 'lucide-vue-next'

interface TimelineEvent {
  id: string
  type: 'creation' | 'modification' | 'measurement' | 'order'
  date: string
  title: string
  description?: string
  version?: number
  modifiedBy?: string | null
  changes?: Record<string, unknown> | null
}

const props = defineProps<{
  events: TimelineEvent[]
}>()

const events = computed(() => {
  return [...props.events].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )
})

const fieldNameMap: Record<string, string> = {
  waistCircumference: '腰围',
  hipCircumference: '臀围',
  bustCircumference: '胸围',
  shoulderWidth: '肩宽',
  sleeveLength: '袖长',
  cuffLength: '袖口长度',
  waistDartDepth: '腰省深度',
  skirtWidth: '裙摆宽度',
  leftShoulder: '左肩',
  rightShoulder: '右肩'
}

const iconMap: Record<string, typeof Plus> = {
  creation: Plus,
  modification: Edit3,
  measurement: Ruler,
  order: ShoppingCart
}

function getEventIcon(type: string) {
  return iconMap[type] || Edit3
}

function formatDateTime(dateStr: string) {
  return format(new Date(dateStr), 'yyyy年MM月dd日 HH:mm')
}

function formatFieldName(key: string) {
  return fieldNameMap[key] || key
}
</script>
