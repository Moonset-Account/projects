<script lang="ts">
	import '../app.css';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { cartSummary } from '$lib/stores';
	import Toast from '$lib/components/Toast.svelte';
	
	$: currentPath = $page.url.pathname;
	$: summary = $cartSummary;
	
	let showMobileMenu = false;
</script>

<div class="min-h-screen flex flex-col bg-base-100">
	<nav class="bg-white shadow-sm sticky top-0 z-30">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex justify-between items-center h-16">
				<div class="flex items-center gap-2">
					<svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
					</svg>
					<h1 class="text-xl font-bold text-gray-800">露营装备租赁</h1>
				</div>
				
				<div class="hidden md:flex items-center gap-6">
					<a
						href="/"
						class="text-sm font-medium transition-colors
							{currentPath === '/' ? 'text-primary' : 'text-gray-600 hover:text-primary'}"
					>
						装备租赁
					</a>
					<a
						href="/inspection"
						class="text-sm font-medium transition-colors
							{currentPath === '/inspection' ? 'text-primary' : 'text-gray-600 hover:text-primary'}"
					>
						归还质检
					</a>
					<button
						on:click={() => goto('/cart')}
						class="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-primary bg-opacity-10 text-primary hover:bg-opacity-20 transition-colors"
					>
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
						</svg>
						<span class="text-sm font-medium">购物车</span>
						{#if summary.itemCount > 0}
							<span class="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-bold text-white bg-accent rounded-full">
								{summary.itemCount}
							</span>
						{/if}
					</button>
				</div>
				
				<div class="md:hidden">
					<button
						on:click={() => showMobileMenu = !showMobileMenu}
						class="p-2 rounded-lg hover:bg-gray-100"
					>
						<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							{#if showMobileMenu}
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
							{:else}
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
							{/if}
						</svg>
					</button>
				</div>
			</div>
		</div>
		
		{#if showMobileMenu}
			<div class="md:hidden border-t">
				<div class="px-4 py-3 space-y-2">
					<a
						href="/"
						class="block px-3 py-2 rounded-lg text-sm font-medium
							{currentPath === '/' ? 'bg-primary bg-opacity-10 text-primary' : 'text-gray-600 hover:bg-gray-50'}"
					>
						装备租赁
					</a>
					<a
						href="/inspection"
						class="block px-3 py-2 rounded-lg text-sm font-medium
							{currentPath === '/inspection' ? 'bg-primary bg-opacity-10 text-primary' : 'text-gray-600 hover:bg-gray-50'}"
					>
						归还质检
					</a>
					<button
						on:click={() => {
							goto('/cart');
							showMobileMenu = false;
						}}
						class="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-primary bg-opacity-10 text-primary"
					>
						<span class="text-sm font-medium">购物车</span>
						{#if summary.itemCount > 0}
							<span class="px-2 py-0.5 text-xs font-bold text-white bg-accent rounded-full">
								{summary.itemCount}
							</span>
						{/if}
					</button>
				</div>
			</div>
		{/if}
	</nav>
	
	<main class="flex-1">
		<slot />
	</main>
	
	<footer class="bg-white border-t py-6">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex flex-col md:flex-row justify-between items-center gap-4">
				<div class="flex items-center gap-2 text-gray-500 text-sm">
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
					</svg>
					<span>露营装备租赁系统</span>
				</div>
				<p class="text-gray-400 text-xs">© 2026 露营装备租赁系统. All rights reserved.</p>
			</div>
		</div>
	</footer>
</div>

<Toast />
