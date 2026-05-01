<script lang="ts">
	import { TABLE_STATUS_LABELS, TABLE_STATUS_COLORS, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '$lib/types';
	import type { TableWithOrders, OrderWithItems, CategoryWithDishes, Station, OrderItemWithDish, TableStatus, DishWithStation } from '$lib/types';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import ErrorDisplay from '$lib/components/ErrorDisplay.svelte';

	interface CartItem {
		dishId: string;
		dishName: string;
		price: number;
		quantity: number;
		notes: string;
	}

	interface PageData {
		tables: TableWithOrders[];
		categories: CategoryWithDishes[];
		stations: Station[];
		error?: string;
	}

	export let data: PageData;

	let loading = false;
	let selectedTable: TableWithOrders | null = null;
	let selectedCategory: string | null = null;
	let guestCount = 0;
	let orderNotes = '';
	let cartItems: CartItem[] = [];
	let actionMessage = '';
	let actionType: 'success' | 'error' = 'success';

	$: activeOrder = selectedTable?.orders?.[0] || null;
	$: cartTotal = cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

	$: groupedTables = (() => {
		const result: Record<string, TableWithOrders[]> = {};
		for (const table of data.tables) {
			const area = table.area || '其他';
			if (!result[area]) result[area] = [];
			result[area].push(table);
		}
		return result;
	})();

	$: dishesByCategory = data.categories.filter((cat) => cat.dishes.length > 0);

	async function selectTable(table: TableWithOrders) {
		selectedTable = table;
		if (table.orders.length > 0) {
			guestCount = table.orders[0].guestCount;
			orderNotes = table.orders[0].notes || '';
		} else {
			guestCount = 0;
			orderNotes = '';
		}
		cartItems = [];
	}

	function addToCart(dish: DishWithStation) {
		const existing = cartItems.find((item) => item.dishId === dish.id);
		if (existing) {
			existing.quantity++;
		} else {
			cartItems = [
				...cartItems,
				{
					dishId: dish.id,
					dishName: dish.name,
					price: Number(dish.price),
					quantity: 1,
					notes: ''
				}
			];
		}
	}

	function removeFromCart(dishId: string) {
		cartItems = cartItems.filter((item) => item.dishId !== dishId);
	}

	function updateCartQuantity(dishId: string, delta: number) {
		cartItems = cartItems
			.map((item) => {
				if (item.dishId === dishId) {
					return { ...item, quantity: Math.max(0, item.quantity + delta) };
				}
				return item;
			})
			.filter((item) => item.quantity > 0);
	}

	async function createOrder() {
		if (!selectedTable || cartItems.length === 0) return;

		loading = true;
		try {
			const response = await fetch('/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					tableId: selectedTable.id,
					guestCount,
					notes: orderNotes,
					items: cartItems.map((item) => ({
						dishId: item.dishId,
						quantity: item.quantity,
						notes: item.notes
					}))
				})
			});

			if (response.ok) {
				showMessage('订单创建成功！', 'success');
				cartItems = [];
				await refreshTables();
			} else {
				const error = await response.json();
				showMessage(error.message || '创建订单失败', 'error');
			}
		} catch (e) {
			showMessage('创建订单失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function addItemsToOrder() {
		if (!selectedTable || !activeOrder || cartItems.length === 0) return;

		loading = true;
		try {
			const response = await fetch(`/api/orders/${activeOrder.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					items: cartItems.map((item) => ({
						dishId: item.dishId,
						quantity: item.quantity,
						notes: item.notes
					}))
				})
			});

			if (response.ok) {
				showMessage('加菜成功！', 'success');
				cartItems = [];
				await refreshTables();
			} else {
				const error = await response.json();
				showMessage(error.message || '加菜失败', 'error');
			}
		} catch (e) {
			showMessage('加菜失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function cancelOrderItem(itemId: string) {
		loading = true;
		try {
			const response = await fetch(`/api/order-items/${itemId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ cancel: true })
			});

			if (response.ok) {
				showMessage('退菜成功！', 'success');
				await refreshTables();
			} else {
				const error = await response.json();
				showMessage(error.message || '退菜失败', 'error');
			}
		} catch (e) {
			showMessage('退菜失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function updateTableStatus(status: TableStatus) {
		if (!selectedTable) return;

		loading = true;
		try {
			const response = await fetch(`/api/tables/${selectedTable.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					status,
					currentGuestCount: guestCount,
					notes: orderNotes
				})
			});

			if (response.ok) {
				showMessage('桌台状态更新成功！', 'success');
				await refreshTables();
			} else {
				showMessage('更新状态失败', 'error');
			}
		} catch (e) {
			showMessage('更新状态失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function refreshTables() {
		try {
			const response = await fetch('/api/tables');
			if (response.ok) {
				const result = await response.json();
				data.tables = result.data as TableWithOrders[];
				if (selectedTable) {
					const updated = (result.data as TableWithOrders[]).find((t) => t.id === selectedTable!.id);
					if (updated) {
						selectedTable = updated;
						if (updated.orders.length > 0) {
							guestCount = updated.orders[0].guestCount;
							orderNotes = updated.orders[0].notes || '';
						}
					}
				}
			}
		} catch (e) {
			console.error('Failed to refresh tables:', e);
		}
	}

	function showMessage(message: string, type: 'success' | 'error') {
		actionMessage = message;
		actionType = type;
		setTimeout(() => {
			actionMessage = '';
		}, 3000);
	}

	function formatPrice(price: number | { toNumber: () => number }): string {
		const num = typeof price === 'number' ? price : price.toNumber();
		return `¥${num.toFixed(2)}`;
	}

	function toNumber(val: number | { toNumber: () => number }): number {
		return typeof val === 'number' ? val : val.toNumber();
	}
</script>

{#if data.error}
	<ErrorDisplay message={data.error} retry={() => location.reload()} />
{:else}
	<div class="page-container">
		<div class="left-panel">
			<div class="section-header">
				<h2>🪑 桌台状态</h2>
			</div>

			{#if data.tables.length === 0}
				<Empty icon="🪑" title="暂无桌台" description="请先添加桌台信息" />
			{:else}
				{#each Object.entries(groupedTables) as [area, tables]}
					<div class="area-group">
						<h3 class="area-title">{area}</h3>
						<div class="tables-grid">
							{#each tables as table}
								<button
									class="table-card {selectedTable?.id === table.id ? 'selected' : ''}"
									on:click={() => selectTable(table)}
								>
									<div class="table-status-dot {TABLE_STATUS_COLORS[table.status]}"></div>
									<div class="table-info">
										<span class="table-number">{table.tableNumber}</span>
										<span class="table-status">{TABLE_STATUS_LABELS[table.status]}</span>
									</div>
									{#if table.currentGuestCount > 0}
										<div class="table-guests">
											👥 {table.currentGuestCount}/{table.capacity}
										</div>
									{/if}
									{#if table.orders.length > 0}
										<div class="table-order-badge">
											{table.orders[0].items.filter((i) => i.status !== 'CANCELLED').length} 道菜
										</div>
									{/if}
								</button>
							{/each}
						</div>
					</div>
				{/each}
			{/if}
		</div>

		<div class="right-panel">
			{#if selectedTable}
				<div class="table-detail">
					<div class="detail-header">
						<div>
							<h2>桌台 {selectedTable.tableNumber}</h2>
							<p class="detail-subtitle">
								{selectedTable.area} · 容量 {selectedTable.capacity} 人
							</p>
						</div>
						<span class="status-badge {TABLE_STATUS_COLORS[selectedTable.status]}">
							{TABLE_STATUS_LABELS[selectedTable.status]}
						</span>
					</div>

					{#if activeOrder}
						<div class="order-info card">
							<div class="order-header">
								<h3>📋 当前订单</h3>
								<div class="order-meta">
									<span class="meta-badge">
										{ORDER_STATUS_LABELS[activeOrder.status]}
									</span>
									<span class="meta-badge {activeOrder.paymentStatus === 'PAID' ? 'paid' : ''}">
										{PAYMENT_STATUS_LABELS[activeOrder.paymentStatus]}
									</span>
								</div>
							</div>
							<div class="order-summary">
								<div class="summary-item">
									<span>订单号</span>
									<span class="strong">{activeOrder.orderNumber}</span>
								</div>
								<div class="summary-item">
									<span>用餐人数</span>
									<span>{activeOrder.guestCount} 人</span>
								</div>
								<div class="summary-item">
									<span>订单金额</span>
									<span class="total-price">{formatPrice(activeOrder.totalAmount)}</span>
								</div>
								{#if activeOrder.notes}
									<div class="summary-item notes">
										<span>备注</span>
										<span class="notes-text">{activeOrder.notes}</span>
									</div>
								{/if}
							</div>

							<div class="order-items">
								<h4>已点菜品</h4>
								{#if activeOrder.items.filter((i) => i.status !== 'CANCELLED').length === 0}
									<Empty icon="🍽️" title="暂无菜品" description="请添加菜品" />
								{:else}
									<div class="items-list">
										{#each activeOrder.items.filter((i) => i.status !== 'CANCELLED') as item}
											<div class="order-item">
												<div class="item-info">
													<span class="item-name">{item.dish.name}</span>
													<span class="item-quantity">x{item.quantity}</span>
													<span class="item-price">{formatPrice(toNumber(item.dish.price) * item.quantity)}</span>
												</div>
												<div class="item-status">
													<span class="status-tag">{ORDER_STATUS_LABELS[item.status as keyof typeof ORDER_STATUS_LABELS] || item.status}</span>
													{#if item.status === 'PENDING'}
														<button
															class="cancel-btn"
															on:click={() => cancelOrderItem(item.id)}
															disabled={loading}
														>
															退菜
														</button>
													{/if}
												</div>
												{#if item.notes}
													<p class="item-notes">备注: {item.notes}</p>
												{/if}
											</div>
										{/each}
									</div>
								{/if}
							</div>
						</div>
					{/if}

					<div class="dining-settings card">
						<h3>⚙️ 用餐设置</h3>
						<div class="settings-row">
							<label>
								用餐人数
								<div class="guest-control">
									<button
										class="control-btn"
										on:click={() => guestCount = Math.max(0, guestCount - 1)}
									>
										-
									</button>
									<span class="guest-count">{guestCount}</span>
									<button
										class="control-btn"
										on:click={() => guestCount = Math.min(selectedTable!.capacity, guestCount + 1)}
									>
										+
									</button>
								</div>
							</label>
						</div>
						<div class="settings-row">
							<label>
								订单备注
								<textarea
									bind:value={orderNotes}
									placeholder="请输入订单备注，如：不吃辣、加急等..."
									rows={2}
								></textarea>
							</label>
						</div>
					</div>

					<div class="dishes-menu card">
						<div class="menu-header">
							<h3>🍳 菜品菜单</h3>
							<div class="category-tabs">
								<button
									class="category-tab {selectedCategory === null ? 'active' : ''}"
									on:click={() => selectedCategory = null}
								>
									全部
								</button>
								{#each dishesByCategory as category}
									<button
										class="category-tab {selectedCategory === category.id ? 'active' : ''}"
										on:click={() => selectedCategory = category.id}
									>
										{category.name}
									</button>
								{/each}
							</div>
						</div>

						<div class="dishes-grid">
							{#each dishesByCategory as category}
								{#if selectedCategory === null || selectedCategory === category.id}
									<div class="category-section">
										{#if selectedCategory === null}
											<h4 class="category-label">{category.name}</h4>
										{/if}
										<div class="dishes-list">
											{#each category.dishes as dish}
												<button
													class="dish-card"
													on:click={() => addToCart(dish)}
												>
													<div class="dish-name">{dish.name}</div>
													<div class="dish-meta">
														<span class="dish-price">{formatPrice(dish.price)}</span>
														<span class="dish-station" style="color: {dish.station.color}">
															{dish.station.name}
														</span>
													</div>
												</button>
											{/each}
										</div>
									</div>
								{/if}
							{/each}
						</div>
					</div>

					{#if cartItems.length > 0}
						<div class="cart-panel card">
							<h3>🛒 购物车</h3>
							<div class="cart-items">
								{#each cartItems as item}
									<div class="cart-item">
										<div class="cart-item-info">
											<span class="cart-item-name">{item.dishName}</span>
											<span class="cart-item-price">{formatPrice(item.price)}</span>
										</div>
										<div class="cart-item-controls">
											<button
												class="control-btn small"
												on:click={() => updateCartQuantity(item.dishId, -1)}
											>
												-
											</button>
											<span class="cart-quantity">{item.quantity}</span>
											<button
												class="control-btn small"
												on:click={() => updateCartQuantity(item.dishId, 1)}
											>
												+
											</button>
											<button
												class="remove-btn"
												on:click={() => removeFromCart(item.dishId)}
											>
												×
											</button>
										</div>
									</div>
								{/each}
							</div>
							<div class="cart-footer">
								<div class="cart-total">
									<span>合计:</span>
									<span class="total-amount">{formatPrice(cartTotal)}</span>
								</div>
								<div class="cart-actions">
									{#if !activeOrder}
										<button
											class="action-btn primary"
											on:click={createOrder}
											disabled={loading || cartItems.length === 0}
										>
											{loading ? '处理中...' : '创建订单'}
										</button>
									{:else}
										<button
											class="action-btn primary"
											on:click={addItemsToOrder}
											disabled={loading || cartItems.length === 0}
										>
											{loading ? '处理中...' : '加菜'}
										</button>
									{/if}
								</div>
							</div>
						</div>
					{/if}

					<div class="quick-actions card">
						<h3>⚡ 快速操作</h3>
						<div class="actions-grid">
							{#if selectedTable.status === 'AVAILABLE'}
								<button
									class="action-btn"
									on:click={() => updateTableStatus('OCCUPIED')}
									disabled={loading}
								>
									🪑 开台
								</button>
							{/if}
							{#if selectedTable.status === 'OCCUPIED' || selectedTable.status === 'ORDERING'}
								<button
									class="action-btn"
									on:click={() => updateTableStatus('COOKING')}
									disabled={loading}
								>
									⏳ 确认下单
								</button>
							{/if}
							{#if selectedTable.status === 'COOKING'}
								<button
									class="action-btn"
									on:click={() => updateTableStatus('SERVING')}
									disabled={loading}
								>
									🍽️ 上菜中
								</button>
							{/if}
							{#if selectedTable.status === 'SERVING'}
								<button
									class="action-btn"
									on:click={() => updateTableStatus('PAYING')}
									disabled={loading}
								>
									💳 结账中
								</button>
							{/if}
							{#if selectedTable.status === 'PAYING' || selectedTable.status === 'COOKING' || selectedTable.status === 'SERVING'}
								<button
									class="action-btn success"
									on:click={() => updateTableStatus('CLEANING')}
									disabled={loading}
								>
									✅ 完成结账
								</button>
							{/if}
							{#if selectedTable.status === 'CLEANING'}
								<button
									class="action-btn success"
									on:click={() => updateTableStatus('AVAILABLE')}
									disabled={loading}
								>
									🧹 完成清扫
								</button>
							{/if}
						</div>
					</div>
				</div>
			{:else}
				<div class="empty-detail">
					<Empty icon="👆" title="请选择桌台" description="点击左侧桌台查看详情和点餐" />
				</div>
			{/if}
		</div>
	</div>
{/if}

{#if actionMessage}
	<div class="toast {actionType}">
		{actionType === 'success' ? '✅' : '❌'} {actionMessage}
	</div>
{/if}

<style>
	.page-container {
		display: grid;
		grid-template-columns: 320px 1fr;
		gap: 1.5rem;
		height: calc(100vh - 120px);
	}

	.left-panel {
		background: #ffffff;
		border-radius: 0.75rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		padding: 1rem;
		overflow-y: auto;
	}

	.right-panel {
		background: #ffffff;
		border-radius: 0.75rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		padding: 1rem;
		overflow-y: auto;
	}

	.section-header h2 {
		margin: 0 0 1rem 0;
		font-size: 1.125rem;
		font-weight: 600;
		color: #1f2937;
	}

	.area-group {
		margin-bottom: 1.5rem;
	}

	.area-title {
		margin: 0 0 0.75rem 0;
		font-size: 0.875rem;
		font-weight: 500;
		color: #6b7280;
		text-transform: uppercase;
	}

	.tables-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.5rem;
	}

	.table-card {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.75rem;
		border: 2px solid #e5e7eb;
		border-radius: 0.5rem;
		background: #ffffff;
		cursor: pointer;
		transition: all 0.2s;
		text-align: left;
	}

	.table-card:hover {
		border-color: #3b82f6;
		background: #eff6ff;
	}

	.table-card.selected {
		border-color: #3b82f6;
		background: #dbeafe;
	}

	.table-status-dot {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
	}

	.table-info {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.table-number {
		font-weight: 600;
		color: #1f2937;
	}

	.table-status {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.table-guests {
		font-size: 0.75rem;
		color: #4b5563;
	}

	.table-order-badge {
		font-size: 0.7rem;
		color: #059669;
		background: #d1fae5;
		padding: 0.125rem 0.5rem;
		border-radius: 0.25rem;
		width: fit-content;
	}

	.empty-detail {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
	}

	.table-detail {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.detail-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		padding-bottom: 1rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.detail-header h2 {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
		color: #1f2937;
	}

	.detail-subtitle {
		margin: 0.25rem 0 0 0;
		font-size: 0.875rem;
		color: #6b7280;
	}

	.status-badge {
		padding: 0.375rem 0.75rem;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: white;
	}

	.card {
		background: #f9fafb;
		border-radius: 0.5rem;
		padding: 1rem;
	}

	.card h3 {
		margin: 0 0 0.75rem 0;
		font-size: 1rem;
		font-weight: 600;
		color: #1f2937;
	}

	.order-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}

	.order-meta {
		display: flex;
		gap: 0.5rem;
	}

	.meta-badge {
		padding: 0.25rem 0.5rem;
		border-radius: 0.25rem;
		font-size: 0.75rem;
		font-weight: 500;
		background: #e5e7eb;
		color: #374151;
	}

	.meta-badge.paid {
		background: #d1fae5;
		color: #059669;
	}

	.order-summary {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.5rem;
		margin-bottom: 1rem;
		padding: 0.75rem;
		background: #ffffff;
		border-radius: 0.375rem;
	}

	.summary-item {
		display: flex;
		justify-content: space-between;
		font-size: 0.875rem;
	}

	.summary-item.notes {
		grid-column: 1 / -1;
		flex-direction: column;
		gap: 0.25rem;
	}

	.summary-item span:first-child {
		color: #6b7280;
	}

	.strong {
		font-weight: 600;
		color: #1f2937;
	}

	.total-price {
		font-weight: 600;
		color: #059669;
	}

	.notes-text {
		color: #374151;
		font-style: italic;
	}

	.order-items h4 {
		margin: 0 0 0.5rem 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
	}

	.items-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.order-item {
		padding: 0.75rem;
		background: #ffffff;
		border-radius: 0.375rem;
		border-left: 3px solid #3b82f6;
	}

	.item-info {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.item-name {
		font-weight: 500;
		color: #1f2937;
	}

	.item-quantity {
		color: #6b7280;
	}

	.item-price {
		font-weight: 500;
		color: #059669;
	}

	.item-status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.25rem;
	}

	.status-tag {
		font-size: 0.75rem;
		padding: 0.125rem 0.5rem;
		border-radius: 0.25rem;
		background: #e5e7eb;
		color: #374151;
	}

	.cancel-btn {
		padding: 0.125rem 0.5rem;
		font-size: 0.75rem;
		color: #dc2626;
		background: transparent;
		border: 1px solid #fecaca;
		border-radius: 0.25rem;
		cursor: pointer;
	}

	.cancel-btn:hover {
		background: #fef2f2;
	}

	.cancel-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.item-notes {
		margin: 0.25rem 0 0 0;
		font-size: 0.75rem;
		color: #9ca3af;
		font-style: italic;
	}

	.dining-settings {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.settings-row label {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #374151;
	}

	.guest-control {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.control-btn {
		width: 2rem;
		height: 2rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		background: #ffffff;
		cursor: pointer;
		font-size: 1rem;
		font-weight: 500;
	}

	.control-btn:hover {
		background: #f3f4f6;
	}

	.control-btn.small {
		width: 1.5rem;
		height: 1.5rem;
		font-size: 0.875rem;
	}

	.guest-count {
		min-width: 2rem;
		text-align: center;
		font-weight: 600;
		font-size: 1rem;
	}

	textarea {
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		resize: vertical;
	}

	textarea:focus {
		outline: none;
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.menu-header {
		margin-bottom: 1rem;
	}

	.category-tabs {
		display: flex;
		gap: 0.25rem;
		margin-top: 0.75rem;
		flex-wrap: wrap;
	}

	.category-tab {
		padding: 0.375rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		border: none;
		border-radius: 0.25rem;
		background: #e5e7eb;
		color: #374151;
		cursor: pointer;
		transition: all 0.2s;
	}

	.category-tab:hover {
		background: #d1d5db;
	}

	.category-tab.active {
		background: #3b82f6;
		color: white;
	}

	.dishes-grid {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.category-section {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.category-label {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 600;
		color: #6b7280;
		text-transform: uppercase;
	}

	.dishes-list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 0.5rem;
	}

	.dish-card {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.75rem;
		background: #ffffff;
		border: 1px solid #e5e7eb;
		border-radius: 0.375rem;
		cursor: pointer;
		transition: all 0.2s;
		text-align: left;
	}

	.dish-card:hover {
		border-color: #3b82f6;
		background: #eff6ff;
	}

	.dish-name {
		font-weight: 500;
		color: #1f2937;
		font-size: 0.875rem;
	}

	.dish-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.dish-price {
		font-weight: 600;
		color: #059669;
		font-size: 0.875rem;
	}

	.dish-station {
		font-size: 0.7rem;
		padding: 0.125rem 0.375rem;
		background: rgba(0, 0, 0, 0.05);
		border-radius: 0.25rem;
	}

	.cart-panel {
		border: 2px solid #3b82f6;
	}

	.cart-items {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.cart-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem;
		background: #ffffff;
		border-radius: 0.375rem;
	}

	.cart-item-info {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.cart-item-name {
		font-weight: 500;
		font-size: 0.875rem;
	}

	.cart-item-price {
		font-size: 0.75rem;
		color: #059669;
	}

	.cart-item-controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.cart-quantity {
		min-width: 1.5rem;
		text-align: center;
		font-weight: 600;
		font-size: 0.875rem;
	}

	.remove-btn {
		width: 1.5rem;
		height: 1.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border: none;
		border-radius: 0.25rem;
		background: #fef2f2;
		color: #dc2626;
		cursor: pointer;
		font-size: 1rem;
	}

	.remove-btn:hover {
		background: #fecaca;
	}

	.cart-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 0.75rem;
		border-top: 1px solid #e5e7eb;
	}

	.cart-total {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
	}

	.cart-total span:first-child {
		font-size: 0.875rem;
		color: #6b7280;
	}

	.total-amount {
		font-size: 1.25rem;
		font-weight: 600;
		color: #059669;
	}

	.cart-actions {
		display: flex;
		gap: 0.5rem;
	}

	.action-btn {
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
		font-weight: 500;
		border: none;
		border-radius: 0.375rem;
		cursor: pointer;
		transition: all 0.2s;
		background: #e5e7eb;
		color: #374151;
	}

	.action-btn:hover:not(:disabled) {
		background: #d1d5db;
	}

	.action-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.action-btn.primary {
		background: #3b82f6;
		color: white;
	}

	.action-btn.primary:hover:not(:disabled) {
		background: #2563eb;
	}

	.action-btn.success {
		background: #10b981;
		color: white;
	}

	.action-btn.success:hover:not(:disabled) {
		background: #059669;
	}

	.quick-actions .actions-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.toast {
		position: fixed;
		bottom: 2rem;
		left: 50%;
		transform: translateX(-50%);
		padding: 0.75rem 1.5rem;
		border-radius: 0.5rem;
		font-size: 0.875rem;
		font-weight: 500;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		animation: slideUp 0.3s ease;
		z-index: 1000;
	}

	.toast.success {
		background: #d1fae5;
		color: #065f46;
	}

	.toast.error {
		background: #fee2e2;
		color: #991b1b;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(1rem);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) translateY(0);
		}
	}
</style>
