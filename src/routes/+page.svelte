<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';
	import PriceCard from '$lib/components/PriceCard.svelte';
	import ProfitCalculator from '$lib/components/ProfitCalculator.svelte';
	import PriceTrendChart from '$lib/components/PriceTrendChart.svelte';
	import BookDetailDrawer from '$lib/components/BookDetailDrawer.svelte';
	import { mockBooks, mockPlatforms, mockPriceRecords, mockInventories, mockPriceTrendData } from '$lib/mockData';
	import type { Book, PriceRecord, Inventory, PriceTrendData } from '$lib/types';

	let isbnInput: string = '';
	let loading: boolean = false;
	let error: string | null = null;
	let selectedBook: Book | null = null;
	let bookPriceRecords: PriceRecord[] = [];
	let bookInventories: Inventory[] = [];
	let priceTrendData: PriceTrendData[] = [];
	let selectedPriceRecordId: string | null = null;
	let showDetailDrawer: boolean = false;

	const handleSearch = async () => {
		if (!isbnInput.trim()) {
			error = '请输入ISBN号';
			return;
		}

		loading = true;
		error = null;

		await new Promise((resolve) => setTimeout(resolve, 800));

		const book = mockBooks.find((b) => b.isbn === isbnInput.trim());

		if (book) {
			selectedBook = book;
			bookPriceRecords = mockPriceRecords.filter((r) => r.bookId === book.id);
			bookInventories = mockInventories.filter((i) => i.bookId === book.id);
			priceTrendData = mockPriceTrendData;
		} else {
			error = `未找到ISBN为 ${isbnInput} 的图书`;
			selectedBook = null;
			bookPriceRecords = [];
			bookInventories = [];
		}

		loading = false;
	};

	const handleKeyPress = (e: KeyboardEvent) => {
		if (e.key === 'Enter') {
			handleSearch();
		}
	};

	const loadSampleData = () => {
		isbnInput = '9787111213826';
		handleSearch();
	};

	const handlePriceCardSelect = (recordId: string) => {
		selectedPriceRecordId = selectedPriceRecordId === recordId ? null : recordId;
	};

	const openDetailDrawer = () => {
		showDetailDrawer = true;
	};

	const closeDetailDrawer = () => {
		showDetailDrawer = false;
	};

	const getPlatformById = (id: string) => mockPlatforms.find((p) => p.id === id);
	const getInventoryByPlatformId = (id: string) => bookInventories.find((i) => i.platformId === id);

	onMount(() => {
		const url = new URL($page.url);
		const isbn = url.searchParams.get('isbn');
		if (isbn) {
			isbnInput = isbn;
			handleSearch();
		}
	});
</script>

