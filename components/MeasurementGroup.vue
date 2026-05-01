<template>
  <div class="card">
    <button
      type="button"
      class="card-header w-full text-left cursor-pointer hover:bg-neutral-50 transition-colors"
      @click="toggleExpanded"
    >
      <div class="flex items-center gap-3">
        <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50">
          <component :is="groupIcon" class="h-5 w-5 text-primary-600" />
        </div>
        <div>
          <h3 class="font-medium text-neutral-900">{{ group.name }}</h3>
          <p v-if="group.description" class="text-xs text-neutral-500 mt-0.5">
            {{ group.description }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-xs text-neutral-500">
          {{ completedFields }}/{{ group.fields.length }} 已填写
        </span>
        <ChevronDown
          class="h-5 w-5 text-neutral-400 transition-transform duration-200"
          :class="{ 'rotate-180': isExpanded }"
        />
      </div>
    </button>
    
    <Transition name="expand">
      <div v-if="isExpanded" class="card-body">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MeasurementField
            v-for="field in group.fields"
            :key="field.id"
            :field="field"
            :value="formValues[field.code] ?? null"
            :previous-value="previousValues?.[field.code] ?? null"
            :show-comparison="showComparison"
            :disabled="disabled"
            @update:value="(val) => updateField(field.code, val)"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MeasurementGroup as MeasurementGroupType } from '~/types'
import { 
  ChevronDown, 
  User,
  Headphones,
  Shoulder,
  Heart,
  Anchor,
  Droplets,
  Ruler,
  Armchair,
  Grid3X3,
  Footprints,
  Hand,
  Shirt
} from 'lucide-vue-next'
import MeasurementField from './MeasurementField.vue'

const props = defineProps<{
  group: MeasurementGroupType
  formValues: Record<string, number | null>
  previousValues?: Record<string, number | null>
  showComparison?: boolean
  defaultExpanded?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:formValues', values: Record<string, number | null>): void
}>()

const isExpanded = ref(props.defaultExpanded ?? true)

const iconMap: Record<string, typeof User> = {
  basic: User,
  head: Headphones,
  shoulder: Shoulder,
  chest: Heart,
  waist: Anchor,
  hip: Droplets,
  torso: Ruler,
  arm: Armchair,
  crotch: Grid3X3,
  leg: Footprints,
  hand: Hand,
  foot: Shirt,
  rise: Anchor
}

const groupIcon = computed(() => iconMap[props.group.id] || Ruler)

const completedFields = computed(() => {
  return props.group.fields.filter(f => props.formValues[f.code] !== null).length
})

function toggleExpanded() {
  isExpanded.value = !isExpanded.value
}

function updateField(code: string, value: number | null) {
  const newValues = { ...props.formValues, [code]: value }
  emit('update:formValues', newValues)
}
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: max-height 0.3s ease, opacity 0.2s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
