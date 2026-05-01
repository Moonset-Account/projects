<script lang="ts">
	export let error: string;
	export let onRetry?: () => void;
</script>

<div class="error">
	<div class="icon">⚠️</div>
	<p class="message">{error}</p>
	{#if onRetry}
		<button class="retry-btn" onclick={onRetry}>重试</button>
	{/if}
</div>

<style>
	.error {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 4rem 2rem;
		color: #e53935;
		background: rgba(229, 57, 53, 0.05);
		border-radius: 12px;
		border: 1px solid rgba(229, 57, 53, 0.2);
	}

	.icon {
		font-size: 3rem;
	}

	.message {
		margin-top: 1rem;
		font-size: 0.95rem;
		text-align: center;
	}

	.retry-btn {
		margin-top: 1.5rem;
		padding: 0.75rem 2rem;
		background: #e53935;
		color: white;
		border: none;
		border-radius: 8px;
		cursor: pointer;
		font-size: 0.95rem;
		transition: background 0.2s ease;
	}

	.retry-btn:hover {
		background: #c62828;
	}
</style>
