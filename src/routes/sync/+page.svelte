<script lang="ts">
	import { onMount } from 'svelte';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';
	import InventoryRow from '$lib/components/InventoryRow.svelte';
	import PriceHistoryRow from '$lib/components/PriceHistoryRow.svelte';
	import OperationLogRow from '$lib/components/OperationLogRow.svelte';
	import PriceTrendChart from '$lib/components/PriceTrendChart.svelte';
	import { mockBooks, mockPlatforms, mockInventories, mockPriceHistories, mockOperationLogs, mockPriceTrendData } from '$lib/mockData';
	import type { Inventory, PriceHistory, OperationLog } from '$lib/types';

	enum ActiveTab {
		Inventory = 'inventory',
		History = 'history',
		Logs = 'logs'
	}

	let activeTab: ActiveTab = ActiveTab.Inventory;
	let loading: boolean = false;
	let error: string | null = null;
	let selectedPlatformIds: string[] = [];
	let selectedInventoryIds: string[] = [];
	let searchQuery: string = '';
	let showBatchEdit: boolean = false;
	let batchNewPrice: number = 0;
	let batchReason: string = '';

	$: filteredInventories = mockInventories.filter((inv) => {
		const book = mockBooks.find((b) => b.id === inv.bookId);
		const matchesPlatform =
			selectedPlatformIds.length === 0 || selectedPlatformIds.includes(inv.platformId);
		const matchesSearch =
			!searchQuery ||
			(book &&
				(book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					book.isbn.includes(searchQuery)));
		return matchesPlatform && matchesSearch;
	});

	$: filteredPriceHistories = mockPriceHistories.filter((h) => {
		const book = mockBooks.find((b) => b.id === h.bookId);
		const matchesPlatform =
			selectedPlatformIds.length === 0 || selectedPlatformIds.includes(h.platformId);
		const matchesSearch =
			!searchQuery ||
			(book &&
				(book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					book.isbn.includes(searchQuery)));
		return matchesPlatform && matchesSearch;
	});

	$: filteredOperationLogs = mockOperationLogs.filter((log) => {
		const book = log.bookId ? mockBooks.find((b) => b.id === log.bookId) : null;
		const matchesPlatform =
			selectedPlatformIds.length === 0 ||
			(log.platformId && selectedPlatformIds.includes(log.platformId));
		const matchesSearch =
			!searchQuery ||
			(book &&
				(book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					book.isbn.includes(searchQuery)));
		return matchesPlatform && matchesSearch;
	});

	$: allInventoriesSelected =
		filteredInventories.length > 0 &&
		filteredInventories.every((inv) => selectedInventoryIds.includes(inv.id));

	const togglePlatform = (platformId: string) => {
		if (selectedPlatformIds.includes(platformId)) {
			selectedPlatformIds = selectedPlatformIds.filter((id) => id !== platformId);
		} else {
			selectedPlatformIds = [...selectedPlatformIds, platformId];
		}
	};

	const toggleInventory = (inventoryId: string) => {
		if (selectedInventoryIds.includes(inventoryId)) {
			selectedInventoryIds = selectedInventoryIds.filter((id) => id !== inventoryId);
		} else {
			selectedInventoryIds = [...selectedInventoryIds, inventoryId];
		}
	};

	const toggleAllInventories = () => {
		if (allInventoriesSelected) {
			selectedInventoryIds = [];
		} else {
			selectedInventoryIds = filteredInventories.map((inv) => inv.id);
		}
	};

	const handleBatchEdit = async () => {
		if (selectedInventoryIds.length === 0) {
			error = '请先选择要修改的库存记录';
			return;
		}

		if (batchNewPrice <= 0) {
			error = '请输入有效的价格';
			return;
		}

		loading = true;
		error = null;

		await new Promise((resolve) => setTimeout(resolve, 1500));

		loading = false;
		showBatchEdit = false;
		batchNewPrice = 0;
		batchReason = '';
		selectedInventoryIds = [];
	};

	const getBookById = (id: string) => mockBooks.find((b) => b.id === id);
	const getPlatformById = (id: string) => mockPlatforms.find((p) => p.id === id);

	onMount(() => {
		// 初始化加载数据
	});
</script>

