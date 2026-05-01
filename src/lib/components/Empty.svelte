<div class="empty-container">
	<div class="empty-icon">{@html icon}</div>
	<h3 class="empty-title">{title}</h3>
	<p class="empty-description">{description}</p>
	{#if action}
		<button class="action-button" on:click={onAction}>{action}</button>
	{/if}
</div>

<style>
	.empty-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem 2rem;
		text-align: center;
		min-height: 200px;
	}

	.empty-icon {
		font-size: 4rem;
		opacity: 0.5;
		margin-bottom: 1rem;
	}

	.empty-title {
		font-size: 1.25rem;
		font-weight: 600;
		color: #374151;
		margin: 0 0 0.5rem 0;
	}

	.empty-description {
		font-size: 1rem;
		color: #9ca3af;
		margin: 0 0 1.5rem 0;
	}

	.action-button {
		padding: 0.75rem 1.5rem;
		font-size: 1rem;
		font-weight: 500;
		color: white;
		background-color: #059669;
		border: none;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: background-color 0.2s;
	}

	.action-button:hover {
		background-color: #047857;
	}

	.action-button:active {
		transform: scale(0.98);
	}
</style>

<script lang="ts">
	export let title: string = '暂无数据';
	export let description: string = '';
	export let icon: string = '📦';
	export let action: string | undefined = undefined;
	export let onAction: () => void = () => {};
</script>
