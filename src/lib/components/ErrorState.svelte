<script lang="ts">
	export let icon: string = '⚠️';
	export let title: string = '发生错误';
	export let description: string = '加载数据时出现错误，请稍后重试。';
	export let actionText: string = '重试';

	let dispatch = createEventDispatcher();
	import { createEventDispatcher } from 'svelte';
</script>

<div class="error-state">
	<div class="error-state-icon">{icon}</div>
	<h3>{title}</h3>
	<p class="text-sm text-secondary">{description}</p>
	<button class="btn btn-primary btn-sm mt-4" on:click={() => dispatch('retry')}>
		{actionText}
	</button>
</div>
