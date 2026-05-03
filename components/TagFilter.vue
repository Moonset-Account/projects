<template>
  <div class="flex flex-wrap gap-2">
    <button
      @click="clearSelection"
      class="px-3 py-1 rounded-full text-sm font-medium transition-colors"
      :class="selectedValues.length === 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
    >
      全部
    </button>
    <button
      v-for="tag in tags"
      :key="getValue(tag)"
      @click="toggleTag(tag)"
      class="px-3 py-1 rounded-full text-sm font-medium transition-colors flex items-center gap-1"
      :class="isSelected(tag) ? selectedClass : unselectedClass"
    >
      <span v-if="showIcon && getIcon(tag)">{{ getIcon(tag) }}</span>
      {{ getLabel(tag) }}
      <span
        v-if="showCount && getCount(tag) > 0"
        class="text-xs opacity-70"
      >
        ({{ getCount(tag) }})
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  tags: any[];
  valueKey?: string;
  labelKey?: string;
  iconKey?: string;
  countKey?: string;
  modelValue?: string[];
  showIcon?: boolean;
  showCount?: boolean;
  selectedClass?: string;
  unselectedClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  valueKey: 'id',
  labelKey: 'name',
  iconKey: 'icon',
  countKey: 'count',
  modelValue: () => [],
  showIcon: false,
  showCount: false,
  selectedClass: 'bg-blue-600 text-white',
  unselectedClass: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void;
}>();

const selectedValues = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const getValue = (tag: any) => tag[props.valueKey];
const getLabel = (tag: any) => tag[props.labelKey];
const getIcon = (tag: any) => tag[props.iconKey];
const getCount = (tag: any) => tag[props.countKey] || 0;

const isSelected = (tag: any) => {
  return selectedValues.value.includes(getValue(tag));
};

const toggleTag = (tag: any) => {
  const value = getValue(tag);
  if (isSelected(tag)) {
    selectedValues.value = selectedValues.value.filter((v) => v !== value);
  } else {
    selectedValues.value = [...selectedValues.value, value];
  }
};

const clearSelection = () => {
  selectedValues.value = [];
};
</script>
