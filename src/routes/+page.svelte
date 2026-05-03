<script lang="ts">
	import { onMount } from 'svelte';
	import type { Route, Hold, Difficulty, RouteColor, WallSection, RouteStatus } from '$lib/types';
	import { getAllRoutes, getAllHolds, getRoutesByFilters } from '$lib/database/db';
	import Loading from '$lib/components/Loading.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import ErrorState from '$lib/components/ErrorState.svelte';
	import FilterPanel from '$lib/components/FilterPanel.svelte';
	import WallGrid from '$lib/components/WallGrid.svelte';
	import RouteCard from '$lib/components/RouteCard.svelte';
	import { Icon } from '@iconify/svelte';
	import { DIFFICULTY_LABELS, ROUTE_COLOR_LABELS, WALL_SECTION_LABELS, ROUTE_STATUS_LABELS } from '$lib/types';

    let loading = true;
	let error: string | null = null;
	let routes: Route[] = [];
	let filteredRoutes: Route[] = [];
	let holds: Hold[] = [];
	let selectedRoute: Route | null = null;
	let viewMode: 'card' | 'list' = 'card';

	let filterSection: WallSection | undefined = undefined;
	let filterDifficulty: Difficulty | undefined = undefined;
	let filterColor: RouteColor | undefined = undefined;
	let filterStatus: RouteStatus | undefined = undefined;

	async function loadData(): Promise<void> {
		loading = true;
		error = null;
		try {
			const [routesResult, holdsResult] = await Promise.all([
				getAllRoutes(),
				getAllHolds()
			]);

			if (!routesResult.success || !holdsResult.success) {
				error = routesResult.error || holdsResult.error || '加载数据失败';
				return;
			}

			routes = routesResult.data || [];
			holds = holdsResult.data || [];
			applyFilters();
		} catch (e) {
			error = e instanceof Error ? e.message : '未知错误';
		} finally {
			loading = false;
		}
	}

	function applyFilters(): void {
		if (!filterSection && !filterDifficulty && !filterColor && !filterStatus) {
			filteredRoutes = [...routes];
			return;
		}

		filteredRoutes = routes.filter(route => {
			if (filterSection && route.section !== filterSection) return false;
			if (filterDifficulty && route.difficulty !== filterDifficulty) return false;
			if (filterColor && route.color !== filterColor) return false;
			if (filterStatus && route.status !== filterStatus) return false;
			return true;
		});
	}

	function handleRouteClick(route: Route): void {
		selectedRoute = selectedRoute?.id === route.id ? null : route;
	}

	function handleSectionChange(value: WallSection | undefined): void {
		filterSection = value;
		applyFilters();
	}

	function handleDifficultyChange(value: Difficulty | undefined): void {
		filterDifficulty = value;
		applyFilters();
	}

	function handleColorChange(value: RouteColor | undefined): void {
		filterColor = value;
		applyFilters();
	}

	function handleStatusChange(value: RouteStatus | undefined): void {
		filterStatus = value;
		applyFilters();
	}

	onMount(() => {
		loadData();
	});

	$: totalRoutes = routes.length;
	$: activeRoutes = routes.filter(r => r.status === 'active').length;
	$: maintenanceRoutes = routes.filter(r => r.status === 'maintenance').length;
</script>

