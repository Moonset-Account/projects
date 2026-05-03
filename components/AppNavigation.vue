<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 sm:hidden">
    <div class="flex justify-around items-center h-16">
      <NuxtLink 
        v-for="item in navItems" 
        :key="item.to" 
        :to="item.to"
        class="flex flex-col items-center justify-center w-full h-full transition-colors"
        :class="{
          'text-primary': isActive(item.to),
          'text-gray-500 hover:text-gray-700': !isActive(item.to)
        }"
      >
        <component :is="item.icon" class="w-6 h-6" />
        <span class="text-xs mt-1">{{ item.label }}</span>
      </NuxtLink>
    </div>
  </nav>

  <nav class="hidden sm:flex fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 z-30 flex-col p-4">
    <div class="space-y-2">
      <NuxtLink 
        v-for="item in navItems" 
        :key="item.to" 
        :to="item.to"
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
        :class="{
          'bg-primary/10 text-primary font-medium': isActive(item.to),
          'text-gray-600 hover:bg-gray-50 hover:text-gray-900': !isActive(item.to)
        }"
      >
        <component :is="item.icon" class="w-5 h-5" />
        <span>{{ item.label }}</span>
        <span v-if="item.badge" class="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
          {{ item.badge }}
        </span>
      </NuxtLink>
    </div>
    <div class="mt-auto">
      <div class="bg-gray-50 rounded-lg p-4">
        <p class="text-sm text-gray-500 mb-2">当前角色</p>
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
            <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-900">管理员</p>
            <p class="text-xs text-gray-500">拥有全部权限</p>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { markRaw, h } from 'vue'

const route = useRoute()

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

const navItems = [
  {
    label: '学员档案',
    to: '/',
    icon: markRaw(h('svg', {
      class: 'w-6 h-6',
      fill: 'none',
      stroke: 'currentColor',
      viewBox: '0 0 24 24'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'
      })
    ]))
  },
  {
    label: '班级点名',
    to: '/attendance',
    icon: markRaw(h('svg', {
      class: 'w-6 h-6',
      fill: 'none',
      stroke: 'currentColor',
      viewBox: '0 0 24 24'
    }, [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4'
      })
    ]))
  }
]
</script>
