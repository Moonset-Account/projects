<script lang="ts">
	import { cart, cartSummary, type CartItem } from '$lib/stores';
	import { formatCurrency, formatDate } from '$lib/utils';
	
	export let isOpen: boolean;
	export let onClose: () => void;
	export let onCheckout: () => void;
	
	$: items = $cart.items;
	$: dateRange = $cart.dateRange;
	$: summary = $cartSummary;
	
	function removeItem(index: number) {
		cart.removeItem(index);
	}
	
	function updateQuantity(index: number, quantity: number) {
		cart.updateQuantity(index, Math.max(1, quantity));
	}
</script>

<div class="cart-sidebar-backdrop fixed inset-0 bg-black bg-opacity-50 z-40 {isOpen ? '' : 'hidden'}" on:click={onClose}></div>

<div class="cart-sidebar fixed top-0 right-0 w-full max-w-md h-full bg-white shadow-xl z-50 transform transition-transform duration-300 {isOpen ? 'translate-x-0' : 'translate-x-full'}">
	<div class="cart-header flex items-center justify-between p-4 border-b">
		<h2 class="text-lg font-semibold text-gray-800">购物车</h2>
		<button
			on:click={onClose}
			class="p-2 rounded-lg hover:bg-gray-100"
		>
			<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>
	</div>
	
	<div class="cart-content flex-1 overflow-y-auto p-4">
		{#if dateRange}
			<div class="date-range-info mb-4 p-3 bg-green-50 rounded-lg">
				<div class="flex items-center gap-2 text-sm">
					<svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
					</svg>
					<span class="text-gray-600">租期: </span>
					<span class="font-medium">{formatDate(dateRange.start)} - {formatDate(dateRange.end)}</span>
				</div>
				<div class="text-xs text-gray-500 mt-1">共 {summary.days} 天</div>
			</div>
		{:else}
			<div class="date-range-warning mb-4 p-3 bg-yellow-50 rounded-lg">
				<div class="flex items-center gap-2 text-sm">
					<svg class="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
					</svg>
					<span class="text-yellow-700">请先选择租期</span>
				</div>
			</div>
		{/if}
		
		{#if items.length === 0}
			<div class="empty-cart py-12 text-center">
				<svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
				</svg>
				<p class="text-gray-500">购物车是空的</p>
				<p class="text-gray-400 text-sm mt-1">快去选择装备吧</p>
			</div>
		{:else}
			<div class="cart-items space-y-4">
				{#each items as item, index}
					<div class="cart-item card p-3">
						<div class="flex items-start justify-between">
							<div class="flex-1 min-w-0">
								<div class="flex items-center gap-2">
									<h4 class="font-medium text-gray-800 truncate">{item.name}</h4>
									{#if item.isPackage}
										<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent text-white">
											套餐
										</span>
									{/if}
								</div>
								<div class="mt-1 text-sm text-gray-500">
									{formatCurrency(item.pricePerDay)}/天 · 押金 {formatCurrency(item.deposit)}
								</div>
								{#if dateRange}
									<div class="mt-1 text-sm text-gray-700">
										小计: {formatCurrency(item.pricePerDay * item.quantity * summary.days)}
									</div>
								{/if}
							</div>
							<div class="flex flex-col items-end gap-2">
								<button
									on:click={() => removeItem(index)}
									class="p-1 text-gray-400 hover:text-red-500"
								>
									<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
									</svg>
								</button>
								<div class="flex items-center gap-2">
									<button
										on:click={() => updateQuantity(index, item.quantity - 1)}
										class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50"
										disabled={item.quantity <= 1}
									>
										-
									</button>
									<span class="w-8 text-center font-medium">{item.quantity}</span>
									<button
										on:click={() => updateQuantity(index, item.quantity + 1)}
										class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50"
									>
										+
									</button>
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
	
	{#if items.length > 0}
		<div class="cart-footer border-t p-4 space-y-3">
			<div class="summary-row flex justify-between text-sm">
				<span class="text-gray-500">租金总计</span>
				<span class="font-medium">{formatCurrency(summary.totalPrice)}</span>
			</div>
			<div class="summary-row flex justify-between text-sm">
				<span class="text-gray-500">押金总计</span>
				<span class="font-medium text-orange-600">{formatCurrency(summary.totalDeposit)}</span>
			</div>
			<div class="summary-row flex justify-between text-lg font-semibold pt-2 border-t">
				<span>总计</span>
				<span class="text-primary">{formatCurrency(summary.totalPrice + summary.totalDeposit)}</span>
			</div>
			<button
				on:click={onCheckout}
				disabled={!dateRange}
				class="w-full py-3 bg-primary text-white rounded-lg font-medium
					hover:bg-green-600 transition-colors
					disabled:bg-gray-300 disabled:cursor-not-allowed"
			>
				确认租赁
			</button>
		</div>
	{/if}
</div>
