<script lang="ts">
	import type { OperationLog, Book, Platform } from '$lib/types';

	export let log: OperationLog;
	export let book: Book | null = null;
	export let platform: Platform | null = null;

	const getStatusIcon = (status: string) => {
		switch (status) {
			case 'success':
				return '✅';
			case 'failed':
				return '❌';
			default:
				return '⏳';
		}
	};
</script>

<tr class="log-row">
	<td class="time-cell">
		<span class="time">
			{new Date(log.createdAt).toLocaleString('zh-CN')}
		</span>
	</td>
	<td class="action-cell">
		<span class="action">{log.action}</span>
	</td>
	<td class="book-cell">
		{#if book}
			<span class="book-name">{book.title}</span>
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
	<td class="details-cell">
		<span class="details">{log.details || '-'}</span>
	</td>
	<td class="operator-cell">
		<span class="operator">{log.operator || '系统'}</span>
	</td>
	<td class="status-cell">
		<span class="status-icon">{getStatusIcon(log.status)}</span>
		<span class="status-text {log.status}">{log.status === 'success' ? '成功' : log.status === 'failed' ? '失败' : '进行中'}</span>
	</td>
</tr>

{#if log.status === 'failed' && log.errorMessage}
	<tr class="error-detail-row">
		<td colspan="7">
			<div class="error-detail">
				<span class="error-label">错误详情:</span>
				<span class="error-message">{log.errorMessage}</span>
			</div>
		</td>
	</tr>
{/if}

<style>
	.log-row {
		transition: background 0.2s ease;
	}

	.log-row:hover {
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

	.action {
		font-weight: 500;
		color: #333;
		font-size: 0.9rem;
	}

	.book-name {
		font-size: 0.9rem;
		color: #666;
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

	.details {
		font-size: 0.85rem;
		color: #666;
	}

	.operator {
		font-size: 0.9rem;
		color: #666;
	}

	.status-icon {
		margin-right: 0.375rem;
	}

	.status-text {
		font-size: 0.85rem;
		font-weight: 500;
	}

	.status-text.success {
		color: #2e7d32;
	}

	.status-text.failed {
		color: #c62828;
	}

	.status-text.pending {
		color: #f57c00;
	}

	.error-detail-row td {
		padding: 0;
	}

	.error-detail {
		padding: 0.75rem 1rem;
		background: #ffebee;
		border-bottom: 1px solid #eee;
		font-size: 0.85rem;
	}

	.error-label {
		color: #c62828;
		font-weight: 500;
		margin-right: 0.5rem;
	}

	.error-message {
		color: #b71c1c;
	}
</style>
