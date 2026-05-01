<div class="page-container">
	{#if loading}
		<Loading message="加载中..." />
	{:else if error}
		<Error title="加载失败" description={error} action="重试" onAction={loadData} />
	{:else}
		<section class="section filter-section">
			<div class="filter-row">
				<div class="filter-group">
					<label class="filter-label">开始日期</label>
					<input
						type="date"
						class="filter-input"
						bind:value={startDate}
						on:change={loadData}
					/>
				</div>
				<div class="filter-group">
					<label class="filter-label">结束日期</label>
					<input
						type="date"
						class="filter-input"
						bind:value={endDate}
						on:change={loadData}
					/>
				</div>
				<div class="filter-group">
					<label class="filter-label">筛选类型</label>
					<select class="filter-select" bind:value={filterType} on:change={loadData}>
						<option value="all">全部订单</option>
						<option value="exception">异常订单</option>
					</select>
				</div>
			</div>
		</section>

		<section class="stats-section">
			<div class="stats-grid">
				<div class="stat-card">
					<div class="stat-icon">📦</div>
					<div class="stat-content">
						<div class="stat-value">{stats.totalOrders}</div>
						<div class="stat-label">总箱数</div>
					</div>
				</div>
				<div class="stat-card">
					<div class="stat-icon">⚖️</div>
					<div class="stat-content">
						<div class="stat-value">{stats.totalWeight.toFixed(1)}</div>
						<div class="stat-label">总重量 (kg)</div>
					</div>
				</div>
				<div class="stat-card">
					<div class="stat-icon">💰</div>
					<div class="stat-content">
						<div class="stat-value">¥{stats.totalPrice.toFixed(2)}</div>
						<div class="stat-label">总金额</div>
					</div>
				</div>
				<div class="stat-card warning">
					<div class="stat-icon">⚠️</div>
					<div class="stat-content">
						<div class="stat-value">{stats.exceptionOrders}</div>
						<div class="stat-label">异常单</div>
					</div>
				</div>
			</div>
		</section>

		{#if stats.specSummary && stats.specSummary.length > 0}
			<section class="section spec-summary-section">
				<h2 class="section-title">按规格汇总</h2>
				<div class="spec-summary-grid">
					{#each stats.specSummary as summary}
						<div class="spec-summary-card">
							<div class="spec-summary-name">{summary.specName}</div>
							<div class="spec-summary-details">
								<span class="spec-summary-item">
									<span class="spec-summary-label">箱数</span>
									<span class="spec-summary-value">{summary.count}</span>
								</span>
								<span class="spec-summary-item">
									<span class="spec-summary-label">重量</span>
									<span class="spec-summary-value">{summary.weight.toFixed(1)} kg</span>
								</span>
								<span class="spec-summary-item">
									<span class="spec-summary-label">金额</span>
									<span class="spec-summary-value">¥{summary.price.toFixed(2)}</span>
								</span>
							</div>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<section class="section orders-section">
			<h2 class="section-title">订单列表</h2>
			{#if orders.length === 0}
				<Empty title="暂无订单" description="该时间段内没有订单记录" icon="📋" />
			{:else}
				<div class="orders-list">
					{#each orders as order}
						<div class="order-card" class:exception={order.isException}>
							<div class="order-header">
								<div class="order-spec">{order.spec.name}</div>
								<div class="order-box">箱号: {order.boxNumber}</div>
							</div>
							<div class="order-details">
								<div class="order-detail-item">
									<span class="order-detail-label">重量</span>
									<span class="order-detail-value">{order.weight.toFixed(3)} kg</span>
								</div>
								<div class="order-detail-item">
									<span class="order-detail-label">单价</span>
									<span class="order-detail-value">¥{order.spec.pricePerKg.toFixed(2)}/kg</span>
								</div>
								<div class="order-detail-item total">
									<span class="order-detail-label">总价</span>
									<span class="order-detail-value">¥{order.price.toFixed(2)}</span>
								</div>
							</div>
							<div class="order-footer">
								<span class="order-time">
									{new Date(order.createdAt).toLocaleString('zh-CN')}
								</span>
								{#if order.isException}
									<span class="order-badge exception">异常</span>
								{/if}
							</div>
							{#if order.notes}
								<div class="order-notes">
									<span class="notes-label">备注:</span>
									<span class="notes-content">{order.notes}</span>
								</div>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>

<style>
	.page-container {
		max-width: 1200px;
		margin: 0 auto;
	}

	.section {
		background: white;
		border-radius: 0.75rem;
		padding: 1rem;
		margin-bottom: 1rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.section-title {
		font-size: 1rem;
		font-weight: 600;
		color: #374151;
		margin-bottom: 0.75rem;
	}

	.filter-section {
		position: sticky;
		top: 0;
		z-index: 10;
	}

	.filter-row {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	@media (min-width: 640px) {
		.filter-row {
			flex-direction: row;
			align-items: end;
			gap: 1rem;
		}

		.filter-group {
			flex: 1;
		}
	}

	.filter-group {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.filter-label {
		font-size: 0.875rem;
		font-weight: 500;
		color: #6b7280;
	}

	.filter-input,
	.filter-select {
		padding: 0.75rem;
		font-size: 1rem;
		border: 1px solid #e5e7eb;
		border-radius: 0.5rem;
		background: white;
		touch-action: manipulation;
	}

	.filter-input:focus,
	.filter-select:focus {
		outline: none;
		border-color: #059669;
		box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
	}

	.stats-section {
		margin-bottom: 1rem;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.75rem;
	}

	@media (min-width: 640px) {
		.stats-grid {
			grid-template-columns: repeat(4, 1fr);
		}
	}

	.stat-card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		background: white;
		border-radius: 0.75rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.stat-card.warning {
		background: #fef2f2;
	}

	.stat-icon {
		font-size: 2rem;
	}

	.stat-content {
		display: flex;
		flex-direction: column;
	}

	.stat-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: #059669;
	}

	.stat-card.warning .stat-value {
		color: #dc2626;
	}

	.stat-label {
		font-size: 0.875rem;
		color: #6b7280;
	}

	.spec-summary-grid {
		display: grid;
		grid-template-columns: repeat(1, 1fr);
		gap: 0.75rem;
	}

	@media (min-width: 640px) {
		.spec-summary-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	.spec-summary-card {
		background: #f9fafb;
		border-radius: 0.5rem;
		padding: 0.75rem;
	}

	.spec-summary-name {
		font-size: 1rem;
		font-weight: 600;
		color: #374151;
		margin-bottom: 0.5rem;
	}

	.spec-summary-details {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.spec-summary-item {
		display: flex;
		flex-direction: column;
	}

	.spec-summary-label {
		font-size: 0.75rem;
		color: #9ca3af;
	}

	.spec-summary-value {
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
	}

	.orders-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.order-card {
		background: #f9fafb;
		border-radius: 0.5rem;
		padding: 1rem;
		border-left: 4px solid #059669;
	}

	.order-card.exception {
		border-left-color: #dc2626;
		background: #fef2f2;
	}

	.order-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.order-spec {
		font-size: 1rem;
		font-weight: 600;
		color: #374151;
	}

	.order-box {
		font-size: 0.875rem;
		color: #6b7280;
	}

	.order-details {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		margin-bottom: 0.5rem;
	}

	.order-detail-item {
		display: flex;
		flex-direction: column;
	}

	.order-detail-item.total {
		flex: 1;
		text-align: right;
	}

	.order-detail-label {
		font-size: 0.75rem;
		color: #9ca3af;
	}

	.order-detail-value {
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
	}

	.order-detail-item.total .order-detail-value {
		color: #059669;
		font-size: 1rem;
	}

	.order-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.order-time {
		font-size: 0.75rem;
		color: #9ca3af;
	}

	.order-badge {
		padding: 0.125rem 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		border-radius: 0.25rem;
	}

	.order-badge.exception {
		background: #fee2e2;
		color: #dc2626;
	}

	.order-notes {
		margin-top: 0.5rem;
		padding: 0.5rem;
		background: #fef3c7;
		border-radius: 0.25rem;
		font-size: 0.875rem;
	}

	.notes-label {
		font-weight: 600;
		color: #92400e;
		margin-right: 0.25rem;
	}

	.notes-content {
		color: #78350f;
	}
</style>

<script lang="ts">
	import { onMount } from 'svelte';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';
	import type { Order, ProductSpec } from '@prisma/client';

	type OrderWithSpec = Order & { spec: ProductSpec };

	type Stats = {
		totalOrders: number;
		todayOrders: number;
		totalWeight: number;
		totalPrice: number;
		exceptionOrders: number;
		specSummary: {
			specName: string;
			count: number;
			weight: number;
			price: number;
		}[];
	};

	let loading = true;
	let error: string | null = null;
	let orders: OrderWithSpec[] = [];
	let stats: Stats = {
		totalOrders: 0,
		todayOrders: 0,
		totalWeight: 0,
		totalPrice: 0,
		exceptionOrders: 0,
		specSummary: []
	};

	let startDate = '';
	let endDate = '';
	let filterType = 'all';

	function formatDate(date: Date): string {
		return date.toISOString().split('T')[0];
	}

	async function loadData() {
		loading = true;
		error = null;
		try {
			let ordersUrl = '/api/orders';
			let statsUrl = '/api/stats';

			const params = new URLSearchParams();
			if (startDate) params.append('startDate', startDate);
			if (endDate) params.append('endDate', endDate);
			if (filterType === 'exception') params.append('isException', 'true');

			const queryString = params.toString();
			if (queryString) {
				ordersUrl += `?${queryString}`;
				statsUrl += `?${queryString}`;
			}

			const [ordersResponse, statsResponse] = await Promise.all([
				fetch(ordersUrl),
				fetch(statsUrl)
			]);

			if (!ordersResponse.ok || !statsResponse.ok) {
				throw new Error('获取数据失败');
			}

			orders = await ordersResponse.json();
			stats = await statsResponse.json();
		} catch (e) {
			error = e instanceof Error ? e.message : '加载失败';
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		const today = new Date();
		const weekAgo = new Date(today);
		weekAgo.setDate(weekAgo.getDate() - 7);

		startDate = formatDate(weekAgo);
		endDate = formatDate(today);

		loadData();
	});
</script>
