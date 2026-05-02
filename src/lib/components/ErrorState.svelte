<script lang="ts">
  export let message: string = '发生错误';
  export let onRetry: (() => void) | undefined = undefined;
</script>

<div class="flex flex-col items-center justify-center py-12">
  <svg class="h-16 w-16 text-red-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
  <h3 class="text-sm font-medium text-red-800 mb-1">发生错误</h3>
  <p class="text-sm text-red-600 mb-4">{message}</p>
  {#if onRetry}
    <button
      on:click={onRetry}
      class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
    >
      重试
    </button>
  {/if}
</div>
