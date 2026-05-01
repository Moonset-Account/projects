<script lang="ts">
	import { browser } from '$app/environment';
	import { ORDER_ITEM_STATUS_LABELS } from '$lib/types';
	import type { Station, OrderWithTable, OrderItemStatus } from '$lib/types';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import ErrorDisplay from '$lib/components/ErrorDisplay.svelte';

	interface OrderItemExtended {
		id: string;
		orderId: string;
		dishId: string;
		quantity: number;
		notes: string | null;
		status: OrderItemStatus;
		callNumber: number | null;
		createdAt: Date;
		updatedAt: Date;
		cookingStartedAt: Date | null;
		completedAt: Date | null;
		calledAt: Date | null;
		dish: {
			id: string;
			name: string;
			price: number | { toNumber: () => number };
			stationId: string;
			station: {
				id: string;
				name: string;
				color: string;
			};
		};
		order: OrderWithTable;
		waitTime: number;
	}

	interface MergedItem {
		dishId: string;
		dishName: string;
		totalQuantity: number;
		items: OrderItemExtended[];
	}

	interface KitchenPageData {
		stations: Station[];
		activeOrders: OrderWithTable[];
		error?: string;
	}

	export let data: KitchenPageData;

	let loading = false;
	let selectedStation: Station | null = null;
	let viewMode: 'console' | 'display' = 'console';
	let currentCallNumber = 0;
	let actionMessage = '';
	let actionType: 'success' | 'error' = 'success';

	$: activeOrders = data.activeOrders || [];

	$: itemsByStation = (() => {
		if (!selectedStation) return [] as OrderItemExtended[];
		
		const result: OrderItemExtended[] = [];

		for (const order of activeOrders) {
			for (const item of order.items) {
				if (
					item.dish.stationId === selectedStation.id &&
					item.status !== 'CANCELLED' &&
					item.status !== 'DELIVERED'
				) {
					const waitTime = item.cookingStartedAt
						? Math.floor((Date.now() - item.cookingStartedAt.getTime()) / 1000)
						: 0;
					result.push({
						...item,
						order,
						waitTime
					} as unknown as OrderItemExtended);
				}
			}
		}

		const statusOrder: Record<string, number> = { PENDING: 0, COOKING: 1, COMPLETED: 2 };
		result.sort((a, b) => {
		const statusDiff = statusOrder[a.status] - statusOrder[b.status];
		if (statusDiff !== 0) return statusDiff;
		return a.createdAt.getTime() - b.createdAt.getTime();
	});

		return result;
	})();

	$: mergedItems = (() => {
		const result: Record<string, MergedItem> = {};
		for (const item of itemsByStation) {
			if (item.status === 'COMPLETED') continue;
			
			const key = item.dishId;
			if (!result[key]) {
				result[key] = {
					dishId: item.dishId,
					dishName: item.dish.name,
					totalQuantity: 0,
					items: []
				};
			}
			result[key].totalQuantity += item.quantity;
			result[key].items.push(item);
		}
		return result;
	})();

	$: pendingItems = itemsByStation.filter((item) => item.status === 'PENDING');
	$: cookingItems = itemsByStation.filter((item) => item.status === 'COOKING');
	$: completedItems = itemsByStation.filter((item) => item.status === 'COMPLETED');

	async function startCooking(itemId: string) {
		loading = true;
		try {
			const response = await fetch(`/api/order-items/${itemId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ status: 'COOKING' })
			});

			if (response.ok) {
				showMessage('开始制作', 'success');
				await refreshData();
			} else {
				showMessage('操作失败', 'error');
			}
		} catch (e) {
			showMessage('操作失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function completeItem(itemId: string) {
		loading = true;
		try {
			currentCallNumber++;
			const response = await fetch(`/api/order-items/${itemId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					status: 'COMPLETED',
					callNumber: currentCallNumber,
					calledAt: new Date()
				})
			});

			if (response.ok) {
				showMessage(`叫号 ${currentCallNumber} - 菜品完成`, 'success');
				await refreshData();
			} else {
				showMessage('操作失败', 'error');
			}
		} catch (e) {
			showMessage('操作失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function deliverItem(itemId: string) {
		loading = true;
		try {
			const response = await fetch(`/api/order-items/${itemId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ status: 'DELIVERED' })
			});

			if (response.ok) {
				showMessage('已上菜', 'success');
				await refreshData();
			} else {
				showMessage('操作失败', 'error');
			}
		} catch (e) {
			showMessage('操作失败', 'error');
		} finally {
			loading = false;
		}
	}

	async function startAllForDish(dishId: string) {
		const items = mergedItems[dishId]?.items.filter((item) => item.status === 'PENDING') || [];
		for (const item of items) {
			await startCooking(item.id);
		}
	}

	async function completeAllForDish(dishId: string) {
		const items = mergedItems[dishId]?.items.filter((item) => item.status === 'COOKING') || [];
		for (const item of items) {
			await completeItem(item.id);
		}
	}

	async function refreshData() {
		try {
			const response = await fetch('/api/orders');
			if (response.ok) {
				const result = await response.json();
				data.activeOrders = result.data.filter((order: OrderWithTable) =>
					['CONFIRMED', 'COOKING', 'PARTIALLY_COMPLETED'].includes(order.status)
				);
			}
		} catch (e) {
			console.error('Failed to refresh data:', e);
		}
	}

	function selectStation(station: Station) {
		selectedStation = station;
	}

	function showMessage(message: string, type: 'success' | 'error') {
		actionMessage = message;
		actionType = type;
		setTimeout(() => {
			actionMessage = '';
		}, 3000);
	}

	function formatTime(seconds: number): string {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	}

	function getWaitTimeClass(waitTime: number): string {
		if (waitTime > 600) return 'critical';
		if (waitTime > 300) return 'warning';
		return 'normal';
	}

	if (browser) {
		setInterval(async () => {
			await refreshData();
		}, 5000);
	}
</script>

{#if data.error}
	<ErrorDisplay message={data.error} retry={() => location.reload()} />
{:else}
	<div class="kitchen-page">
		<div class="kitchen-header">
			<div class="header-left">
				<h1>🍳 后厨控制台</h1>
				<div class="station-tabs">
					{#each data.stations as station}
						<button
							class="station-tab {selectedStation?.id === station.id ? 'active' : ''}"
							style="--station-color: {station.color}"
							on:click={() => selectStation(station)}
						>
							{station.name}
							<span class="station-count">
								{activeOrders
									.flatMap((o) => o.items)
									.filter(
										(i) =>
											i.dish.stationId === station.id &&
											i.status !== 'CANCELLED' &&
											i.status !== 'DELIVERED'
									).length}
							</span>
						</button>
					{/each}
				</div>
			</div>
			<div class="header-right">
				<button
					class="view-toggle {viewMode === 'display' ? 'active' : ''}"
					on:click={() => viewMode = viewMode === 'console' ? 'display' : 'console'}
				>
					{viewMode === 'console' ? '🖥️ 切换大屏' : '📋 切换操作台'}
				</button>
			</div>
		</div>

		{#if !selectedStation}
			<div class="empty-state">
				<Empty icon="👆" title="请选择档口" description="点击上方档口标签查看待处理订单" />
			</div>
		{:else}
			{#if viewMode === 'console'}
				<div class="console-view">
					<div class="queue-section">
						<div class="section-header">
							<h2>⏳ 待处理队列 ({pendingItems.length})</h2>
							{#if pendingItems.length > 0}
								<button
									class="batch-btn"
									on:click={() => {
										for (const item of pendingItems) {
											startCooking(item.id);
										}
									}}
									disabled={loading}
								>
									全部开始制作
								</button>
							{/if}
						</div>

						{#if pendingItems.length === 0}
							<Empty icon="✅" title="暂无待处理菜品" description="所有菜品已开始制作" />
						{:else}
							<div class="merged-list">
								{#each Object.values(mergedItems).filter((m) => m.items.some((i) => i.status === 'PENDING')) as merged}
									<div class="merged-card">
										<div class="merged-header">
											<span class="dish-name">{merged.dishName}</span>
											<span class="total-qty">共 {merged.totalQuantity} 份</span>
											<button
												class="action-btn start"
												on:click={() => startAllForDish(merged.dishId)}
												disabled={loading}
											>
												开始制作
											</button>
										</div>
										<div class="merged-items">
											{#each merged.items.filter((i) => i.status === 'PENDING') as item}
												<div class="item-row">
													<span class="table-number">桌台 {item.order.table.tableNumber}</span>
													<span class="item-qty">x{item.quantity}</span>
													<span class="order-time">
														{new Date(item.createdAt).toLocaleTimeString('zh-CN', {
															hour: '2-digit',
															minute: '2-digit'
														})}
													</span>
													{#if item.notes}
														<span class="item-notes">⚠️ {item.notes}</span>
													{/if}
													{#if item.order.notes}
														<span class="order-notes">📝 {item.order.notes}</span>
													{/if}
													<button
														class="single-action"
														on:click={() => startCooking(item.id)}
														disabled={loading}
													>
														制作
													</button>
												</div>
											{/each}
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</div>

					<div class="cooking-section">
						<div class="section-header">
							<h2>🔥 制作中 ({cookingItems.length})</h2>
						</div>

						{#if cookingItems.length === 0}
							<Empty icon="🍳" title="暂无制作中菜品" description="请从待处理队列开始制作" />
						{:else}
							<div class="cooking-grid">
								{#each cookingItems as item}
									<div class="cooking-card" class:warning={getWaitTimeClass(item.waitTime) === 'warning'} class:critical={getWaitTimeClass(item.waitTime) === 'critical'}>
										<div class="card-header">
											<span class="dish-name">{item.dish.name}</span>
											<span class="table-badge">桌台 {item.order.table.tableNumber}</span>
										</div>
										<div class="card-body">
											<div class="wait-time">
												<span class="time-label">制作时间</span>
												<span class="time-value {getWaitTimeClass(item.waitTime)}">
													{formatTime(item.waitTime)}
												</span>
											</div>
											<div class="quantity">
												<span>数量:</span>
												<span class="qty-value">{item.quantity} 份</span>
											</div>
											{#if item.notes || item.order.notes}
												<div class="notes-box">
													{#if item.notes}
														<p class="note-item">⚠️ {item.notes}</p>
													{/if}
													{#if item.order.notes}
														<p class="note-item">📝 {item.order.notes}</p>
													{/if}
												</div>
											{/if}
										</div>
										<div class="card-actions">
											<button
												class="complete-btn"
												on:click={() => completeItem(item.id)}
												disabled={loading}
											>
												✅ 完成
											</button>
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</div>

					<div class="completed-section">
						<div class="section-header">
							<h2>✅ 已完成 ({completedItems.length})</h2>
						</div>

						{#if completedItems.length === 0}
							<Empty icon="🍽️" title="暂无已完成菜品" description="完成的菜品将显示在这里" />
						{:else}
							<div class="completed-list">
								{#each completedItems.slice(-10) as item}
									<div class="completed-item">
										<div class="call-number" style="background: {selectedStation.color}">
											{#if item.callNumber}
												#{item.callNumber}
											{:else}
												#--
											{/if}
										</div>
										<div class="completed-info">
											<span class="dish-name">{item.dish.name}</span>
											<span class="table-info">
												桌台 {item.order.table.tableNumber} · x{item.quantity}
											</span>
										</div>
										<div class="completed-time">
											{new Date(item.completedAt || item.updatedAt).toLocaleTimeString('zh-CN', {
												hour: '2-digit',
												minute: '2-digit',
												second: '2-digit'
											})}
										</div>
										<button
											class="deliver-btn"
											on:click={() => deliverItem(item.id)}
											disabled={loading}
										>
											上菜
										</button>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			{:else}
				<div class="display-view">
					<div class="display-header">
						<div class="display-station-name" style="background: {selectedStation.color}">
							{selectedStation.name}
						</div>
						<div class="display-time">
							{new Date().toLocaleString('zh-CN', {
								year: 'numeric',
								month: '2-digit',
								day: '2-digit',
								hour: '2-digit',
								minute: '2-digit',
								second: '2-digit'
							})}
						</div>
					</div>

					<div class="display-content">
						{#if cookingItems.length > 0}
							<div class="display-section cooking">
								<h2 class="display-title">🔥 制作中</h2>
								<div class="display-grid">
									{#each cookingItems as item}
										<div class="display-card {getWaitTimeClass(item.waitTime)}">
											<div class="display-dish">{item.dish.name}</div>
											<div class="display-table">桌台 {item.order.table.tableNumber}</div>
											<div class="display-qty">x{item.quantity}</div>
											<div class="display-time">
												{formatTime(item.waitTime)}
											</div>
										</div>
									{/each}
								</div>
							</div>
						{/if}

						{#if completedItems.length > 0}
							<div class="display-section completed">
								<h2 class="display-title">✅ 已完成 (请取餐)</h2>
								<div class="display-grid">
									{#each completedItems.slice(-8) as item}
										<div class="display-card done">
											<div class="display-call-number">
												{#if item.callNumber}
													#{item.callNumber}
												{:else}
													#--
												{/if}
											</div>
											<div class="display-dish">{item.dish.name}</div>
											<div class="display-table">桌台 {item.order.table.tableNumber}</div>
										</div>
									{/each}
								</div>
							</div>
						{/if}

						{#if cookingItems.length === 0 && completedItems.length === 0}
							<div class="display-empty">
								<Empty icon="🍳" title="当前无订单" description="请稍候..." />
							</div>
						{/if}
					</div>
				</div>
			{/if}
		{/if}
	</div>
{/if}

{#if actionMessage}
	<div class="toast {actionType}">
		{actionType === 'success' ? '✅' : '❌'} {actionMessage}
	</div>
{/if}

<style>
	.kitchen-page {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		height: calc(100vh - 120px);
	}

	.kitchen-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.header-left {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.header-left h1 {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		color: #1f2937;
	}

	.station-tabs {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.station-tab {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
		font-weight: 500;
		border: 2px solid #e5e7eb;
		border-radius: 0.375rem;
		background: #ffffff;
		cursor: pointer;
		transition: all 0.2s;
	}

	.station-tab:hover {
		border-color: #9ca3af;
	}

	.station-tab.active {
		border-color: var(--station-color);
		background: color-mix(in srgb, var(--station-color) 15%, white);
	}

	.station-count {
		padding: 0.125rem 0.5rem;
		font-size: 0.7rem;
		font-weight: 600;
		background: #ef4444;
		color: white;
		border-radius: 0.25rem;
	}

	.header-right {
		display: flex;
		gap: 0.5rem;
	}

	.view-toggle {
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
		font-weight: 500;
		border: 2px solid #e5e7eb;
		border-radius: 0.375rem;
		background: #ffffff;
		cursor: pointer;
		transition: all 0.2s;
	}

	.view-toggle:hover {
		border-color: #3b82f6;
	}

	.view-toggle.active {
		background: #3b82f6;
		color: white;
		border-color: #3b82f6;
	}

	.empty-state {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.console-view {
		display: grid;
		grid-template-columns: 1fr 1fr 300px;
		gap: 1rem;
		flex: 1;
		overflow: hidden;
	}

	.queue-section,
	.cooking-section,
	.completed-section {
		background: #ffffff;
		border-radius: 0.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		padding: 1rem;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}

	.section-header h2 {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		color: #1f2937;
	}

	.batch-btn {
		padding: 0.375rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		border: none;
		border-radius: 0.25rem;
		background: #3b82f6;
		color: white;
		cursor: pointer;
		transition: all 0.2s;
	}

	.batch-btn:hover:not(:disabled) {
		background: #2563eb;
	}

	.batch-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.merged-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.merged-card {
		background: #f9fafb;
		border-radius: 0.375rem;
		border: 1px solid #e5e7eb;
		overflow: hidden;
	}

	.merged-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		background: #ffffff;
		border-bottom: 1px solid #e5e7eb;
	}

	.dish-name {
		flex: 1;
		font-weight: 600;
		color: #1f2937;
	}

	.total-qty {
		font-size: 0.875rem;
		font-weight: 500;
		color: #6b7280;
	}

	.action-btn {
		padding: 0.375rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		border: none;
		border-radius: 0.25rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.action-btn.start {
		background: #3b82f6;
		color: white;
	}

	.action-btn.start:hover:not(:disabled) {
		background: #2563eb;
	}

	.action-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.merged-items {
		display: flex;
		flex-direction: column;
	}

	.item-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		font-size: 0.8rem;
		border-bottom: 1px dashed #e5e7eb;
	}

	.item-row:last-child {
		border-bottom: none;
	}

	.table-number {
		font-weight: 500;
		color: #1f2937;
		min-width: 60px;
	}

	.item-qty {
		color: #6b7280;
		min-width: 30px;
	}

	.order-time {
		color: #9ca3af;
		font-size: 0.7rem;
	}

	.item-notes,
	.order-notes {
		color: #ef4444;
		font-size: 0.7rem;
		font-style: italic;
	}

	.single-action {
		margin-left: auto;
		padding: 0.25rem 0.5rem;
		font-size: 0.7rem;
		font-weight: 500;
		border: 1px solid #d1d5db;
		border-radius: 0.25rem;
		background: #ffffff;
		cursor: pointer;
		transition: all 0.2s;
	}

	.single-action:hover:not(:disabled) {
		background: #f3f4f6;
	}

	.single-action:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.cooking-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 0.75rem;
	}

	.cooking-card {
		background: #fef3c7;
		border-radius: 0.5rem;
		padding: 0.75rem;
		border-left: 4px solid #f59e0b;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		transition: all 0.2s;
	}

	.cooking-card.warning {
		background: #fed7d7;
		border-left-color: #f56565;
	}

	.cooking-card.critical {
		background: #feb2b2;
		border-left-color: #c53030;
		animation: pulse 1s infinite;
	}

	@keyframes pulse {
		0%, 100% {
			opacity: 1;
		}
		50% {
			opacity: 0.7;
		}
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.table-badge {
		padding: 0.125rem 0.5rem;
		font-size: 0.7rem;
		font-weight: 600;
		background: rgba(0, 0, 0, 0.1);
		border-radius: 0.25rem;
	}

	.card-body {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.wait-time,
	.quantity {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 0.875rem;
	}

	.time-label,
	.quantity span:first-child {
		color: #6b7280;
	}

	.time-value {
		font-weight: 600;
		font-size: 1.125rem;
	}

	.time-value.warning {
		color: #f56565;
	}

	.time-value.critical {
		color: #c53030;
		font-size: 1.25rem;
	}

	.qty-value {
		font-weight: 600;
		color: #1f2937;
	}

	.notes-box {
		background: rgba(0, 0, 0, 0.05);
		border-radius: 0.25rem;
		padding: 0.5rem;
		margin-top: 0.25rem;
	}

	.note-item {
		margin: 0;
		font-size: 0.75rem;
		color: #dc2626;
	}

	.card-actions {
		margin-top: auto;
	}

	.complete-btn {
		width: 100%;
		padding: 0.5rem;
		font-size: 0.875rem;
		font-weight: 600;
		border: none;
		border-radius: 0.25rem;
		background: #10b981;
		color: white;
		cursor: pointer;
		transition: all 0.2s;
	}

	.complete-btn:hover:not(:disabled) {
		background: #059669;
	}

	.complete-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.completed-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.completed-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.5rem;
		background: #d1fae5;
		border-radius: 0.375rem;
	}

	.call-number {
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		font-weight: 700;
		color: white;
	}

	.completed-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.table-info {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.completed-time {
		font-size: 0.75rem;
		color: #9ca3af;
		font-family: monospace;
	}

	.deliver-btn {
		padding: 0.25rem 0.5rem;
		font-size: 0.7rem;
		font-weight: 500;
		border: none;
		border-radius: 0.25rem;
		background: #3b82f6;
		color: white;
		cursor: pointer;
		transition: all 0.2s;
	}

	.deliver-btn:hover:not(:disabled) {
		background: #2563eb;
	}

	.deliver-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.display-view {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #1f2937;
		border-radius: 0.5rem;
		overflow: hidden;
	}

	.display-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem 2rem;
		background: #111827;
	}

	.display-station-name {
		padding: 0.75rem 1.5rem;
		font-size: 1.5rem;
		font-weight: 700;
		color: white;
		border-radius: 0.5rem;
	}

	.display-time {
		font-size: 1.25rem;
		font-weight: 500;
		color: #9ca3af;
		font-family: monospace;
	}

	.display-content {
		flex: 1;
		padding: 2rem;
		overflow-y: auto;
	}

	.display-section {
		margin-bottom: 2rem;
	}

	.display-section:last-child {
		margin-bottom: 0;
	}

	.display-title {
		margin: 0 0 1rem 0;
		font-size: 1.25rem;
		font-weight: 600;
		color: #f9fafb;
	}

	.display-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 1rem;
	}

	.display-card {
		background: #374151;
		border-radius: 0.75rem;
		padding: 1.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		transition: all 0.2s;
	}

	.display-card.warning {
		background: #78350f;
		border: 2px solid #f59e0b;
	}

	.display-card.critical {
		background: #7f1d1d;
		border: 2px solid #ef4444;
		animation: pulse 1s infinite;
	}

	.display-card.done {
		background: #065f46;
		border: 2px solid #10b981;
	}

	.display-call-number {
		font-size: 3rem;
		font-weight: 700;
		color: #fbbf24;
	}

	.display-dish {
		font-size: 1.25rem;
		font-weight: 600;
		color: #f9fafb;
		text-align: center;
	}

	.display-table {
		font-size: 1rem;
		color: #9ca3af;
	}

	.display-qty {
		font-size: 1rem;
		color: #d1d5db;
		font-weight: 500;
	}

	.display-time {
		font-size: 2rem;
		font-weight: 700;
		color: #fbbf24;
		font-family: monospace;
	}

	.display-card.critical .display-time {
		color: #ef4444;
	}

	.display-empty {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		color: #9ca3af;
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
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
		animation: slideUp 0.3s ease;
		z-index: 1000;
	}

	.toast.success {
		background: #059669;
		color: white;
	}

	.toast.error {
		background: #dc2626;
		color: white;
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
