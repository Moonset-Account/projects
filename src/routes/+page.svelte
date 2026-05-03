<script lang="ts">
	import { onMount } from 'svelte';
	import { cart, cartSummary, toastMessage } from '$lib/stores';
	import { formatCurrency, formatDate, type DateRange } from '$lib/utils';
	import type { GearItem, GearPackageWithItems } from '$lib/types';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import Calendar from '$lib/components/Calendar.svelte';
	import CartSidebar from '$lib/components/CartSidebar.svelte';
	
	let loading = true;
	let error: string | null = null;
	
	let gearItems: GearItem[] = [];
	let packages: GearPackageWithItems[] = [];
	
	let activeTab: 'gear' | 'package' = 'gear';
	let showCart = false;
	let searchQuery = '';
	let selectedType = '';
	let dateRange: DateRange | null = null;
	
	let conflictDates: Map<string, string[]> = new Map();
	
	$: filteredGear = gearItems.filter(item => {
		const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			(item.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
		const matchesType = !selectedType || item.type === selectedType;
		return matchesSearch && matchesType;
	});
	
	$: gearTypes = [...new Set(gearItems.map(item => item.type))];
	
	onMount(async () => {
		await loadData();
	});
	
	async function loadData() {
		loading = true;
		error = null;
		
		try {
			const [gearRes, packagesRes] = await Promise.all([
				fetch('/api/gear'),
				fetch('/api/packages?isActive=true')
			]);
			
			if (!gearRes.ok || !packagesRes.ok) {
				throw new Error('加载数据失败');
			}
			
			const gearData = await gearRes.json();
			const packagesData = await packagesRes.json();
			
			if (gearData.success) {
				gearItems = gearData.data;
			}
			
			if (packagesData.success) {
				packages = packagesData.data;
			}
			
			await loadConflicts();
		} catch (e) {
			error = e instanceof Error ? e.message : '加载数据失败';
		} finally {
			loading = false;
		}
	}
	
	async function loadConflicts() {
		try {
			const rentalsRes = await fetch('/api/rentals?status=ACTIVE&status=CONFIRMED&status=PENDING');
			if (rentalsRes.ok) {
				const data = await rentalsRes.json();
				if (data.success) {
					conflictDates.clear();
					for (const rental of data.data) {
						let current = new Date(rental.startDate);
						const end = new Date(rental.endDate);
						
						while (current <= end) {
							const dateStr = formatDate(current);
							const conflicts = conflictDates.get(dateStr) || [];
							conflicts.push(`${rental.user.name} 的订单`);
							conflictDates.set(dateStr, conflicts);
							current = new Date(current.getTime() + 24 * 60 * 60 * 1000);
						}
					}
				}
			}
		} catch (e) {
			console.error('加载冲突数据失败:', e);
		}
	}
	
	function handleDateSelect(range: DateRange) {
		dateRange = range;
		cart.setDateRange(range);
	}
	
	function addToCart(item: GearItem | GearPackageWithItems, isPackage: boolean = false) {
		if (isPackage) {
			const pkg = item as GearPackageWithItems;
			let totalPrice = 0;
			let totalDeposit = 0;
			
			for (const pi of pkg.items) {
				totalPrice += pi.gear.pricePerDay * pi.quantity * pkg.discountRate;
				totalDeposit += pi.gear.deposit * pi.quantity;
			}
			
			cart.addItem({
				gearId: pkg.id,
				quantity: 1,
				name: pkg.name,
				pricePerDay: totalPrice,
				deposit: totalDeposit,
				isPackage: true
			});
		} else {
			const gear = item as GearItem;
			cart.addItem({
				gearId: gear.id,
				quantity: 1,
				name: gear.name,
				pricePerDay: gear.pricePerDay,
				deposit: gear.deposit,
				isPackage: false
			});
		}
		
		toastMessage.set({ message: '已添加到购物车', type: 'success' });
	}
	
	async function handleCheckout() {
		if (!dateRange) {
			toastMessage.set({ message: '请先选择租期', type: 'error' });
			return;
		}
		
		const cartData = $cart;
		if (cartData.items.length === 0) {
			toastMessage.set({ message: '购物车为空', type: 'error' });
			return;
		}
		
		try {
			const checkoutRes = await fetch('/api/rentals', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					startDate: dateRange.start,
					endDate: dateRange.end,
					items: cartData.items.map(item => ({
						gearId: item.gearId,
						quantity: item.quantity
					})),
					userName: '测试用户',
					userPhone: '13800138000'
				})
			});
			
			const data = await checkoutRes.json();
			
			if (data.success) {
				toastMessage.set({ message: '租赁订单创建成功!', type: 'success' });
				cart.clear();
				showCart = false;
				await loadConflicts();
			} else {
				toastMessage.set({ message: data.error || '创建订单失败', type: 'error' });
			}
		} catch (e) {
			toastMessage.set({ message: '创建订单失败', type: 'error' });
		}
	}
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
	<div class="hero-section mb-8">
		<div class="card p-6 md:p-8 bg-gradient-to-r from-green-500 to-teal-500 text-white">
			<div class="flex flex-col md:flex-row items-center justify-between gap-6">
				<div>
					<h2 class="text-2xl md:text-3xl font-bold mb-2">开启户外探险之旅</h2>
					<p class="text-lg text-green-100 mb-4">精选露营装备，租期灵活，押金安全</p>
					<div class="flex flex-wrap gap-3">
						<div class="flex items-center gap-2 text-sm">
							<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
								<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
							</svg>
							<span>实时库存查询</span>
						</div>
						<div class="flex items-center gap-2 text-sm">
							<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
								<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
							</svg>
							<span>租期冲突检测</span>
						</div>
						<div class="flex items-center gap-2 text-sm">
							<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
								<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
							</svg>
							<span>押金安全管理</span>
						</div>
					</div>
				</div>
				<div class="flex-shrink-0">
					<svg class="w-32 h-32 text-green-200" fill="currentColor" viewBox="0 0 24 24">
						<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
					</svg>
				</div>
			</div>
		</div>
	</div>
	
	<div class="main-content grid grid-cols-1 lg:grid-cols-3 gap-6">
		<div class="lg:col-span-2">
			<div class="card p-4 mb-6">
				<div class="flex flex-col sm:flex-row gap-4">
					<div class="flex-1">
						<input
							type="text"
							bind:value={searchQuery}
							placeholder="搜索装备..."
							class="input w-full"
						/>
					</div>
					{#if gearTypes.length > 0}
						<select
							bind:value={selectedType}
							class="input sm:w-48"
						>
							<option value="">所有类型</option>
							{#each gearTypes as type}
								<option value={type}>{type}</option>
							{/each}
						</select>
					{/if}
				</div>
			</div>
			
			<div class="tab-container flex gap-2 mb-6">
				<button
					on:click={() => activeTab = 'gear'}
					class="flex-1 py-3 px-4 rounded-lg font-medium transition-all
						{activeTab === 'gear' 
							? 'bg-primary text-white shadow-md' 
							: 'bg-white text-gray-600 hover:bg-gray-50'}"
				>
					<span class="flex items-center justify-center gap-2">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37.996.608 2.296.07 2.572-1.065z" />
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
						</svg>
						单品装备
					</span>
				</button>
				<button
					on:click={() => activeTab = 'package'}
					class="flex-1 py-3 px-4 rounded-lg font-medium transition-all
						{activeTab === 'package' 
							? 'bg-accent text-white shadow-md' 
							: 'bg-white text-gray-600 hover:bg-gray-50'}"
				>
					<span class="flex items-center justify-center gap-2">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
						</svg>
						优惠套餐
						<span class="text-xs bg-white bg-opacity-20 px-2 py-0.5 rounded">省10%</span>
					</span>
				</button>
			</div>
			
			{#if loading}
				<Loading text="加载装备列表..." />
			{:else if error}
				<Error message={error} retry={loadData} />
			{:else if activeTab === 'gear' && filteredGear.length === 0}
				<Empty 
					title="暂无装备" 
					description={searchQuery || selectedType ? '没有找到匹配的装备' : '还没有添加装备'}
					icon="gear"
				/>
			{:else if activeTab === 'package' && packages.length === 0}
				<Empty 
					title="暂无套餐" 
					description="还没有添加套餐"
					icon="package"
				/>
			{:else}
				<div class="gear-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
					{#if activeTab === 'gear'}
						{#each filteredGear as gear}
							<div class="gear-card card card-hover overflow-hidden">
								<div class="gear-image h-40 bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center relative">
									{#if gear.imageUrl}
										<img src={gear.imageUrl} alt={gear.name} class="w-full h-full object-cover" />
									{:else}
										<svg class="w-16 h-16 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37.996.608 2.296.07 2.572-1.065z" />
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
										</svg>
									{/if}
									<div class="absolute top-2 right-2">
										<StatusBadge status={gear.status} />
									</div>
								</div>
								<div class="gear-content p-4">
									<div class="flex items-start justify-between mb-2">
										<div>
											<h3 class="font-semibold text-gray-800">{gear.name}</h3>
											<p class="text-xs text-gray-500 mt-1">{gear.type}</p>
										</div>
									</div>
									{#if gear.description}
										<p class="text-sm text-gray-600 mb-3 line-clamp-2">{gear.description}</p>
									{/if}
									<div class="flex items-center justify-between mt-4">
										<div>
											<span class="text-lg font-bold text-primary">
												{formatCurrency(gear.pricePerDay)}
											</span>
											<span class="text-xs text-gray-400">/天</span>
										</div>
										<button
											on:click={() => addToCart(gear, false)}
											class="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium
												hover:bg-green-600 transition-colors
												{gear.status !== 'AVAILABLE' ? 'opacity-50 cursor-not-allowed' : ''}"
											disabled={gear.status !== 'AVAILABLE'}
										>
											{gear.status === 'AVAILABLE' ? '加入购物车' : '不可用'}
										</button>
									</div>
									<div class="mt-3 pt-3 border-t border-gray-100">
										<div class="flex items-center justify-between text-xs text-gray-500">
											<span>押金: {formatCurrency(gear.deposit)}</span>
											{#if gear.sku}
												<span>SKU: {gear.sku}</span>
											{/if}
										</div>
									</div>
								</div>
							</div>
						{/each}
					{:else}
						{#each packages as pkg}
							{@const totalPrice = pkg.items.reduce((sum, item) => sum + item.gear.pricePerDay * item.quantity, 0)}
							{@const packagePrice = totalPrice * pkg.discountRate}
							<div class="package-card card card-hover overflow-hidden">
								<div class="package-image h-40 bg-gradient-to-br from-orange-100 to-orange-50 flex items-center justify-center relative">
									{#if pkg.imageUrl}
										<img src={pkg.imageUrl} alt={pkg.name} class="w-full h-full object-cover" />
									{:else}
										<svg class="w-16 h-16 text-orange-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
										</svg>
									{/if}
									<div class="absolute top-2 left-2">
										<span class="px-2 py-1 bg-accent text-white text-xs font-bold rounded-lg">
											优惠 {Math.round((1 - pkg.discountRate) * 100)}%
										</span>
									</div>
								</div>
								<div class="package-content p-4">
									<h3 class="font-semibold text-gray-800 mb-2">{pkg.name}</h3>
									{#if pkg.description}
										<p class="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.description}</p>
									{/if}
									
									<div class="package-items mb-4">
										<p class="text-xs text-gray-500 mb-2">包含装备:</p>
										<div class="flex flex-wrap gap-2">
											{#each pkg.items.slice(0, 3) as item}
												<span class="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
													{item.gear.name} x{item.quantity}
												</span>
											{/each}
											{#if pkg.items.length > 3}
												<span class="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
													+{pkg.items.length - 3} 件
												</span>
											{/if}
										</div>
									</div>
									
									<div class="flex items-center justify-between">
										<div>
											{#if packagePrice < totalPrice}
												<span class="text-sm text-gray-400 line-through mr-2">
													{formatCurrency(totalPrice)}
												</span>
											{/if}
											<span class="text-lg font-bold text-accent">
												{formatCurrency(packagePrice)}
											</span>
											<span class="text-xs text-gray-400">/天</span>
										</div>
										<button
											on:click={() => addToCart(pkg, true)}
											class="px-4 py-2 bg-accent text-white rounded-lg text-sm font-medium
												hover:bg-orange-600 transition-colors"
										>
											加入购物车
										</button>
									</div>
								</div>
							</div>
						{/each}
					{/if}
				</div>
			{/if}
		</div>
		
		<div class="lg:col-span-1">
			<div class="sticky top-20">
				<div class="card p-4 mb-4">
					<h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
						<svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
						</svg>
						选择租期
					</h3>
					<Calendar
						{dateRange}
						onSelect={handleDateSelect}
						conflicts={conflictDates}
					/>
				</div>
				
				<div class="card p-4">
					<h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
						<svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
						</svg>
						快速购物车
					</h3>
					
					{#if $cart.items.length === 0}
						<div class="text-center py-8">
							<svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
							</svg>
							<p class="text-gray-500 text-sm">购物车是空的</p>
							<p class="text-gray-400 text-xs mt-1">快去选择装备吧</p>
						</div>
					{:else}
						<div class="space-y-3 mb-4">
							{#each $cart.items as item, index}
								<div class="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
									<div class="flex-1 min-w-0">
										<div class="flex items-center gap-1">
											<p class="text-sm font-medium text-gray-800 truncate">{item.name}</p>
											{#if item.isPackage}
												<span class="inline-flex items-center px-1.5 py-0.5 bg-accent text-white text-xs rounded">
													套餐
												</span>
											{/if}
										</div>
										<p class="text-xs text-gray-500">
											{item.quantity} 件 x {formatCurrency(item.pricePerDay)}/天
										</p>
									</div>
									<button
										on:click={() => cart.removeItem(index)}
										class="p-1 text-gray-400 hover:text-red-500"
									>
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
										</svg>
									</button>
								</div>
							{/each}
						</div>
						
						{#if dateRange}
							<div class="border-t pt-4 space-y-2">
								<div class="flex justify-between text-sm">
									<span class="text-gray-500">租期</span>
									<span class="text-gray-700">{$cartSummary.days} 天</span>
								</div>
								<div class="flex justify-between text-sm">
									<span class="text-gray-500">租金</span>
									<span class="text-gray-700 font-medium">{formatCurrency($cartSummary.totalPrice)}</span>
								</div>
								<div class="flex justify-between text-sm">
									<span class="text-gray-500">押金</span>
									<span class="text-orange-600 font-medium">{formatCurrency($cartSummary.totalDeposit)}</span>
								</div>
								<div class="flex justify-between pt-2 border-t font-semibold">
									<span>总计</span>
									<span class="text-primary text-lg">
										{formatCurrency($cartSummary.totalPrice + $cartSummary.totalDeposit)}
									</span>
								</div>
							</div>
						{/if}
						
						<button
							on:click={handleCheckout}
							disabled={!dateRange}
							class="w-full mt-4 py-3 bg-primary text-white rounded-lg font-medium
								hover:bg-green-600 transition-colors
								disabled:bg-gray-300 disabled:cursor-not-allowed"
						>
							{#if !dateRange}
								请先选择租期
							{:else}
								确认租赁
							{/if}
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<CartSidebar
	isOpen={showCart}
	onClose={() => showCart = false}
	onCheckout={handleCheckout}
/>
