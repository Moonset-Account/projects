<script lang="ts">
	export let icon: string = '📭';
	export let title: string = '暂无数据';
	export let description: string = '还没有任何数据，请添加后再查看。';
	export let actionText: string | undefined = undefined;

	let dispatch = createEventDispatcher();
	import { createEventDispatcher } from 'svelte';
</script>

<div class="empty-state">
	<div class="empty-state-icon">{icon}</div>
	<h3>{title}</h3>
	<p class="text-sm text-secondary">{description}</p>
	{#if actionText}
		<button class="btn btn-primary btn-sm mt-4" on:click={() => dispatch('action')}>
			{actionText}
		</button>
	{/if}
</div>
