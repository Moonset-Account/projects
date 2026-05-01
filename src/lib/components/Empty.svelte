<script lang="ts">
	export let icon: string = '📭';
	export let title: string = '暂无数据';
	export let description: string = '';
</script>

<div class="empty-container">
	<span class="icon">{icon}</span>
	<h3 class="title">{title}</h3>
	{#if description}
		<p class="description">{description}</p>
	{/if}
</div>

<style>
	.empty-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 3rem 2rem;
		text-align: center;
	}

	.icon {
		font-size: 3rem;
	}

	.title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		color: #374151;
	}

	.description {
		margin: 0;
		font-size: 0.875rem;
		color: #6b7280;
	}
</style>
