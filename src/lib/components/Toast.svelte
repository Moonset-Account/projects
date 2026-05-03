<script lang="ts">
	import { toastMessage } from '$lib/stores';
	
	$: message = $toastMessage;
	
	function getIcon(type: string) {
		if (type === 'success') {
			return `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
			</svg>`;
		}
		if (type === 'error') {
			return `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
			</svg>`;
		}
		return `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
		</svg>`;
	}
	
	function getBgClass(type: string) {
		if (type === 'success') return 'bg-green-500';
		if (type === 'error') return 'bg-red-500';
		return 'bg-blue-500';
	}
</script>

{#if message}
	<div class="toast-container fixed top-4 right-4 z-50 animate-bounce">
		<div class="toast-content flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg {getBgClass(message.type)} text-white">
			{@html getIcon(message.type)}
			<span>{message.message}</span>
			<button
				on:click={() => toastMessage.set(null)}
				class="ml-2 hover:opacity-80"
				aria-label="关闭提示"
			>
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</div>
	</div>
{/if}
