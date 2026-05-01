<script lang="ts">
	export let message: string = '发生错误';
	export let onRetry: (() => void) | undefined = undefined;
</script>

<div class="error-container flex flex-col items-center justify-center gap-4 p-8">
	<span class="text-6xl">⚠️</span>
	<h3 class="text-lg font-medium text-danger-700">{message}</h3>
	{#if onRetry}
		<button
			on:click={onRetry}
			class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
		>
			重试
		</button>
	{/if}
</div>
