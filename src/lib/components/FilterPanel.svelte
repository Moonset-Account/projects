<script lang="ts">
	import type { Difficulty, RouteColor, WallSection, RouteStatus } from '$lib/types';
	import { DIFFICULTY_ORDER, DIFFICULTY_LABELS, ROUTE_COLOR_LABELS, WALL_SECTION_LABELS, ROUTE_STATUS_LABELS } from '$lib/types';

	export let section: WallSection | undefined = undefined;
	export let difficulty: Difficulty | undefined = undefined;
	export let color: RouteColor | undefined = undefined;
	export let status: RouteStatus | undefined = undefined;

	export let onSectionChange: ((value: WallSection | undefined) => void) | undefined = undefined;
	export let onDifficultyChange: ((value: Difficulty | undefined) => void) | undefined = undefined;
	export let onColorChange: ((value: RouteColor | undefined) => void) | undefined = undefined;
	export let onStatusChange: ((value: RouteStatus | undefined) => void) | undefined = undefined;

	function handleSectionChange(e: Event): void {
		const target = e.target as HTMLSelectElement;
		const value = target.value || undefined;
		onSectionChange?.(value as WallSection | undefined);
	}

	function handleDifficultyChange(e: Event): void {
		const target = e.target as HTMLSelectElement;
		const value = target.value || undefined;
		onDifficultyChange?.(value as Difficulty | undefined);
	}

	function handleColorChange(e: Event): void {
		const target = e.target as HTMLSelectElement;
		const value = target.value || undefined;
		onColorChange?.(value as RouteColor | undefined);
	}

	function handleStatusChange(e: Event): void {
		const target = e.target as HTMLSelectElement;
		const value = target.value || undefined;
		onStatusChange?.(value as RouteStatus | undefined);
	}

	function clearAll(): void {
		onSectionChange?.(undefined);
		onDifficultyChange?.(undefined);
		onColorChange?.(undefined);
		onStatusChange?.(undefined);
	}

	$: hasFilters = section || difficulty || color || status;
</script>

<div class="filter-panel">
	<div class="filter-header">
		<h3 class="filter-title">筛选条件</h3>
		{#if hasFilters}
			<button class="clear-btn" on:click={clearAll}>
				清除全部
			</button>
		{/if}
	</div>

	<div class="filter-grid">
		<div class="filter-item">
			<label class="filter-label">墙面区域</label>
			<select class="select-field" bind:value={section} on:change={handleSectionChange}>
				<option value="">全部区域</option>
				{#each (['A', 'B', 'C', 'D', 'E'] as WallSection[]) as s}
					<option value={s}>{WALL_SECTION_LABELS[s]}</option>
				{/each}
			</select>
		</div>

		<div class="filter-item">
			<label class="filter-label">难度等级</label>
			<select class="select-field" bind:value={difficulty} on:change={handleDifficultyChange}>
				<option value="">全部难度</option>
				{#each DIFFICULTY_ORDER as d}
					<option value={d}>{d} - {DIFFICULTY_LABELS[d]}</option>
				{/each}
			</select>
		</div>

		<div class="filter-item">
			<label class="filter-label">线路颜色</label>
			<select class="select-field" bind:value={color} on:change={handleColorChange}>
				<option value="">全部颜色</option>
				{#each Object.entries(ROUTE_COLOR_LABELS) as [c, label]}
					<option value={c}>{label}</option>
				{/each}
			</select>
		</div>

		<div class="filter-item">
			<label class="filter-label">线路状态</label>
			<select class="select-field" bind:value={status} on:change={handleStatusChange}>
				<option value="">全部状态</option>
				{#each Object.entries(ROUTE_STATUS_LABELS) as [s, label]}
					<option value={s}>{label}</option>
				{/each}
			</select>
		</div>
	</div>
</div>

<style>
	.filter-panel {
		background: linear-gradient(145deg, #1a1a2e, #16213e);
		border-radius: 12px;
		padding: 20px;
		margin-bottom: 20px;
	}

	.filter-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	.filter-title {
		font-size: 14px;
		font-weight: 600;
		color: #e5e5e5;
		margin: 0;
	}

	.clear-btn {
		background: none;
		border: none;
		color: #ffb703;
		font-size: 12px;
		cursor: pointer;
		padding: 4px 8px;
		border-radius: 4px;
		transition: background-color 0.2s ease;
	}

	.clear-btn:hover {
		background-color: rgba(255, 183, 3, 0.1);
	}

	.filter-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 16px;
	}

	.filter-item {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.filter-label {
		font-size: 12px;
		color: #94a3b8;
		font-weight: 500;
	}
</style>