<div class="page-container">
	<div class="page-header">
		<h1>🔍 图书 ISBN 扫码比价</h1>
		<p class="subtitle">多平台价格实时对比，智能推荐最优售价</p>
	</div>

	<div class="search-section">
		<div class="search-box">
			<input
				type="text"
				bind:value={isbnInput}
				placeholder="请输入ISBN号（如：9787111213826）"
				class="search-input"
				on:keypress={handleKeyPress}
			/>
			<button class="search-btn" onclick={handleSearch} disabled={loading}>
				{loading ? '搜索中...' : '🔍 搜索'}
			</button>
			<button class="sample-btn" onclick={loadSampleData}>
				📚 加载示例
			</button>
		</div>
		<div class="scan-hint">
			<span>💡 提示：支持条形码扫码输入，或直接输入ISBN号</span>
		</div>
	</div>

	{#if loading}
		<div class="content-section">
			<Loading loading={true} message="正在查询各平台价格信息..." />
		</div>
	{:else if error}
		<div class="content-section">
			<Error error={error} onRetry={() => (error = null)} />
		</div>
	{:else if !selectedBook}
		<div class="content-section">
			<Empty message="请输入ISBN号开始搜索图书" icon="🔍" />
		</div>
	{:else}
		<div class="book-info-section">
			<div class="book-card">
				<div class="book-cover">
					{#if selectedBook.coverImage}
						<img src={selectedBook.coverImage} alt={selectedBook.title} />
					{:else}
						<div class="no-cover">📚</div>
					{/if}
				</div>
				<div class="book-info">
					<h2>{selectedBook.title}</h2>
					<div class="book-meta">
						{#if selectedBook.author}
							<span class="meta-item">
								<span class="meta-label">作者:</span>
								{selectedBook.author}
							</span>
						{/if}
						{#if selectedBook.publisher}
							<span class="meta-item">
								<span class="meta-label">出版社:</span>
								{selectedBook.publisher}
							</span>
						{/if}
						<span class="meta-item">
							<span class="meta-label">ISBN:</span>
							{selectedBook.isbn}
						</span>
						<span class="meta-item">
							<span class="meta-label">成本价:</span>
							<span class="cost-price">¥{selectedBook.costPrice.toFixed(2)}</span>
						</span>
					</div>
					<div class="book-actions">
						<button class="action-btn primary" onclick={openDetailDrawer}>
							📋 查看详情
						</button>
						<button class="action-btn secondary">
							🔄 刷新价格
						</button>
					</div>
				</div>
			</div>
		</div>

		<div class="price-cards-section">
			<div class="section-header">
				<h3>📊 各平台价格对比</h3>
				<span class="card-count">共 {bookPriceRecords.length} 个平台</span>
			</div>
			{#if bookPriceRecords.length > 0}
				<div class="price-cards-grid">
					{#each bookPriceRecords as record}
						{@const platform = getPlatformById(record.platformId)}
						{@const inventory = getInventoryByPlatformId(record.platformId)}
						{#if platform}
							<PriceCard
								priceRecord={record}
								platform={platform}
								book={selectedBook}
								inventory={inventory}
								isSelected={selectedPriceRecordId === record.id}
								onSelect={() => handlePriceCardSelect(record.id)}
							/>
						{/if}
					{/each}
				</div>
			{:else}
				<Empty message="暂无价格数据" icon="📉" />
			{/if}
		</div>

		<div class="bottom-section">
			<div class="profit-section">
				{#if bookPriceRecords.length > 0}
					<ProfitCalculator
						costPrice={selectedBook.costPrice}
						sellingPrice={bookPriceRecords[0].currentPrice}
					/>
				{/if}
			</div>

			<div class="chart-section">
				<div class="chart-card">
					{#if priceTrendData.length > 0}
						<PriceTrendChart data={priceTrendData} title="近7天价格走势" />
					{:else}
						<Empty message="暂无价格走势数据" icon="📈" />
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>

<BookDetailDrawer
	isOpen={showDetailDrawer}
	book={selectedBook}
	priceRecords={bookPriceRecords}
	platforms={mockPlatforms}
	inventories={bookInventories}
	on:close={closeDetailDrawer}
/>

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

	.search-section {
		background: white;
		border-radius: 12px;
		padding: 1.5rem;
		margin-bottom: 1.5rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.search-box {
		display: flex;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}

	.search-input {
		flex: 1;
		padding: 0.875rem 1rem;
		border: 2px solid #e0e0e0;
		border-radius: 8px;
		font-size: 1rem;
		transition: border-color 0.2s ease;
	}

	.search-input:focus {
		outline: none;
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
	}

	.search-btn,
	.sample-btn {
		padding: 0.875rem 1.5rem;
		border: none;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
		white-space: nowrap;
	}

	.search-btn {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.search-btn:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.search-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.sample-btn {
		background: white;
		color: #667eea;
		border: 2px solid #667eea;
	}

	.sample-btn:hover {
		background: #667eea;
		color: white;
	}

	.scan-hint {
		font-size: 0.85rem;
		color: #999;
	}

	.content-section {
		background: white;
		border-radius: 12px;
		padding: 2rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.book-info-section {
		margin-bottom: 1.5rem;
	}

	.book-card {
		background: white;
		border-radius: 12px;
		padding: 1.5rem;
		display: flex;
		gap: 1.5rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.book-cover img {
		width: 140px;
		height: 190px;
		object-fit: cover;
		border-radius: 8px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
	}

	.no-cover {
		width: 140px;
		height: 190px;
		background: #f5f5f5;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 3rem;
	}

	.book-info {
		flex: 1;
	}

	.book-info h2 {
		margin: 0 0 1rem 0;
		font-size: 1.25rem;
		color: #333;
	}

	.book-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		margin-bottom: 1.5rem;
	}

	.meta-item {
		font-size: 0.9rem;
		color: #666;
	}

	.meta-label {
		color: #999;
		margin-right: 0.25rem;
	}

	.cost-price {
		font-weight: 600;
		color: #667eea;
	}

	.book-actions {
		display: flex;
		gap: 0.75rem;
	}

	.action-btn {
		padding: 0.75rem 1.25rem;
		border-radius: 8px;
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
		border: none;
	}

	.action-btn.primary {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.action-btn.primary:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.action-btn.secondary {
		background: white;
		color: #666;
		border: 1px solid #ddd;
	}

	.action-btn.secondary:hover {
		background: #f5f5f5;
	}

	.price-cards-section {
		margin-bottom: 1.5rem;
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
	}

	.section-header h3 {
		margin: 0;
		font-size: 1.1rem;
		color: #333;
	}

	.card-count {
		font-size: 0.85rem;
		color: #999;
	}

	.price-cards-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1rem;
	}

	.bottom-section {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
	}

	@media (max-width: 900px) {
		.bottom-section {
			grid-template-columns: 1fr;
		}
	}

	.chart-card {
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		overflow: hidden;
	}
</style>
