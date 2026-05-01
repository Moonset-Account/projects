<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import type { Book, PriceRecord, Platform, Inventory } from '$lib/types';

	export let isOpen: boolean;
	export let book: Book | null = null;
	export let priceRecords: PriceRecord[] = [];
	export let platforms: Platform[] = [];
	export let inventories: Inventory[] = [];

	const dispatch = createEventDispatcher();

	const close = () => {
		dispatch('close');
	};

	const getPlatformById = (id: string) => platforms.find((p) => p.id === id);
	const getInventoryByPlatformId = (id: string) => inventories.find((i) => i.platformId === id);
</script>

{#if isOpen && book}
	<div class="drawer-overlay" onclick={close}></div>
	<div class="drawer">
		<div class="drawer-header">
			<h3>图书详情</h3>
			<button class="close-btn" onclick={close}>✕</button>
		</div>

		<div class="drawer-body">
			<div class="book-info">
				<div class="book-cover">
					{#if book.coverImage}
						<img src={book.coverImage} alt={book.title} />
					{:else}
						<div class="no-cover">📚</div>
					{/if}
				</div>
				<div class="book-details">
					<h4>{book.title}</h4>
					<div class="meta">
						{#if book.author}
							<span class="meta-item">
								<span class="meta-label">作者:</span>
								{book.author}
							</span>
						{/if}
						{#if book.publisher}
							<span class="meta-item">
								<span class="meta-label">出版社:</span>
								{book.publisher}
							</span>
						{/if}
						<span class="meta-item">
							<span class="meta-label">ISBN:</span>
							{book.isbn}
						</span>
						<span class="meta-item">
							<span class="meta-label">成本价:</span>
							<span class="price">¥{book.costPrice.toFixed(2)}</span>
						</span>
					</div>
				</div>
			</div>

			<div class="section">
				<h5>📊 各平台价格对比</h5>
				<div class="platform-prices">
					{#each priceRecords as record}
						{@const platform = getPlatformById(record.platformId)}
						{@const inventory = getInventoryByPlatformId(record.platformId)}
						{#if platform}
							<div class="platform-price-card">
								<div class="platform-header" style="background: {platform.color}20; border-left: 3px solid {platform.color}">
									<span class="platform-icon">{platform.icon}</span>
									<span class="platform-name">{platform.name}</span>
								</div>
								<div class="price-info">
									<div class="price-row">
										<span class="label">当前价</span>
										<span class="value current">¥{record.currentPrice.toFixed(2)}</span>
									</div>
									{#if record.competitorPrice !== undefined}
										<div class="price-row">
											<span class="label">竞品价</span>
											<span class="value competitor">¥{record.competitorPrice.toFixed(2)}</span>
										</div>
									{/if}
									{#if record.suggestedPrice !== undefined}
										<div class="price-row">
											<span class="label">建议价</span>
											<span class="value suggested">¥{record.suggestedPrice.toFixed(2)}</span>
										</div>
									{/if}
									<div class="price-row">
										<span class="label">毛利</span>
										<span class="value profit">
											¥{(record.currentPrice - book.costPrice).toFixed(2)}
										</span>
									</div>
								</div>
								{#if inventory}
									<div class="inventory-info">
										<span class="inventory-icon">📦</span>
										<span>库存: {inventory.quantity}件</span>
										{#if inventory.isLowStock}
											<span class="low-stock-badge">库存不足</span>
										{/if}
									</div>
								{/if}
								<div class="update-time">
									最后更新: {new Date(record.lastUpdated).toLocaleString('zh-CN')}
								</div>
							</div>
						{/if}
					{/each}
				</div>
			</div>

			<div class="section">
				<h5>⚙️ 快速操作</h5>
				<div class="action-buttons">
					<button class="action-btn primary">批量应用建议价</button>
					<button class="action-btn secondary">刷新价格</button>
					<button class="action-btn secondary">查看调价历史</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.drawer-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 1000;
		animation: fadeIn 0.2s ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.drawer {
		position: fixed;
		top: 0;
		right: 0;
		width: 90%;
		max-width: 600px;
		height: 100%;
		background: white;
		z-index: 1001;
		display: flex;
		flex-direction: column;
		animation: slideIn 0.3s ease;
		box-shadow: -4px 0 20px rgba(0, 0, 0, 0.15);
	}

	@keyframes slideIn {
		from {
			transform: translateX(100%);
		}
		to {
			transform: translateX(0);
		}
	}

	.drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 1.5rem;
		border-bottom: 1px solid #eee;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.drawer-header h3 {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 600;
	}

	.close-btn {
		background: none;
		border: none;
		color: white;
		font-size: 1.25rem;
		cursor: pointer;
		padding: 0.25rem;
		opacity: 0.8;
		transition: opacity 0.2s ease;
	}

	.close-btn:hover {
		opacity: 1;
	}

	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 1.5rem;
	}

	.book-info {
		display: flex;
		gap: 1.5rem;
		margin-bottom: 2rem;
	}

	.book-cover {
		flex-shrink: 0;
	}

	.book-cover img {
		width: 120px;
		height: 160px;
		object-fit: cover;
		border-radius: 8px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
	}

	.no-cover {
		width: 120px;
		height: 160px;
		background: #f5f5f5;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 3rem;
	}

	.book-details {
		flex: 1;
	}

	.book-details h4 {
		margin: 0 0 1rem 0;
		font-size: 1.15rem;
		color: #333;
		line-height: 1.4;
	}

	.meta {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.meta-item {
		font-size: 0.9rem;
		color: #666;
	}

	.meta-label {
		color: #999;
		margin-right: 0.25rem;
	}

	.price {
		font-weight: 600;
		color: #667eea;
	}

	.section {
		margin-bottom: 2rem;
	}

	.section h5 {
		margin: 0 0 1rem 0;
		font-size: 1rem;
		color: #333;
		font-weight: 600;
	}

	.platform-prices {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 1rem;
	}

	.platform-price-card {
		background: #fafafa;
		border-radius: 8px;
		overflow: hidden;
		border: 1px solid #eee;
	}

	.platform-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem;
	}

	.platform-icon {
		font-size: 1.1rem;
	}

	.platform-name {
		font-weight: 600;
		color: #333;
		font-size: 0.9rem;
	}

	.price-info {
		padding: 0.75rem;
	}

	.price-row {
		display: flex;
		justify-content: space-between;
		padding: 0.25rem 0;
		font-size: 0.85rem;
	}

	.price-row .label {
		color: #999;
	}

	.price-row .value {
		font-weight: 500;
	}

	.value.current {
		color: #333;
		font-weight: 600;
	}

	.value.competitor {
		color: #757575;
		text-decoration: line-through;
	}

	.value.suggested {
		color: #667eea;
		font-weight: 600;
	}

	.value.profit {
		color: #43a047;
	}

	.inventory-info {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		font-size: 0.8rem;
		color: #666;
		border-top: 1px solid #eee;
	}

	.low-stock-badge {
		background: #fff3e0;
		color: #e65100;
		padding: 0.125rem 0.5rem;
		border-radius: 4px;
		font-size: 0.7rem;
		font-weight: 500;
	}

	.update-time {
		padding: 0.5rem 0.75rem;
		font-size: 0.75rem;
		color: #999;
		border-top: 1px solid #eee;
	}

	.action-buttons {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.action-btn {
		padding: 0.875rem;
		border-radius: 8px;
		font-size: 0.95rem;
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
</style>
