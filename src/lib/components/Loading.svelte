<script lang="ts">
	export let size: 'sm' | 'md' | 'lg' = 'md';
	export let text: string | undefined = undefined;

	const sizeClasses = {
		sm: 'w-4 h-4 border-2',
		md: 'w-8 h-8 border-4',
		lg: 'w-12 h-12 border-4'
	};
</script>

<div class="loading-container flex flex-col items-center justify-center gap-3">
	<div class="spinner {sizeClasses[size]} border-primary-200 border-t-primary-600 rounded-full animate-spin" />
	{#if text}
		<p class="text-gray-500 text-sm">{text}</p>
	{/if}
</div>

<style>
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
