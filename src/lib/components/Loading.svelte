<script lang="ts">
	import { Loader2 } from 'lucide-svelte';
	export let size: 'sm' | 'md' | 'lg' = 'md';
	
	const sizeClasses = {
		sm: 'w-4 h-4',
		md: 'w-8 h-8',
		lg: 'w-12 h-12'
	};
</script>

<div class="flex flex-col items-center justify-center py-12">
	<Loader2 class="{sizeClasses[size]} text-amber-600 animate-spin" />
	<p class="mt-4 text-gray-600">加载中...</p>
</div>
