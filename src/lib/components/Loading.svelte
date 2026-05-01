<script lang="ts">
	export let size: 'sm' | 'md' | 'lg' = 'md';
	export let text: string = '加载中...';

	const sizeClasses = {
		sm: 'w-4 h-4 border-2',
		md: 'w-8 h-8 border-3',
		lg: 'w-12 h-12 border-4'
	};
</script>

<div class="loading-container">
	<div class={`spinner ${sizeClasses[size]}`}></div>
	{#if text}
		<p class="text">{text}</p>
	{/if}
</div>

<style>
	.loading-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		padding: 2rem;
	}

	.spinner {
		border-style: solid;
		border-color: #e5e7eb;
		border-top-color: #3b82f6;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	.text {
		margin: 0;
		color: #6b7280;
		font-size: 0.875rem;
	}

	@keyframes spin {
		0% {
			transform: rotate(0deg);
		}
		100% {
			transform: rotate(360deg);
		}
	}
</style>
