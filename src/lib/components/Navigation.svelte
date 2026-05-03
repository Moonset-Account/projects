<script lang="ts">
	import { page } from '$app/stores';
	import { Package, Calendar, Menu, X } from 'lucide-svelte';
	
	let mobileMenuOpen = false;
	
	const navItems = [
		{
			href: '/',
			label: '作品登记',
			icon: Package,
			description: '作品入库与烧制参数'
		},
		{
			href: '/scheduling',
			label: '窑炉排期',
			icon: Calendar,
			description: '批次排期与取件通知'
		}
	];
</script>

<nav class="bg-white shadow-md border-b border-amber-100 sticky top-0 z-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="flex items-center justify-between h-16">
			<!-- Logo -->
			<div class="flex items-center gap-3">
				<div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-orange-700 flex items-center justify-center">
					<div class="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center">
						<div class="w-3 h-3 rounded-full bg-orange-500"></div>
					</div>
				</div>
				<div>
					<h1 class="text-lg font-bold text-gray-900">陶艺工作室</h1>
					<p class="text-xs text-gray-500">窑炉排期系统</p>
				</div>
			</div>
			
			<!-- Desktop Navigation -->
			<div class="hidden md:flex items-center gap-2">
				{#each navItems as item}
					<a
						href={item.href}
						class="nav-link {$page.url.pathname === item.href
							? 'nav-link-active'
							: 'nav-link-inactive'}"
					>
						<svelte:component this={item.icon} class="w-4 h-4 inline mr-2" />
						{item.label}
					</a>
				{/each}
			</div>
			
			<!-- Mobile Menu Button -->
			<button
				type="button"
				class="md:hidden p-2 rounded-lg hover:bg-amber-100 transition-colors"
				on:click={() => (mobileMenuOpen = !mobileMenuOpen)}
			>
				{#if mobileMenuOpen}
					<X class="w-6 h-6 text-gray-700" />
				{:else}
					<Menu class="w-6 h-6 text-gray-700" />
				{/if}
			</button>
		</div>
		
		<!-- Mobile Navigation -->
		{#if mobileMenuOpen}
			<div class="md:hidden py-4 border-t border-amber-100 animate-fade-in">
				<div class="space-y-2">
					{#each navItems as item}
						<a
							href={item.href}
							class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {$page.url.pathname === item.href
								? 'bg-amber-100 text-amber-900'
								: 'text-gray-700 hover:bg-amber-50'}"
							on:click={() => (mobileMenuOpen = false)}
						>
							<svelte:component this={item.icon} class="w-5 h-5" />
							<div>
								<div class="font-medium">{item.label}</div>
								<div class="text-sm text-gray-500">{item.description}</div>
							</div>
						</a>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</nav>
