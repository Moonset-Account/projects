<script lang="ts">
	import '$lib/app.css';
	import Navigation from '$lib/components/Navigation.svelte';
</script>

<div class="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50">
	<Navigation />
	<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<slot />
	</main>
	
	<!-- Footer -->
	<footer class="mt-12 border-t border-amber-200 bg-white">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
			<div class="text-center text-sm text-gray-500">
				<p>陶艺工作室窑炉排期系统 © {new Date().getFullYear()}</p>
			</div>
		</div>
	</footer>
</div>