<div class="page-container">
	<div class="page-header">
		<div class="header-title">
			<h1>岩墙线路地图</h1>
			<p class="subtitle">查看和管理攀岩馆的所有线路设置</p>
		</div>

		<div class="stats-bar">
			<div class="stat-card">
				<span class="stat-icon total">
					<Icon icon="mdi:routes" width="24" height="24" />
				</span>
				<div class="stat-info">
					<span class="stat-value">{totalRoutes}</span>
					<span class="stat-label">总线路数</span>
				</div>
			</div>
			<div class="stat-card">
				<span class="stat-icon active">
					<Icon icon="mdi:check-circle" width="24" height="24" />
				</span>
				<div class="stat-info">
					<span class="stat-value">{activeRoutes}</span>
					<span class="stat-label">开放中</span>
				</div>
			</div>
			<div class="stat-card">
				<span class="stat-icon maintenance">
					<Icon icon="mdi:wrench" width="24" height="24" />
				</span>
				<div class="stat-info">
					<span class="stat-value">{maintenanceRoutes}</span>
					<span class="stat-label">维护中</span>
				</div>
			</div>
		</div>
	</div>

	<FilterPanel
		section={filterSection}
		difficulty={filterDifficulty}
		color={filterColor}
		status={filterStatus}
		onSectionChange={handleSectionChange}
		onDifficultyChange={handleDifficultyChange}
		onColorChange={handleColorChange}
		onStatusChange={handleStatusChange}
	/>

	{#if loading}
		<Loading message="加载岩墙数据中..." />
	{:else if error}
		<ErrorState title="加载失败" message={error} onRetry={loadData} />
	{:else}
		<div class="content-grid">
			<div class="wall-section">
				<div class="section-header">
					<h2>岩墙布局</h2>
					<p class="section-hint">点击岩点查看所属线路</p>
				</div>

				{#if holds.length > 0}
					<WallGrid
						routes={filteredRoutes}
						holds={holds}
						selectedRoute={selectedRoute}
						onRouteClick={handleRouteClick}
					/>
				{:else}
					<EmptyState
						title="暂无岩点数据"
						description="岩墙还没有配置任何岩点"
						icon="🧱"
					/>
				{/if}
			</div>

			<div class="routes-section">
				<div class="section-header">
					<h2>线路列表</h2>
					<div class="view-toggle">
						<button
							class="toggle-btn"
							class:active={viewMode === 'card'}
							on:click={() => viewMode = 'card'}
							aria-label="卡片视图"
						>
							<Icon icon="mdi:view-grid" width="20" height="20" />
						</button>
						<button
							class="toggle-btn"
							class:active={viewMode === 'list'}
							on:click={() => viewMode = 'list'}
							aria-label="列表视图"
						>
							<Icon icon="mdi:view-list" width="20" height="20" />
						</button>
					</div>
				</div>

				{#if filteredRoutes.length > 0}
					{#if viewMode === 'card'}
						<div class="routes-grid">
							{#each filteredRoutes as route}
								<RouteCard
									{route}
									selected={selectedRoute?.id === route.id}
									onClick={() => handleRouteClick(route)}
								/>
							{/each}
						</div>
					{:else}
						<div class="table-container">
							<table>
								<thead>
									<tr>
										<th>线路名称</th>
										<th>难度</th>
										<th>区域</th>
										<th>开线人</th>
										<th>开线日期</th>
										<th>热度</th>
										<th>状态</th>
									</tr>
								</thead>
								<tbody>
									{#each filteredRoutes as route}
										<tr
											class:selected-row={selectedRoute?.id === route.id}
											on:click={() => handleRouteClick(route)}
										>
											<td>
												<div class="route-name-cell">
													<span class="color-dot route-color-{route.color}"></span>
													<span>{route.name}</span>
												</div>
											</td>
											<td>{route.difficulty}</td>
											<td>{route.section}</td>
											<td>{route.setter_name}</td>
											<td>{route.set_date}</td>
											<td>🔥 {route.popularity}</td>
											<td>
												<span class="badge badge-{route.status === 'active' ? 'success' : route.status === 'maintenance' ? 'warning' : 'danger'}">
													{route.status}
												</span>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				{:else}
					<EmptyState
						title="暂无符合条件的线路"
						description="尝试调整筛选条件"
						icon="🔍"
					/>
				{/if}
			</div>
		</div>

		{#if selectedRoute}
			<div class="modal-backdrop" on:click={() => selectedRoute = null}>
				<div class="modal-content" on:click|stopPropagation>
					<div class="modal-header">
						<div class="modal-title">
							<span class="color-dot-large route-color-{selectedRoute.color}"></span>
							<h3>{selectedRoute.name}</h3>
						</div>
						<button class="close-btn" on:click={() => selectedRoute = null}>
							<Icon icon="mdi:close" width="24" height="24" />
						</button>
					</div>

					<div class="modal-body">
						<div class="detail-grid">
							<div class="detail-item">
								<span class="detail-label">难度等级</span>
								<span class="detail-value">{selectedRoute.difficulty} - {DIFFICULTY_LABELS[selectedRoute.difficulty]}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">线路颜色</span>
								<span class="detail-value">{ROUTE_COLOR_LABELS[selectedRoute.color]}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">所在区域</span>
								<span class="detail-value">{WALL_SECTION_LABELS[selectedRoute.section]}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">开线人</span>
								<span class="detail-value">{selectedRoute.setter_name}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">开线日期</span>
								<span class="detail-value">{selectedRoute.set_date}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">热度</span>
								<span class="detail-value">🔥 {selectedRoute.popularity}</span>
							</div>
							<div class="detail-item full-width">
								<span class="detail-label">线路状态</span>
								<span class="detail-value">
									<span class="badge badge-{selectedRoute.status === 'active' ? 'success' : selectedRoute.status === 'maintenance' ? 'warning' : 'danger'}">
										{ROUTE_STATUS_LABELS[selectedRoute.status]}
									</span>
								</span>
							</div>
							{#if selectedRoute.notes}
								<div class="detail-item full-width">
									<span class="detail-label">备注</span>
									<span class="detail-value">{selectedRoute.notes}</span>
								</div>
							{/if}
						</div>

						<div class="route-holds">
							<h4>岩点位置 ({selectedRoute.hold_positions.length} 个)</h4>
							<div class="holds-list">
								{#each selectedRoute.hold_positions as pos}
									<span class="hold-pos-badge route-color-{selectedRoute.color}">
										{pos}
									</span>
								{/each}
							</div>
						</div>
					</div>

					<div class="modal-footer">
						<button class="btn-secondary" on:click={() => selectedRoute = null}>
							关闭
						</button>
					</div>
				</div>
			</div>
		{/if}
	{/if}
</div>

<style>
	.page-container {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.page-header {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.header-title h1 {
		font-size: 28px;
		font-weight: 700;
		color: #e5e5e5;
		margin: 0;
	}

	.subtitle {
		color: #64748b;
		font-size: 14px;
		margin: 4px 0 0 0;
	}

	.stats-bar {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 16px;
	}

	.stat-card {
		background: linear-gradient(145deg, #1a1a2e, #16213e);
		border-radius: 12px;
		padding: 16px 20px;
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.stat-icon {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.stat-icon.total {
		background: linear-gradient(145deg, rgba(255, 183, 3, 0.2), rgba(251, 133, 0, 0.1));
		color: #ffb703;
	}

	.stat-icon.active {
		background: linear-gradient(145deg, rgba(74, 222, 128, 0.2), rgba(42, 157, 143, 0.1));
		color: #4ade80;
	}

	.stat-icon.maintenance {
		background: linear-gradient(145deg, rgba(251, 191, 36, 0.2), rgba(251, 133, 0, 0.1));
		color: #fbbf24;
	}

	.stat-info {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.stat-value {
		font-size: 24px;
		font-weight: 700;
		color: #e5e5e5;
	}

	.stat-label {
		font-size: 12px;
		color: #64748b;
	}

	.content-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24px;
	}

	@media (max-width: 1024px) {
		.content-grid {
			grid-template-columns: 1fr;
		}
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	.section-header h2 {
		font-size: 18px;
		font-weight: 600;
		color: #e5e5e5;
		margin: 0;
	}

	.section-hint {
		font-size: 12px;
		color: #64748b;
		margin: 4px 0 0 0;
	}

	.view-toggle {
		display: flex;
		gap: 4px;
		background-color: rgba(255, 255, 255, 0.05);
		padding: 4px;
		border-radius: 8px;
	}

	.toggle-btn {
		background: none;
		border: none;
		padding: 6px 10px;
		border-radius: 6px;
		color: #64748b;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.toggle-btn:hover {
		color: #94a3b8;
	}

	.toggle-btn.active {
		background-color: rgba(255, 183, 3, 0.2);
		color: #ffb703;
	}

	.wall-section {
		display: flex;
		flex-direction: column;
	}

	.routes-section {
		display: flex;
		flex-direction: column;
	}

	.routes-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 16px;
	}

	.selected-row {
		background-color: rgba(255, 183, 3, 0.1) !important;
	}

	.route-name-cell {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.color-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}

	.modal-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px;
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
	}

	.modal-title {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.color-dot-large {
		width: 20px;
		height: 20px;
		border-radius: 50%;
	}

	.modal-title h3 {
		margin: 0;
		font-size: 20px;
		font-weight: 600;
		color: #e5e5e5;
	}

	.close-btn {
		background: none;
		border: none;
		color: #64748b;
		cursor: pointer;
		padding: 4px;
		border-radius: 6px;
		transition: all 0.2s ease;
	}

	.close-btn:hover {
		background-color: rgba(255, 255, 255, 0.1);
		color: #e5e5e5;
	}

	.modal-body {
		padding: 20px;
		max-height: 60vh;
		overflow-y: auto;
	}

	.detail-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 16px;
		margin-bottom: 24px;
	}

	.detail-item {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.detail-item.full-width {
		grid-column: 1 / -1;
	}

	.detail-label {
		font-size: 11px;
		color: #64748b;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.detail-value {
		font-size: 14px;
		color: #e5e5e5;
		font-weight: 500;
	}

	.route-holds h4 {
		font-size: 14px;
		font-weight: 600;
		color: #94a3b8;
		margin: 0 0 12px 0;
	}

	.holds-list {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.hold-pos-badge {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 12px;
		font-weight: 600;
		color: #1a1a2e;
	}

	.modal-footer {
		padding: 16px 20px;
		border-top: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		justify-content: flex-end;
	}
</style>
