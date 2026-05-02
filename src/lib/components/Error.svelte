<script lang="ts">
	export let message = '发生错误';
	export let retry: (() => void) | null = null;
</script>

<div class="error-container">
	<span class="error-icon">⚠️</span>
	<p class="error-message">{message}</p>
	{#if retry}
		<button class="retry-btn" on:click={retry}>重试</button>
	{/if}
</div>

<style>
	.error-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem;
		color: #dc2626;
	}

	.error-icon {
		font-size: 3rem;
		margin-bottom: 1rem;
	}

	.error-message {
		font-size: 1rem;
		color: #dc2626;
		margin-bottom: 1rem;
	}

	.retry-btn {
		padding: 0.5rem 1.5rem;
		background-color: #667eea;
		color: white;
		border: none;
		border-radius: 6px;
		cursor: pointer;
		font-size: 0.875rem;
		transition: background-color 0.2s ease;
	}

	.retry-btn:hover {
		background-color: #5a67d8;
	}
</style>
