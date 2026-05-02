<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
</script>

<nav class="bg-gray-800 text-white">
  <div class="max-w-7xl mx-auto px-4">
    <div class="flex items-center justify-between h-16">
      <div class="flex items-center">
        <span class="font-bold text-xl">仓储货位管理系统</span>
      </div>
      <div class="flex space-x-4">
        <button
          class={`px-3 py-2 rounded-md text-sm font-medium ${
            $page.url.pathname === '/' ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
          }`}
          on:click={() => goto('/')}
        >
          货位地图
        </button>
        <button
          class={`px-3 py-2 rounded-md text-sm font-medium ${
            $page.url.pathname === '/scan' ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
          }`}
          on:click={() => goto('/scan')}
        >
          扫码出入库
        </button>
      </div>
    </div>
  </div>
</nav>

<main class="max-w-7xl mx-auto py-6 px-4">
  <slot />
</main>

<style>
  nav {
    position: sticky;
    top: 0;
    z-index: 50;
  }
</style>
