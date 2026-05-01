<div class="error-container">
	<div class="error-icon">⚠️</div>
	<h3 class="error-title">{title}</h3>
	<p class="error-description">{description}</p>
	{#if action}
		<button class="action-button" on:click={onAction}>{action}</button>
	{/if}
</div>

<style>
	.error-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem 2rem;
		text-align: center;
		min-height: 200px;
		background-color: #fef2f2;
		border-radius: 0.75rem;
		border: 1px solid #fecaca;
	}

	.error-icon {
		font-size: 4rem;
		margin-bottom: 1rem;
	}

	.error-title {
		font-size: 1.25rem;
		font-weight: 600;
		color: #991b1b;
		margin: 0 0 0.5rem 0;
	}

	.error-description {
		font-size: 1rem;
		color: #b91c1c;
		margin: 0 0 1.5rem 0;
	}

	.action-button {
		padding: 0.75rem 1.5rem;
		font-size: 1rem;
		font-weight: 500;
		color: white;
		background-color: #dc2626;
		border: none;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: background-color 0.2s;
	}

	.action-button:hover {
		background-color: #b91c1c;
	}

	.action-button:active {
		transform: scale(0.98);
	}
</style>

<script lang="ts">
	export let title: string = '出错了';
	export let description: string = '请稍后重试';
	export let action: string | undefined = '重试';
	export let onAction: () => void = () => {};
</script>
