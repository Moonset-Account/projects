<template>
  <div class="card">
    <div class="card-header">
      <h3 class="font-medium text-neutral-900">面料损耗信息</h3>
      <button type="button" class="btn-ghost px-2 py-1" @click="$emit('edit')">
        <Edit3 class="h-4 w-4" />
      </button>
    </div>
    
    <div class="card-body">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          v-if="fabricInfo.fabricType || fabricInfo.fabricConsumption !== null"
          class="rounded-lg bg-orange-50 p-4"
        >
          <div class="flex items-center gap-2 mb-3">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100">
              <Scissors class="h-4 w-4 text-orange-700" />
            </div>
            <div>
              <p class="text-sm font-medium text-orange-900">主面料</p>
              <p v-if="fabricInfo.fabricWidth" class="text-xs text-orange-600">
                幅宽 {{ fabricInfo.fabricWidth }}cm
              </p>
            </div>
          </div>
          
          <div class="space-y-2">
            <div v-if="fabricInfo.fabricType" class="flex justify-between text-sm">
              <span class="text-orange-600">面料类型</span>
              <span class="font-medium text-orange-900">{{ fabricInfo.fabricType }}</span>
            </div>
            <div v-if="fabricInfo.fabricConsumption !== null" class="flex justify-between text-sm">
              <span class="text-orange-600">用量</span>
              <span class="font-medium text-orange-900">
                {{ fabricInfo.fabricConsumption }} 米
              </span>
            </div>
          </div>
        </div>
        
        <div
          v-if="fabricInfo.liningConsumption !== null || fabricInfo.interfacingConsumption !== null"
          class="rounded-lg bg-neutral-50 p-4"
        >
          <div class="flex items-center gap-2 mb-3">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-200">
              <Layers class="h-4 w-4 text-neutral-700" />
            </div>
            <div>
              <p class="text-sm font-medium text-neutral-900">辅料</p>
              <p class="text-xs text-neutral-500">里布、衬布等</p>
            </div>
          </div>
          
          <div class="space-y-2">
            <div v-if="fabricInfo.liningConsumption !== null" class="flex justify-between text-sm">
              <span class="text-neutral-600">里布用量</span>
              <span class="font-medium text-neutral-900">
                {{ fabricInfo.liningConsumption }} 米
              </span>
            </div>
            <div v-if="fabricInfo.interfacingConsumption !== null" class="flex justify-between text-sm">
              <span class="text-neutral-600">衬布用量</span>
              <span class="font-medium text-neutral-900">
                {{ fabricInfo.interfacingConsumption }} 米
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="divider" />
      
      <div>
        <h4 class="text-sm font-medium text-neutral-900 mb-3">损耗预估</h4>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div class="rounded-lg bg-green-50 p-3 text-center">
            <p class="text-xs text-green-600 mb-1">预估损耗率</p>
            <p class="text-lg font-semibold text-green-700">5~8%</p>
          </div>
          <div class="rounded-lg bg-blue-50 p-3 text-center">
            <p class="text-xs text-blue-600 mb-1">建议采购量</p>
            <p class="text-lg font-semibold text-blue-700">
              {{ suggestedPurchase }} 米
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Scissors, Layers, Edit3 } from 'lucide-vue-next'

interface FabricInfoProps {
  fabricType: string | null
  fabricWidth: number | null
  fabricConsumption: number | null
  liningConsumption: number | null
  interfacingConsumption: number | null
}

const props = defineProps<{
  fabricInfo: FabricInfoProps
}>()

defineEmits<{
  (e: 'edit'): void
}>()

const suggestedPurchase = computed(() => {
  if (props.fabricInfo.fabricConsumption === null) return '--'
  const withLoss = props.fabricInfo.fabricConsumption * 1.08
  return withLoss.toFixed(2)
})
</script>
