<script lang="ts">
	import type { PriceRecord, Platform, Book, Inventory } from '$lib/types';

	export let priceRecord: PriceRecord;
	export let platform: Platform;
	export let book: Book;
	export let inventory?: Inventory;
	export let isSelected: boolean = false;
	export let onSelect?: () => void;

	$: profit = priceRecord.currentPrice - book.costPrice;
	$: profitMargin = book.costPrice > 0 ? (profit / book.costPrice) * 100 : 0;
	$: priceDiff = priceRecord.competitorPrice
		? priceRecord.currentPrice - priceRecord.competitorPrice
		: 0;

	const getTrendIcon = (trend: string) => {
		switch (trend) {
			case 'up':
				return '📈';
			case 'down':
				return '📉';
			default:
				return '📊';
		}
	};

	const getTrendColor = (trend: string) => {
		switch (trend) {
			case 'up':
				return '#e53935';
			case 'down':
				return '#43a047';
			default:
				return '#757575';
		}
	};
</script>

<div class="price-card {isSelected ? 'selected' : ''}" onclick={onSelect}>
	<div class="card-header" style="border-color: {platform.color}">
		<div class="platform-info">
			<span class="platform-icon">{platform.icon}</span>
			<span class="platform-name">{platform.name}</span>
			{#if priceRecord.isLowestPrice}
				<span class="lowest-badge">最低价</span>
			{/if}
		</div>
		<div class="price-trend" style="color: {getTrendColor(priceRecord.priceTrend)}">
			<span>{getTrendIcon(priceRecord.priceTrend)}</span>
		</div>
	</div>

	<div class="card-body">
		<div class="current-price">
			<span class="price-label">当前售价</span>
			<span class="price-value">¥{priceRecord.currentPrice.toFixed(2)}</span>
		</div>

		{#if priceRecord.competitorPrice !== undefined}
			<div class="competitor-price">
				<span class="price-label">竞品价格</span>
				<span class="price-value competitor">¥{priceRecord.competitorPrice.toFixed(2)}</span>
				<span class="price-diff" class:positive={priceDiff < 0} class:negative={priceDiff > 0}>
					{priceDiff > 0 ? '+' : ''}{priceDiff.toFixed(2)}
				</span>
			</div>
		{/if}

		{#if priceRecord.suggestedPrice !== undefined}
			<div class="suggested-price">
				<span class="price-label">建议售价</span>
				<span class="price-value suggested">¥{priceRecord.suggestedPrice.toFixed(2)}</span>
			</div>
		{/if}

		<div class="profit-info">
			<div class="profit-item">
				<span class="label">毛利</span>
				<span class="value">¥{profit.toFixed(2)}</span>
			</div>
			<div class="profit-item">
				<span class="label">毛利率</span>
				<span class="value" class:positive={profitMargin >= 30} class:warning={profitMargin >= 15 && profitMargin < 30} class:negative={profitMargin < 15}>
					{profitMargin.toFixed(1)}%
				</span>
			</div>
		</div>

		{#if inventory}
			<div class="inventory-info">
				<span class="inventory-icon">📦</span>
				<span class="inventory-quantity">库存: {inventory.quantity}件</span>
				{#if inventory.isLowStock}
					<span class="low-stock">库存不足</span>
				{/if}
			</div>
		{/if}
	</div>

	<div class="card-footer">
		<span class="update-time">
			最后更新: {new Date(priceRecord.lastUpdated).toLocaleString('zh-CN')}
		</span>
	</div>
</div>

<style>
	.price-card {
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		overflow: hidden;
		transition: all 0.2s ease;
		cursor: pointer;
		border: 2px solid transparent;
	}

	.price-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
	}

	.price-card.selected {
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
	}

	.card-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.875rem 1rem;
		background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
		border-left: 4px solid;
	}

	.platform-info {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.platform-icon {
		font-size: 1.25rem;
	}

	.platform-name {
		font-weight: 600;
		color: #333;
	}

	.lowest-badge {
		background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
		color: white;
		font-size: 0.7rem;
		padding: 0.15rem 0.5rem;
		border-radius: 4px;
		font-weight: 500;
	}

	.price-trend {
		font-size: 1.25rem;
	}

	.card-body {
		padding: 1rem;
	}

	.current-price {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.price-label {
		font-size: 0.85rem;
		color: #666;
	}

	.price-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: #333;
	}

	.competitor-price {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.price-value.competitor {
		font-size: 1rem;
		color: #757575;
		text-decoration: line-through;
	}

	.price-diff {
		font-size: 0.85rem;
		font-weight: 500;
	}

	.price-diff.positive {
		color: #43a047;
	}

	.price-diff.negative {
		color: #e53935;
	}

	.suggested-price {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.price-value.suggested {
		font-size: 1.1rem;
		color: #667eea;
		font-weight: 600;
	}

	.profit-info {
		display: flex;
		gap: 1.5rem;
		padding-top: 0.75rem;
		border-top: 1px solid #eee;
		margin-top: 0.75rem;
	}

	.profit-item {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.profit-item .label {
		font-size: 0.8rem;
		color: #999;
	}

	.profit-item .value {
		font-size: 0.95rem;
		font-weight: 600;
		color: #333;
	}

	.profit-item .value.positive {
		color: #43a047;
	}

	.profit-item .value.warning {
		color: #f57c00;
	}

	.profit-item .value.negative {
		color: #e53935;
	}

	.inventory-info {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.75rem;
		padding-top: 0.75rem;
		border-top: 1px solid #eee;
		font-size: 0.85rem;
		color: #666;
	}

	.low-stock {
		background: #fff3e0;
		color: #e65100;
		padding: 0.125rem 0.5rem;
		border-radius: 4px;
		font-size: 0.75rem;
		font-weight: 500;
	}

	.card-footer {
		padding: 0.75rem 1rem;
		background: #fafafa;
		border-top: 1px solid #eee;
	}

	.update-time {
		font-size: 0.75rem;
		color: #999;
	}
</style>
