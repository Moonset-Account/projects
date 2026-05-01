<template>
  <div class="relative" v-click-outside="closeDropdown">
    <button
      type="button"
      class="inline-flex w-full items-center justify-between gap-3 rounded-lg border border-neutral-300 bg-white px-4 py-3 text-left shadow-sm hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      :disabled="disabled || isLoading"
      @click="toggleDropdown"
    >
      <div class="flex items-center gap-3 min-w-0">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100">
          <User class="h-5 w-5 text-primary-700" />
        </div>
        <div class="min-w-0">
          <template v-if="selectedCustomer">
            <p class="font-medium text-neutral-900 truncate">{{ selectedCustomer.name }}</p>
            <p class="text-xs text-neutral-500 truncate">
              {{ selectedCustomer.genderLabel }} · {{ selectedCustomer.measurementCount }}次量体
            </p>
          </template>
          <template v-else>
            <p class="text-neutral-500">选择客户</p>
            <p class="text-xs text-neutral-400">搜索或从列表中选择</p>
          </template>
        </div>
      </div>
      <ChevronDown
        class="h-5 w-5 text-neutral-400 transition-transform duration-200 shrink-0"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>
    
    <Transition name="dropdown">
      <div
        v-if="isOpen"
        class="absolute left-0 right-0 top-full mt-2 z-20 rounded-xl border border-neutral-200 bg-white shadow-dropdown overflow-hidden"
      >
        <div class="p-3 border-b border-neutral-100">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              v-model="searchQuery"
              placeholder="搜索客户姓名、电话..."
              class="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-10 pr-3 text-sm placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        </div>
        
        <div class="max-h-72 overflow-y-auto">
          <BaseLoading v-if="isLoading" text="加载中..." />
          
          <template v-else-if="filteredCustomers.length > 0">
            <button
              v-for="customer in filteredCustomers"
              :key="customer.id"
              type="button"
              class="w-full flex items-center gap-3 px-3 py-3 hover:bg-neutral-50 transition-colors text-left"
              :class="{
                'bg-primary-50': selectedCustomer?.id === customer.id
              }"
              @click="selectCustomer(customer)"
            >
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                <User class="h-5 w-5 text-neutral-500" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <p class="font-medium text-neutral-900 truncate">{{ customer.name }}</p>
                  <span
                    v-if="customer.measurementCount > 0"
                    class="badge badge-primary shrink-0"
                  >
                    {{ customer.measurementCount }}次
                  </span>
                </div>
                <p class="text-xs text-neutral-500 truncate">
                  {{ customer.genderLabel }} · {{ customer.phone || '未留电话' }}
                </p>
              </div>
            </button>
          </template>
          
          <template v-else>
            <div class="p-6 text-center">
              <UserX class="mx-auto h-8 w-8 text-neutral-300" />
              <p class="mt-2 text-sm text-neutral-500">未找到匹配的客户</p>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { User, ChevronDown, Search, UserX } from 'lucide-vue-next'
import type { Customer } from '~/types'
import { GENDER_LABELS } from '~/types'
import type { Gender } from '@prisma/client'

interface CustomerOption {
  id: string
  name: string
  phone: string | null
  gender: Gender | null
  genderLabel: string
  measurementCount: number
  patternCount: number
  notes: string | null
}

const props = defineProps<{
  customers: Array<Customer & {
    measurementCount: number
    patternCount: number
  }>
  selectedId?: string
  disabled?: boolean
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', customer: CustomerOption): void
}>()

const isOpen = ref(false)
const searchQuery = ref('')

const customerOptions = computed((): CustomerOption[] => {
  return props.customers.map(c => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    gender: c.gender,
    genderLabel: c.gender ? GENDER_LABELS[c.gender] : '未设置',
    measurementCount: c.measurementCount,
    patternCount: c.patternCount,
    notes: c.notes
  }))
})

const selectedCustomer = computed(() => {
  if (!props.selectedId) return null
  return customerOptions.value.find(c => c.id === props.selectedId) || null
})

const filteredCustomers = computed(() => {
  if (!searchQuery.value.trim()) return customerOptions.value
  
  const query = searchQuery.value.toLowerCase().trim()
  return customerOptions.value.filter(c => 
    c.name.toLowerCase().includes(query) ||
    (c.phone && c.phone.includes(query))
  )
})

function toggleDropdown() {
  if (props.disabled || props.isLoading) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    searchQuery.value = ''
  }
}

function closeDropdown() {
  isOpen.value = false
}

function selectCustomer(customer: CustomerOption) {
  emit('select', customer)
  isOpen.value = false
  searchQuery.value = ''
}

watch(() => props.selectedId, () => {
  isOpen.value = false
})
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
