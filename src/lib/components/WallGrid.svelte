<script lang="ts">
	import type { Route, Hold, RouteColor, WallSection } from '$lib/types';
	import { ROUTE_COLOR_LABELS, WALL_SECTION_LABELS } from '$lib/types';

	export let routes: Route[] = [];
	export let holds: Hold[] = [];
	export let selectedRoute: Route | null = null;
	export let gridCols: number = 12;
	export let gridRows: number = 8;
	export let onRouteClick: ((route: Route) => void) | undefined = undefined;
	export let onHoldClick: ((hold: Hold) => void) | undefined = undefined;

	function getHoldColorClass(color: RouteColor): string {
		return `route-color-${color}`;
	}

	function getHoldForPosition(pos: number): Hold | undefined {
		return holds.find(h => h.grid_position === pos);
	}

	function getRouteForHold(hold: Hold): Route | undefined {
		if (!hold.route_id) return undefined;
		return routes.find(r => r.id === hold.route_id);
	}

	function isSelectedRoute(hold: Hold): boolean {
		if (!selectedRoute || !hold.route_id) return false;
		return selectedRoute.id === hold.route_id;
	}

	function handleCellClick(pos: number): void {
		const hold = getHoldForPosition(pos);
		if (!hold) return;

		const route = getRouteForHold(hold);
		if (route && onRouteClick) {
			onRouteClick(route);
		} else if (onHoldClick) {
			onHoldClick(hold);
		}
	}

	$: gridStyle = {
		gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
		gridTemplateRows: `repeat(${gridRows}, minmax(0, 1fr))`
	};
</script>

<div class="wall-wrapper">
	<div class="section-labels">
		{#each ['A', 'B', 'C', 'D', 'E'] as section}
			<div class="section-label" class:active={selectedRoute?.section === section}>
				{WALL_SECTION_LABELS[section as WallSection]}
			</div>
		{/each}
	</div>

	<div class="wall-grid" style={gridStyle}>
		{#each Array.from({ length: gridRows * gridCols }, (_, i) => i) as pos}
			{@const hold = getHoldForPosition(pos)}
			{@const route = hold ? getRouteForHold(hold) : undefined}
			{@const isSelected = hold ? isSelectedRoute(hold) : false}
			{@const colorClass = route ? getHoldColorClass(route.color) : ''}

			<div
				class="hold-cell"
				class:active={isSelected}
				class:disabled={!route}
				class:{colorClass}
				on:click={() => handleCellClick(pos)}
				title={route ? `${route.name} - ${ROUTE_COLOR_LABELS[route.color]}` : hold ? `闲置岩点 #${hold.id}` : ''}
			>
				{#if hold && hold.wear_level === 'critical'}
					<span class="wear-indicator critical">!</span>
				{:else if hold && hold.wear_level === 'high'}
					<span class="wear-indicator high">●</span>
				{/if}
			</div>
		{/each}
	</div>

	<div class="difficulty-legend">
		<div class="legend-title">难度图例</div>
		<div class="legend-items">
			{#each [
				{ label: 'V0-V2', color: '#4ade80' },
				{ label: 'V3-V5', color: '#fbbf24' },
				{ label: 'V6-V8', color: '#f97316' },
				{ label: 'V9+', color: '#7c2d12' }
			] as item}
				<div class="legend-item">
					<span class="legend-color" style="background-color: {item.color}"></span>
					<span class="legend-label">{item.label}</span>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.wall-wrapper {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.section-labels {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 8px;
	}

	.section-label {
		text-align: center;
		padding: 8px;
		font-size: 12px;
		color: #64748b;
		background-color: rgba(255, 255, 255, 0.05);
		border-radius: 6px;
		transition: all 0.2s ease;
	}

	.section-label.active {
		background: linear-gradient(145deg, rgba(255, 183, 3, 0.2), rgba(251, 133, 0, 0.2));
		color: #ffb703;
		font-weight: 600;
	}

	.wall-grid {
		min-height: 400px;
	}

	.hold-cell {
		position: relative;
	}

	.wear-indicator {
		position: absolute;
		top: 2px;
		right: 2px;
		font-size: 10px;
		font-weight: bold;
		color: #1a1a2e;
		background-color: rgba(255, 255, 255, 0.9);
		width: 16px;
		height: 16px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
	}

	.wear-indicator.critical {
		background-color: #ef4444;
		color: white;
		animation: pulse-warning 1s infinite;
	}

	.wear-indicator.high {
		background-color: #fbbf24;
		color: #1a1a2e;
	}

	.difficulty-legend {
		background-color: rgba(255, 255, 255, 0.03);
		border-radius: 8px;
		padding: 12px;
	}

	.legend-title {
		font-size: 12px;
		font-weight: 600;
		color: #94a3b8;
		margin-bottom: 8px;
	}

	.legend-items {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.legend-color {
		width: 12px;
		height: 12px;
		border-radius: 2px;
	}

	.legend-label {
		font-size: 11px;
		color: #64748b;
	}

	@keyframes pulse-warning {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.6; }
	}
</style>
