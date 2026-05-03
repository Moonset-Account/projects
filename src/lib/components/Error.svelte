<script lang="ts">
	import { AlertTriangle, RefreshCw } from 'lucide-svelte';
	
	export let message: string = '加载失败';
	export let retry: (() => void) | null = null;
</script>

<div class="card">
	<div class="card-body">
		<div class="flex flex-col items-center justify-center py-8">
			<div class="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
				<AlertTriangle class="w-8 h-8 text-red-600" />
			</div>
			<h3 class="text-lg font-semibold text-gray-800 mb-2">{message}</h3>
			{#if retry}
				<button
					type="button"
					class="btn btn-outline mt-4"
					onclick={retry}
				>
					<RefreshCw class="w-4 h-4 mr-2" />
					重新加载
				</button>
			{/if}
		</div>
	</div>
</div>
