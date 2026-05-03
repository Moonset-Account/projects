<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0 flex items-center gap-2">
              <span class="text-2xl">🍽️</span>
              <span class="text-xl font-bold text-gray-900">小餐馆管理系统</span>
            </div>
            <div class="hidden sm:ml-8 sm:flex sm:space-x-4">
              <NuxtLink
                to="/"
                class="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                :class="$route.path === '/' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'"
              >
                <span class="mr-1">📋</span>
                菜品配方
              </NuxtLink>
              <NuxtLink
                to="/stock"
                class="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
                :class="$route.path === '/stock' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'"
              >
                <span class="mr-1">📦</span>
                备货计划
              </NuxtLink>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-sm text-gray-500">
              {{ formatDate(new Date()) }}
            </div>
          </div>
        </div>
      </div>
      <div class="sm:hidden border-t">
        <div class="px-2 pt-2 pb-3 space-y-1">
          <NuxtLink
            to="/"
            class="block px-3 py-2 rounded-md text-base font-medium"
            :class="$route.path === '/' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'"
          >
            <span class="mr-2">📋</span>菜品配方
          </NuxtLink>
          <NuxtLink
            to="/stock"
            class="block px-3 py-2 rounded-md text-base font-medium"
            :class="$route.path === '/stock' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'"
          >
            <span class="mr-2">📦</span>备货计划
          </NuxtLink>
        </div>
      </div>
    </nav>

    <main class="py-6">
      <NuxtPage />
    </main>

    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
const { formatDate } = useFormat();
</script>
