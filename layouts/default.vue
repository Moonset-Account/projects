<template>
  <div class="min-h-screen bg-neutral-50 flex flex-col">
    <header class="border-b border-neutral-200 bg-white sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex h-16 items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100">
              <Scissors class="h-5 w-5 text-primary-700" />
            </div>
            <div class="hidden sm:block">
              <h1 class="text-lg font-semibold text-neutral-900">{{ appName }}</h1>
              <p class="text-xs text-neutral-500">量体数据与版型库系统</p>
            </div>
          </div>
          
          <nav class="hidden md:flex items-center gap-1">
            <NuxtLink
              to="/measurements"
              v-slot="{ navigate, isActive }"
            >
              <button
                type="button"
                @click="navigate"
                :class="[
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                ]"
              >
                <Ruler class="h-4 w-4" />
                量体数据
              </button>
            </NuxtLink>
            
            <NuxtLink
              to="/patterns"
              v-slot="{ navigate, isActive }"
            >
              <button
                type="button"
                @click="navigate"
                :class="[
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                ]"
              >
                <Package class="h-4 w-4" />
                版型库
              </button>
            </NuxtLink>
          </nav>
          
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <User class="h-4 w-4" />
              <span class="hidden sm:inline">管理员</span>
            </button>
          </div>
        </div>
      </div>
      
      <div class="md:hidden border-t border-neutral-200 bg-white">
        <div class="flex">
          <NuxtLink
            to="/measurements"
            class="flex-1"
            v-slot="{ navigate, isActive }"
          >
            <button
              type="button"
              @click="navigate"
              :class="[
                'flex w-full flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
                isActive ? 'text-primary-600' : 'text-neutral-500'
              ]"
            >
              <Ruler class="h-5 w-5" />
              量体数据
            </button>
          </NuxtLink>
          
          <NuxtLink
            to="/patterns"
            class="flex-1"
            v-slot="{ navigate, isActive }"
          >
            <button
              type="button"
              @click="navigate"
              :class="[
                'flex w-full flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
                isActive ? 'text-primary-600' : 'text-neutral-500'
              ]"
            >
              <Package class="h-5 w-5" />
              版型库
            </button>
          </NuxtLink>
        </div>
      </div>
    </header>
    
    <main class="flex-1">
      <slot />
    </main>
    
    <footer class="border-t border-neutral-200 bg-white py-4">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p class="text-center text-xs text-neutral-500">
          © 2025 私人定制服装工作室 · 量体数据与版型库系统
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { Scissors, Ruler, Package, User } from 'lucide-vue-next'

const runtimeConfig = useRuntimeConfig()
const appName = runtimeConfig.public.appName

useHead({
  titleTemplate: '%s - 私人定制服装工作室'
})
</script>
