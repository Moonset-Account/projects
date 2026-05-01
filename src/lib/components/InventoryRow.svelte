<script lang="ts">
	import type { Inventory, Platform, Book } from '$lib/types';

	export let inventory: Inventory;
	export let platform: Platform;
	export let book: Book;
	export let isSelected: boolean = false;
	export let onSelect?: () => void;
	export let onEdit?: () => void;
</script>

<tr class="inventory-row {isSelected ? 'selected' : ''}" onclick={onSelect}>
	<td class="select-cell">
		<input type="checkbox" checked={isSelected} on:click|stopPropagation />
	</td>
	<td class="book-cell">
		<div class="book-info">
			<span class="book-title">{book.title}</span>
			<span class="book-isbn">{book.isbn}</span>
		</div>
	</td>
	<td class="platform-cell">
		<span class="platform-badge" style="background: {platform.color}20; color: {platform.color}">
			{platform.icon} {platform.name}
		</span>
	</td>
	<td class="quantity-cell">
		<span class="quantity {inventory.isLowStock ? 'low' : ''}">
			{inventory.quantity}
			{#if inventory.isLowStock}
				<span class="warning-icon">⚠️</span>
			{/if}
		</span>
	</td>
	<td class="stock-range-cell">
		<span class="stock-range">{inventory.minStock} - {inventory.maxStock}</span>
	</td>
	<td class="status-cell">
		<span class="status-badge {inventory.isLowStock ? 'warning' : 'normal'}">
			{inventory.isLowStock ? '库存不足' : '正常'}
		</span>
	</td>
	<td class="last-check-cell">
		<span class="last-check">
			{new Date(inventory.lastChecked).toLocaleString('zh-CN')}
		</span>
	</td>
	<td class="action-cell">
		<button class="edit-btn" onclick={(e) => { e.stopPropagation(); onEdit?.(); }}>
			✏️ 编辑
		</button>
	</td>
</tr>

<style>
	.inventory-row {
		transition: background 0.2s ease;
		cursor: pointer;
	}

	.inventory-row:hover {
		background: #f8f9fa;
	}

	.inventory-row.selected {
		background: #f0f4ff;
	}

	td {
		padding: 0.875rem 1rem;
		border-bottom: 1px solid #eee;
		vertical-align: middle;
	}

	.select-cell {
		width: 40px;
	}

	.book-cell .book-info {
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

	.platform-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		padding: 0.375rem 0.75rem;
		border-radius: 6px;
		font-size: 0.85rem;
		font-weight: 500;
	}

	.quantity {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: 600;
		color: #333;
	}

	.quantity.low {
		color: #e65100;
	}

	.warning-icon {
		font-size: 0.8rem;
	}

	.stock-range {
		color: #666;
		font-size: 0.9rem;
	}

	.status-badge {
		display: inline-block;
		padding: 0.25rem 0.625rem;
		border-radius: 4px;
		font-size: 0.8rem;
		font-weight: 500;
	}

	.status-badge.normal {
		background: #e8f5e9;
		color: #2e7d32;
	}

	.status-badge.warning {
		background: #fff3e0;
		color: #e65100;
	}

	.last-check {
		font-size: 0.8rem;
		color: #999;
	}

	.edit-btn {
		padding: 0.375rem 0.75rem;
		background: white;
		border: 1px solid #ddd;
		border-radius: 6px;
		font-size: 0.8rem;
		color: #666;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.edit-btn:hover {
		background: #667eea;
		color: white;
		border-color: #667eea;
	}
</style>
