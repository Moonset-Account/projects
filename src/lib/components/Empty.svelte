<script lang="ts">
	export let icon: string = '📭';
	export let title: string = '暂无数据';
	export let description: string | undefined = undefined;
</script>

<div class="empty-container flex flex-col items-center justify-center gap-3 p-8">
	<span class="text-6xl">{icon}</span>
	<h3 class="text-lg font-medium text-gray-700">{title}</h3>
	{#if description}
		<p class="text-sm text-gray-500 text-center">{description}</p>
	{/if}
</div>