<div class="page-container">
	<div class="page-header">
		<h1>📊 多平台同步库存与调价历史</h1>
		<p class="subtitle">统一管理各平台库存，追踪价格调整历史</p>
	</div>

	<!-- 异常提示条 -->
	{#if mockInventories.some((inv) => inv.isLowStock) || mockOperationLogs.some((log) => log.status === 'failed')}
		<div class="alert-bar">
			<div class="alert-item warning">
				<span class="alert-icon">⚠️</span>
				<span>有 {mockInventories.filter((inv) => inv.isLowStock).length} 个平台库存不足</span>
			</div>
			<div class="alert-item error">
				<span class="alert-icon">❌</span>
				<span>有 {mockOperationLogs.filter((log) => log.status === 'failed').length} 个操作失败</span>
			</div>
		</div>
	{/if}

	<!-- 筛选和搜索区 -->
	<div class="filter-section">
		<div class="search-box">
			<input
				type="text"
				bind:value={searchQuery}
				placeholder="搜索图书名称或ISBN..."
				class="search-input"
			/>
		</div>
		<div class="platform-filter">
			<span class="filter-label">平台筛选:</span>
			{#each mockPlatforms as platform}
				<button
					class="platform-filter-btn {selectedPlatformIds.includes(platform.id) ? 'active' : ''}"
					onclick={() => togglePlatform(platform.id)}
					style="--platform-color: {platform.color}"
				>
					{platform.icon} {platform.name}
				</button>
			{/each}
		</div>
	</div>

	<!-- 标签页导航 -->
	<div class="tab-nav">
		<button
			class="tab-btn {activeTab === ActiveTab.Inventory ? 'active' : ''}"
			onclick={() => (activeTab = ActiveTab.Inventory)}
		>
			<span>📦</span>
			<span>库存管理</span>
			<span class="tab-count">{filteredInventories.length}</span>
		</button>
		<button
			class="tab-btn {activeTab === ActiveTab.History ? 'active' : ''}"
			onclick={() => (activeTab = ActiveTab.History)}
		>
			<span>📈</span>
			<span>调价历史</span>
			<span class="tab-count">{filteredPriceHistories.length}</span>
		</button>
		<button
			class="tab-btn {activeTab === ActiveTab.Logs ? 'active' : ''}"
			onclick={() => (activeTab = ActiveTab.Logs)}
		>
			<span>📋</span>
			<span>操作日志</span>
			<span class="tab-count">{filteredOperationLogs.length}</span>
		</button>
	</div>

	<!-- 批量操作区 -->
	{#if activeTab === ActiveTab.Inventory && selectedInventoryIds.length > 0}
		<div class="batch-action-bar">
			<span class="selected-count">已选择 {selectedInventoryIds.length} 项</span>
			<button class="batch-btn primary" onclick={() => (showBatchEdit = true)}>
				💰 批量改价
			</button>
			<button class="batch-btn secondary" onclick={() => (selectedInventoryIds = [])}>
				取消选择
			</button>
		</div>
	{/if}

	<!-- 内容区 -->
	<div class="content-area">
		{#if activeTab === ActiveTab.Inventory}
			<!-- 库存表格 -->
			<div class="table-container">
				{#if loading}
					<Loading loading={true} message="加载库存数据中..." />
				{:else if error}
					<Error error={error} onRetry={() => (error = null)} />
				{:else if filteredInventories.length === 0}
					<Empty message="暂无库存数据" icon="📦" />
				{:else}
					<table class="data-table">
						<thead>
							<tr>
								<th class="select-col">
									<input type="checkbox" checked={allInventoriesSelected} on:change={toggleAllInventories} />
								</th>
								<th>图书</th>
								<th>平台</th>
								<th>库存数量</th>
								<th>库存范围</th>
								<th>状态</th>
								<th>最后检查</th>
								<th>操作</th>
							</tr>
						</thead>
						<tbody>
							{#each filteredInventories as inventory}
								{@const book = getBookById(inventory.bookId)}
								{@const platform = getPlatformById(inventory.platformId)}
								{#if book && platform}
									<InventoryRow
										inventory={inventory}
										platform={platform}
										book={book}
										isSelected={selectedInventoryIds.includes(inventory.id)}
										onSelect={() => toggleInventory(inventory.id)}
									/>
								{/if}
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		{:else if activeTab === ActiveTab.History}
			<!-- 调价历史表格 -->
			<div class="table-container">
				{#if loading}
					<Loading loading={true} message="加载调价历史中..." />
				{:else if filteredPriceHistories.length === 0}
					<Empty message="暂无调价历史" icon="📈" />
				{:else}
					<table class="data-table">
						<thead>
							<tr>
								<th>时间</th>
								<th>图书</th>
								<th>平台</th>
								<th>价格变化</th>
								<th>变动幅度</th>
								<th>原因</th>
								<th>操作人</th>
								<th>状态</th>
							</tr>
						</thead>
						<tbody>
							{#each filteredPriceHistories as history}
								{@const book = getBookById(history.bookId)}
								{@const platform = getPlatformById(history.platformId)}
								<PriceHistoryRow
									history={history}
									book={book || null}
									platform={platform || null}
								/>
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		{:else if activeTab === ActiveTab.Logs}
			<!-- 操作日志表格 -->
			<div class="table-container">
				{#if loading}
					<Loading loading={true} message="加载操作日志中..." />
				{:else if filteredOperationLogs.length === 0}
					<Empty message="暂无操作日志" icon="📋" />
				{:else}
					<table class="data-table">
						<thead>
							<tr>
								<th>时间</th>
								<th>操作</th>
								<th>图书</th>
								<th>平台</th>
								<th>详情</th>
								<th>操作人</th>
								<th>状态</th>
							</tr>
						</thead>
						<tbody>
							{#each filteredOperationLogs as log}
								{@const book = log.bookId ? getBookById(log.bookId) : null}
								{@const platform = log.platformId ? getPlatformById(log.platformId) : null}
								<OperationLogRow log={log} book={book} platform={platform} />
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		{/if}
	</div>

	<!-- 毛利变化图 -->
	<div class="chart-section">
		<div class="chart-card">
			<h3>📊 毛利变化趋势</h3>
			<PriceTrendChart data={mockPriceTrendData} title="近7天毛利变化" />
		</div>
	</div>
</div>

<!-- 批量改价弹窗 -->
{#if showBatchEdit}
	<div class="modal-overlay" onclick={() => (showBatchEdit = false)}></div>
	<div class="modal">
		<div class="modal-header">
			<h3>批量改价</h3>
			<button class="close-btn" onclick={() => (showBatchEdit = false)}>✕</button>
		</div>
		<div class="modal-body">
			<p class="modal-hint">已选择 {selectedInventoryIds.length} 个平台的库存进行批量改价</p>

			<div class="form-group">
				<label>新价格</label>
				<div class="input-wrapper">
					<span class="prefix">¥</span>
					<input
						type="number"
						bind:value={batchNewPrice}
						step="0.01"
						min="0"
						placeholder="请输入新价格"
					/>
				</div>
			</div>

			<div class="form-group">
				<label>改价原因</label>
				<textarea
					bind:value={batchReason}
					placeholder="请输入改价原因（可选）"
					rows={3}
				></textarea>
			</div>

			{#if error}
				<div class="error-message">{error}</div>
			{/if}
		</div>
		<div class="modal-footer">
			<button class="modal-btn secondary" onclick={() => (showBatchEdit = false)}>
				取消
			</button>
			<button class="modal-btn primary" onclick={handleBatchEdit} disabled={loading}>
				{loading ? '处理中...' : '确认改价'}
			</button>
		</div>
	</div>
{/if}

<style>
	.page-container {
		max-width: 1400px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: 1.5rem;
	}

	.page-header h1 {
		margin: 0 0 0.5rem 0;
		font-size: 1.5rem;
		color: #333;
	}

	.subtitle {
		margin: 0;
		color: #666;
		font-size: 0.95rem;
	}

	.alert-bar {
		display: flex;
		gap: 1rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.alert-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1.25rem;
		border-radius: 8px;
		font-size: 0.9rem;
	}

	.alert-item.warning {
		background: #fff3e0;
		color: #e65100;
	}

	.alert-item.error {
		background: #ffebee;
		color: #c62828;
	}

	.alert-icon {
		font-size: 1.1rem;
	}

	.filter-section {
		background: white;
		border-radius: 12px;
		padding: 1rem 1.25rem;
		margin-bottom: 1.5rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	@media (min-width: 768px) {
		.filter-section {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
		}
	}

	.search-box {
		flex: 1;
		max-width: 400px;
	}

	.search-input {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 1px solid #e0e0e0;
		border-radius: 8px;
		font-size: 0.95rem;
		transition: border-color 0.2s ease;
	}

	.search-input:focus {
		outline: none;
		border-color: #667eea;
	}

	.platform-filter {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.filter-label {
		font-size: 0.9rem;
		color: #666;
		margin-right: 0.5rem;
	}

	.platform-filter-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.5rem 0.875rem;
		border: 1px solid #e0e0e0;
		background: white;
		border-radius: 6px;
		font-size: 0.85rem;
		cursor: pointer;
		transition: all 0.2s ease;
		color: #666;
	}

	.platform-filter-btn:hover {
		border-color: var(--platform-color);
		color: var(--platform-color);
	}

	.platform-filter-btn.active {
		background: var(--platform-color);
		color: white;
		border-color: var(--platform-color);
	}

	.tab-nav {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.tab-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.875rem 1.5rem;
		border: 1px solid #e0e0e0;
		background: white;
		border-radius: 8px;
		font-size: 0.95rem;
		cursor: pointer;
		transition: all 0.2s ease;
		color: #666;
	}

	.tab-btn:hover {
		border-color: #667eea;
		color: #667eea;
	}

	.tab-btn.active {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border-color: transparent;
	}

	.tab-count {
		background: rgba(0, 0, 0, 0.1);
		padding: 0.125rem 0.5rem;
		border-radius: 10px;
		font-size: 0.8rem;
	}

	.tab-btn.active .tab-count {
		background: rgba(255, 255, 255, 0.2);
	}

	.batch-action-bar {
		background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
		border: 1px solid #ffcc80;
		border-radius: 8px;
		padding: 0.875rem 1.25rem;
		margin-bottom: 1.5rem;
		display: flex;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.selected-count {
		font-weight: 500;
		color: #e65100;
		font-size: 0.95rem;
	}

	.batch-btn {
		padding: 0.625rem 1.25rem;
		border-radius: 6px;
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
		border: none;
	}

	.batch-btn.primary {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.batch-btn.primary:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.batch-btn.secondary {
		background: white;
		color: #666;
		border: 1px solid #ddd;
	}

	.batch-btn.secondary:hover {
		background: #f5f5f5;
	}

	.content-area {
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		overflow: hidden;
		margin-bottom: 1.5rem;
	}

	.table-container {
		overflow-x: auto;
	}

	.data-table {
		width: 100%;
		border-collapse: collapse;
	}

	.data-table thead {
		background: #f8f9fa;
	}

	.data-table th {
		padding: 0.875rem 1rem;
		text-align: left;
		font-weight: 600;
		color: #333;
		border-bottom: 2px solid #e0e0e0;
		font-size: 0.9rem;
		white-space: nowrap;
	}

	.data-table th.select-col {
		width: 50px;
	}

	.chart-section {
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		overflow: hidden;
	}

	.chart-card h3 {
		margin: 0;
		padding: 1rem 1.25rem;
		font-size: 1rem;
		color: #333;
		border-bottom: 1px solid #eee;
	}

	/* Modal styles */
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 2000;
	}

	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		background: white;
		border-radius: 12px;
		box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
		z-index: 2001;
		width: 90%;
		max-width: 500px;
		max-height: 90vh;
		overflow-y: auto;
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 1.25rem;
		border-bottom: 1px solid #eee;
	}

	.modal-header h3 {
		margin: 0;
		font-size: 1.1rem;
		color: #333;
	}

	.close-btn {
		background: none;
		border: none;
		font-size: 1.25rem;
		cursor: pointer;
		color: #999;
		transition: color 0.2s ease;
	}

	.close-btn:hover {
		color: #333;
	}

	.modal-body {
		padding: 1.5rem 1.25rem;
	}

	.modal-hint {
		margin: 0 0 1.5rem 0;
		padding: 0.75rem 1rem;
		background: #e3f2fd;
		color: #1565c0;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.form-group {
		margin-bottom: 1.25rem;
	}

	.form-group label {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.9rem;
		font-weight: 500;
		color: #333;
	}

	.input-wrapper {
		display: flex;
		align-items: center;
		position: relative;
	}

	.input-wrapper .prefix {
		position: absolute;
		left: 1rem;
		color: #999;
	}

	.input-wrapper input {
		width: 100%;
		padding: 0.875rem 1rem;
		padding-left: 1.75rem;
		border: 1px solid #e0e0e0;
		border-radius: 8px;
		font-size: 1rem;
		transition: border-color 0.2s ease;
	}

	.input-wrapper input:focus {
		outline: none;
		border-color: #667eea;
	}

	.form-group textarea {
		width: 100%;
		padding: 0.875rem 1rem;
		border: 1px solid #e0e0e0;
		border-radius: 8px;
		font-size: 0.95rem;
		font-family: inherit;
		resize: vertical;
		transition: border-color 0.2s ease;
	}

	.form-group textarea:focus {
		outline: none;
		border-color: #667eea;
	}

	.error-message {
		padding: 0.75rem 1rem;
		background: #ffebee;
		color: #c62828;
		border-radius: 6px;
		font-size: 0.9rem;
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: 0.75rem;
		padding: 1rem 1.25rem;
		border-top: 1px solid #eee;
	}

	.modal-btn {
		padding: 0.75rem 1.5rem;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
		border: none;
	}

	.modal-btn.primary {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.modal-btn.primary:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.modal-btn.primary:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.modal-btn.secondary {
		background: white;
		color: #666;
		border: 1px solid #ddd;
	}

	.modal-btn.secondary:hover {
		background: #f5f5f5;
	}
</style>
