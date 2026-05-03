<script lang="ts">
	export let title: string = '出错了';
	export let message: string = '无法加载数据，请稍后重试';
	export let onRetry: (() => void) | undefined = undefined;
</script>

<div class="error-state">
	<span class="error-icon">⚠️</span>
	<h3 class="error-title">{title}</h3>
	<p class="error-message">{message}</p>
	{#if onRetry}
		<button class="btn-secondary" on:click={onRetry}>
			重试
		</button>
	{/if}
</div>

<style>
	.error-icon {
		font-size: 48px;
		margin-bottom: 16px;
	}

	.error-title {
		color: #ef4444;
		font-size: 16px;
		font-weight: 600;
		margin: 0 0 8px 0;
	}

	.error-message {
		color: #64748b;
		font-size: 14px;
		margin: 0 0 16px 0;
	}
</style>
