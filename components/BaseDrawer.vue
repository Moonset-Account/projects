<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="visible"
        class="drawer-overlay"
        @click="onOverlayClick"
      ></div>
    </Transition>
    
    <Transition name="slide">
      <div v-if="visible" class="drawer-panel">
        <div class="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div>
            <h2 class="text-lg font-semibold text-neutral-900">{{ title }}</h2>
            <p v-if="subtitle" class="text-sm text-neutral-500 mt-0.5">{{ subtitle }}</p>
          </div>
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            @click="$emit('close')"
          >
            <X class="h-5 w-5" />
            <span class="sr-only">关闭</span>
          </button>
        </div>
        
        <div class="flex-1 overflow-y-auto scrollbar-thin">
          <slot />
        </div>
        
        <div v-if="$slots.footer" class="border-t border-neutral-200 px-6 py-4">
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'

const props = defineProps<{
  visible: boolean
  title: string
  subtitle?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

function onOverlayClick() {
  emit('close')
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
</style>
