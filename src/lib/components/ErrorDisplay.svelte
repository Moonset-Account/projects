<script lang="ts">
	export let message: string = '发生了一个错误';
	export let retry: (() => void) | undefined = undefined;
</script>

<div class="error-container">
	<span class="icon">❌</span>
	<h3 class="title">{message}</h3>
	{#if retry}
		<button class="retry-button" on:click={retry}>
			重试
		</button>
	{/if}
</div>

<style>
	.error-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		padding: 2rem;
		text-align: center;
		background-color: #fef2f2;
		border-radius: 0.5rem;
		border: 1px solid #fecaca;
	}

	.icon {
		font-size: 2.5rem;
	}

	.title {
		margin: 0;
		font-size: 1rem;
		font-weight: 500;
		color: #dc2626;
	}

	.retry-button {
		padding: 0.5rem 1.5rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #ffffff;
		background-color: #dc2626;
		border: none;
		border-radius: 0.375rem;
		cursor: pointer;
		transition: background-color 0.2s;
	}

	.retry-button:hover {
		background-color: #b91c1c;
	}
</style>
