<script lang="ts">
	import { Inbox, Package, Calendar, Bell } from 'lucide-svelte';
	
	export let type: 'works' | 'batches' | 'notifications' | 'default' = 'default';
	export let message: string = '暂无数据';
	export let description: string | null = null;
	
	const icons = {
		works: Package,
		batches: Calendar,
		notifications: Bell,
		default: Inbox
	};
	
	$: Icon = icons[type];
</script>

<div class="flex flex-col items-center justify-center py-16 px-4 text-center">
	<div class="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mb-6">
		<Icon class="w-10 h-10 text-amber-600" />
	</div>
	<h3 class="text-lg font-semibold text-gray-800 mb-2">{message}</h3>
	{#if description}
		<p class="text-gray-500 text-sm">{description}</p>
	{/if}
</div>
