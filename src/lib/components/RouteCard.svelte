<script lang="ts">
	import type { Route } from '$lib/types';
	import { DIFFICULTY_LABELS, ROUTE_COLOR_LABELS, ROUTE_STATUS_LABELS, DIFFICULTY_COLORS } from '$lib/types';

	export let route: Route;
	export let onClick: (() => void) | undefined = undefined;
	export let selected: boolean = false;

	function getDifficultyClass(difficulty: string): string {
		return `difficulty-${difficulty.toLowerCase().replace('+', '-plus')}`;
	}

	function getStatusBadgeClass(status: string): string {
		switch (status) {
			case 'active':
				return 'badge-success';
			case 'maintenance':
				return 'badge-warning';
			case 'closed':
				return 'badge-danger';
			default:
				return 'badge-info';
		}
	}
</script>

<div
	class="card route-card"
	class:selected
	on:click={() => onClick?.()}
>
	<div class="route-header">
		<span class="route-color-indicator route-color-{route.color}"></span>
		<h3 class="route-name">{route.name}</h3>
		<span class="badge {getStatusBadgeClass(route.status)}">
			{ROUTE_STATUS_LABELS[route.status]}
		</span>
	</div>

	<div class="route-meta">
		<div class="meta-item">
			<span class="meta-label">难度</span>
			<span class="meta-value" style="color: {DIFFICULTY_COLORS[route.difficulty]}">
				{route.difficulty} - {DIFFICULTY_LABELS[route.difficulty]}
			</span>
		</div>
		<div class="meta-item">
			<span class="meta-label">颜色</span>
			<span class="meta-value">{ROUTE_COLOR_LABELS[route.color]}</span>
		</div>
		<div class="meta-item">
			<span class="meta-label">开线人</span>
			<span class="meta-value">{route.setter_name}</span>
		</div>
		<div class="meta-item">
			<span class="meta-label">开线日期</span>
			<span class="meta-value">{route.set_date}</span>
		</div>
	</div>

	<div class="route-footer">
		<div class="popularity">
			<span class="heat-icon">🔥</span>
			<span>热度: {route.popularity}</span>
		</div>
		{#if route.notes}
			<div class="route-notes">
				<span>{route.notes}</span>
			</div>
		{/if}
	</div>
</div>

<style>
	.route-card {
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.route-card:hover {
		transform: translateY(-2px);
	}

	.route-card.selected {
		outline: 2px solid #ffb703;
		outline-offset: 2px;
	}

	.route-header {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 12px;
	}

	.route-color-indicator {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.route-name {
		flex: 1;
		font-size: 16px;
		font-weight: 600;
		color: #e5e5e5;
		margin: 0;
	}

	.route-meta {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 8px;
		margin-bottom: 12px;
	}

	.meta-item {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.meta-label {
		font-size: 11px;
		color: #64748b;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.meta-value {
		font-size: 13px;
		color: #e5e5e5;
		font-weight: 500;
	}

	.route-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.05);
	}

	.popularity {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: #fbbf24;
	}

	.heat-icon {
		font-size: 14px;
	}

	.route-notes {
		font-size: 12px;
		color: #64748b;
		font-style: italic;
	}
</style>
