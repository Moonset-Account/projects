<script lang="ts">
	import type { PriceHistory, Book, Platform } from '$lib/types';

	export let history: PriceHistory;
	export let book: Book | null = null;
	export let platform: Platform | null = null;
</script>

<tr class="history-row">
	<td class="time-cell">
		<span class="time">
			{new Date(history.createdAt).toLocaleString('zh-CN')}
		</span>
	</td>
	<td class="book-cell">
		{#if book}
			<div class="book-info">
				<span class="book-title">{book.title}</span>
				<span class="book-isbn">{book.isbn}</span>
			</div>
		{:else}
			<span class="unknown">-</span>
		{/if}
	</td>
	<td class="platform-cell">
		{#if platform}
			<span class="platform-badge" style="background: {platform.color}20; color: {platform.color}">
				{platform.icon} {platform.name}
			</span>
		{:else}
			<span class="unknown">-</span>
		{/if}
	</td>
	<td class="price-change-cell">
		<div class="price-change">
			<span class="old-price">¥{history.oldPrice.toFixed(2)}</span>
			<span class="arrow">→</span>
			<span class="new-price">¥{history.newPrice.toFixed(2)}</span>
		</div>
	</td>
	<td class="change-cell">
		<div class="change-info">
			<span class="change-value {history.priceChange > 0 ? 'up' : 'down'}">
				{history.priceChange > 0 ? '+' : ''}¥{history.priceChange.toFixed(2)}
			</span>
			<span class="change-percent {history.priceChange > 0 ? 'up' : 'down'}">
				({history.changePercent > 0 ? '+' : ''}{history.changePercent.toFixed(2)}%)
			</span>
		</div>
	</td>
	<td class="reason-cell">
		<span class="reason">{history.reason || '-'}</span>
	</td>
	<td class="operator-cell">
		<span class="operator {history.isManual ? 'manual' : 'auto'}">
			{history.isManual ? '👤 ' : '🤖 '}{history.operator || '系统'}
		</span>
	</td>
	<td class="status-cell">
		<span class="status-badge {history.isSuccess ? 'success' : 'failed'}">
			{history.isSuccess ? '成功' : '失败'}
		</span>
	</td>
</tr>

<style>
	.history-row {
		transition: background 0.2s ease;
	}

	.history-row:hover {
		background: #f8f9fa;
	}

	td {
		padding: 0.875rem 1rem;
		border-bottom: 1px solid #eee;
		vertical-align: middle;
	}

	.time {
		font-size: 0.85rem;
		color: #666;
	}

	.book-info {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.book-title {
		font-weight: 500;
		color: #333;
		font-size: 0.9rem;
	}

	.book-isbn {
		font-size: 0.75rem;
		color: #999;
	}

	.unknown {
		color: #999;
	}

	.platform-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.375rem 0.75rem;
		border-radius: 6px;
		font-size: 0.85rem;
		font-weight: 500;
	}

	.price-change {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.old-price {
		color: #757575;
		text-decoration: line-through;
		font-size: 0.9rem;
	}

	.arrow {
		color: #999;
	}

	.new-price {
		font-weight: 600;
		color: #333;
	}

	.change-info {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.change-value {
		font-weight: 600;
		font-size: 0.95rem;
	}

	.change-value.up {
		color: #e53935;
	}

	.change-value.down {
		color: #43a047;
	}

	.change-percent {
		font-size: 0.75rem;
	}

	.change-percent.up {
		color: #e53935;
	}

	.change-percent.down {
		color: #43a047;
	}

	.reason {
		font-size: 0.9rem;
		color: #666;
	}

	.operator {
		font-size: 0.85rem;
	}

	.operator.manual {
		color: #667eea;
	}

	.operator.auto {
		color: #43a047;
	}

	.status-badge {
		display: inline-block;
		padding: 0.25rem 0.625rem;
		border-radius: 4px;
		font-size: 0.8rem;
		font-weight: 500;
	}

	.status-badge.success {
		background: #e8f5e9;
		color: #2e7d32;
	}

	.status-badge.failed {
		background: #ffebee;
		color: #c62828;
	}
</style>
