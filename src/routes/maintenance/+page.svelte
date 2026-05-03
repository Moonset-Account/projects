<script lang="ts">
	import { onMount } from 'svelte';
	import type { Hold, MaintenanceRecord, Feedback, WearLevel, FeedbackStatus } from '$lib/types';
	import {
		getAllHolds,
		getHoldsForMaintenance,
		getMaintenanceRecords,
		getFeedbackByStatus,
		updateHold,
		createMaintenanceRecord,
		updateFeedbackStatus,
		getStatistics
	} from '$lib/database/db';
	import Loading from '$lib/components/Loading.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import ErrorState from '$lib/components/ErrorState.svelte';
	import { Icon } from '@iconify/svelte';
	import { WEAR_LEVEL_LABELS, WEAR_LEVEL_COLORS, FEEDBACK_STATUS_LABELS } from '$lib/types';

	let loading = true;
	let error: string | null = null;
	let allHolds: Hold[] = [];
	let maintenanceHolds: Hold[] = [];
	let maintenanceRecords: MaintenanceRecord[] = [];
	let pendingFeedback: Feedback[] = [];
	let reviewedFeedback: Feedback[] = [];
	let resolvedFeedback: Feedback[] = [];
	let viewMode: 'card' | 'list' = 'card';
	let activeTab: 'maintenance' | 'feedback' | 'records' = 'maintenance';
	let selectedHold: Hold | null = null;
	let statistics: {
		totalRoutes: number;
		activeRoutes: number;
		totalHolds: number;
		criticalWearHolds: number;
		pendingFeedback: number;
		avgPopularity: number;
	} | null = null;

	async function loadData(): Promise<void> {
		loading = true;
		error = null;
		try {
			const [holdsResult, maintenanceResult, recordsResult, pendingResult, reviewedResult, resolvedResult, statsResult] = await Promise.all([
				getAllHolds(),
				getHoldsForMaintenance(),
				getMaintenanceRecords(50),
				getFeedbackByStatus('pending'),
				getFeedbackByStatus('reviewed'),
				getFeedbackByStatus('resolved'),
				getStatistics()
			]);

			allHolds = holdsResult.success ? (holdsResult.data || []) : [];
			maintenanceHolds = maintenanceResult.success ? (maintenanceResult.data || []) : [];
			maintenanceRecords = recordsResult.success ? (recordsResult.data || []) : [];
			pendingFeedback = pendingResult.success ? (pendingResult.data || []) : [];
			reviewedFeedback = reviewedResult.success ? (reviewedResult.data || []) : [];
			resolvedFeedback = resolvedResult.success ? (resolvedResult.data || []) : [];
			statistics = statsResult.success ? (statsResult.data || null) : null;
		} catch (e) {
			error = e instanceof Error ? e.message : '未知错误';
		} finally {
			loading = false;
		}
	}

	async function updateHoldWearLevel(hold: Hold, newLevel: WearLevel): Promise<void> {
		const result = await updateHold(hold.id, {
			wear_level: newLevel,
			last_maintenance_date: new Date().toISOString().split('T')[0],
			next_maintenance_date: newLevel === 'critical' || newLevel === 'high'
				? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
				: null
		});

		if (result.success) {
			await createMaintenanceRecord({
				hold_id: hold.id,
				route_id: hold.route_id,
				action: `更新磨损等级: ${WEAR_LEVEL_LABELS[hold.wear_level]} → ${WEAR_LEVEL_LABELS[newLevel]}`,
				performed_by: '系统管理员',
				performed_date: new Date().toISOString().split('T')[0],
				notes: ''
			});
			await loadData();
		}
	}

	async function handleFeedbackStatusChange(feedback: Feedback, newStatus: FeedbackStatus): Promise<void> {
		const result = await updateFeedbackStatus(feedback.id, newStatus, '系统管理员');
		if (result.success) {
			await loadData();
		}
	}

	onMount(() => {
		loadData();
	});

	function getWearLevelClass(level: WearLevel): string {
		return `wear-level-${level}`;
	}
</script>

<div class="page-container">
	<div class="page-header">
		<div class="header-title">
			<h1>岩点维护与反馈</h1>
			<p class="subtitle">管理岩点磨损状态、维护计划和会员反馈</p>
		</div>

		{#if statistics}
			<div class="stats-bar">
				<div class="stat-card warning">
					<span class="stat-icon">
						<Icon icon="mdi:alert" width="24" height="24" />
					</span>
					<div class="stat-info">
						<span class="stat-value">{statistics.criticalWearHolds}</span>
						<span class="stat-label">需维护岩点</span>
					</div>
				</div>
				<div class="stat-card info">
					<span class="stat-icon">
						<Icon icon="mdi:message-text" width="24" height="24" />
					</span>
					<div class="stat-info">
						<span class="stat-value">{statistics.pendingFeedback}</span>
						<span class="stat-label">待处理反馈</span>
					</div>
				</div>
				<div class="stat-card success">
					<span class="stat-icon">
						<Icon icon="mdi:cube-outline" width="24" height="24" />
					</span>
					<div class="stat-info">
						<span class="stat-value">{statistics.totalHolds}</span>
						<span class="stat-label">总岩点数</span>
					</div>
				</div>
			</div>
		{/if}
	</div>

	{#if statistics && statistics.criticalWearHolds > 0}
		<div class="alert-banner critical">
			<span class="alert-icon">⚠️</span>
			<span class="alert-text">有 <strong>{statistics.criticalWearHolds}</strong> 个岩点需要紧急维护！请优先处理。</span>
		</div>
	{/if}

	<div class="tab-navigation">
		<button
			class="tab-button"
			class:active={activeTab === 'maintenance'}
			on:click={() => activeTab = 'maintenance'}
		>
			<Icon icon="mdi:wrench" width="18" height="18" />
			<span>维护计划</span>
			{#if maintenanceHolds.length > 0}
				<span class="tab-badge">{maintenanceHolds.length}</span>
			{/if}
		</button>
		<button
			class="tab-button"
			class:active={activeTab === 'feedback'}
			on:click={() => activeTab = 'feedback'}
		>
			<Icon icon="mdi:message-text" width="18" height="18" />
			<span>会员反馈</span>
			{#if pendingFeedback.length > 0}
				<span class="tab-badge pending">{pendingFeedback.length}</span>
			{/if}
		</button>
		<button
			class="tab-button"
			class:active={activeTab === 'records'}
			on:click={() => activeTab = 'records'}
		>
			<Icon icon="mdi:history" width="18" height="18" />
			<span>维护记录</span>
		</button>
	</div>

	{#if loading}
		<Loading message="加载维护数据中..." />
	{:else if error}
		<ErrorState title="加载失败" message={error} onRetry={loadData} />
	{:else if activeTab === 'maintenance'}
		<div class="maintenance-content">
			<div class="content-header">
				<h2>需维护岩点</h2>
				<div class="view-toggle">
					<button
						class="toggle-btn"
						class:active={viewMode === 'card'}
						on:click={() => viewMode = 'card'}
					>
						<Icon icon="mdi:view-grid" width="20" height="20" />
					</button>
					<button
						class="toggle-btn"
						class:active={viewMode === 'list'}
						on:click={() => viewMode = 'list'}
					>
						<Icon icon="mdi:view-list" width="20" height="20" />
					</button>
				</div>
			</div>

			{#if maintenanceHolds.length > 0}
				{#if viewMode === 'card'}
					<div class="holds-grid">
						{#each maintenanceHolds as hold}
							<div class="card hold-card {getWearLevelClass(hold.wear_level)}">
								<div class="hold-header">
									<span class="hold-position">#{hold.grid_position}</span>
									<span class="badge badge-{hold.wear_level === 'critical' ? 'danger' : 'warning'}">
										{WEAR_LEVEL_LABELS[hold.wear_level]}
									</span>
								</div>
								<div class="hold-details">
									<div class="detail-row">
										<span class="detail-label">区域</span>
										<span class="detail-value">区域 {hold.section}</span>
									</div>
									<div class="detail-row">
										<span class="detail-label">所属线路</span>
										<span class="detail-value">{hold.route_id ? `线路 #${hold.route_id}` : '闲置'}</span>
									</div>
									<div class="detail-row">
										<span class="detail-label">上次维护</span>
										<span class="detail-value">{hold.last_maintenance_date}</span>
									</div>
									{#if hold.next_maintenance_date}
										<div class="detail-row urgent">
											<span class="detail-label">计划维护</span>
											<span class="detail-value">{hold.next_maintenance_date}</span>
										</div>
									{/if}
								</div>
								{#if hold.notes}
									<div class="hold-notes">
										<span class="note-icon">📝</span>
										<span>{hold.notes}</span>
									</div>
								{/if}
								<div class="hold-actions">
									<select
										class="select-field small"
										value={hold.wear_level}
										on:change={(e) => {
											const target = e.target as HTMLSelectElement;
											updateHoldWearLevel(hold, target.value as WearLevel);
										}}
									>
										{#each (['low', 'medium', 'high', 'critical'] as WearLevel[]) as level}
											<option value={level}>{WEAR_LEVEL_LABELS[level]}</option>
										{/each}
									</select>
								</div>
							</div>
						{/each}
					</div>
				{:else}
					<div class="table-container">
						<table>
							<thead>
								<tr>
									<th>位置</th>
									<th>区域</th>
									<th>所属线路</th>
									<th>磨损等级</th>
									<th>上次维护</th>
									<th>计划维护</th>
									<th>操作</th>
								</tr>
							</thead>
							<tbody>
								{#each maintenanceHolds as hold}
									<tr class="{getWearLevelClass(hold.wear_level)}">
										<td>
											<span class="strong">#{hold.grid_position}</span>
										</td>
										<td>区域 {hold.section}</td>
										<td>{hold.route_id ? `线路 #${hold.route_id}` : '闲置'}</td>
										<td>
											<span class="badge badge-{hold.wear_level === 'critical' ? 'danger' : 'warning'}">
												{WEAR_LEVEL_LABELS[hold.wear_level]}
											</span>
										</td>
										<td>{hold.last_maintenance_date}</td>
										<td>{hold.next_maintenance_date || '-'}</td>
										<td>
											<select
												class="select-field small"
												value={hold.wear_level}
												on:change={(e) => {
													const target = e.target as HTMLSelectElement;
													updateHoldWearLevel(hold, target.value as WearLevel);
												}}
											>
												{#each (['low', 'medium', 'high', 'critical'] as WearLevel[]) as level}
													<option value={level}>{WEAR_LEVEL_LABELS[level]}</option>
												{/each}
											</select>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			{:else}
				<EmptyState
					title="暂无需维护的岩点"
					description="所有岩点状态良好"
					icon="✅"
				/>
			{/if}
		</div>
	{:else if activeTab === 'feedback'}
		<div class="feedback-content">
			<div class="feedback-sections">
				<div class="feedback-section">
					<h3>待处理反馈
						{#if pendingFeedback.length > 0}
							<span class="badge badge-danger">{pendingFeedback.length}</span>
						{/if}
					</h3>
					{#if pendingFeedback.length > 0}
						<div class="feedback-list">
							{#each pendingFeedback as fb}
								<div class="card feedback-card pending">
									<div class="feedback-header">
										<span class="member-name">{fb.member_name}</span>
										<span class="feedback-date">{new Date(fb.created_at).toLocaleDateString('zh-CN')}</span>
									</div>
									<div class="feedback-content">
										<p>{fb.content}</p>
									</div>
									<div class="feedback-footer">
										<div class="feedback-meta">
											<span class="route-ref">线路 #{fb.route_id}</span>
											<span class="rating">
												{#each Array(5) as _, i}
													<span class="star" class:filled={i < fb.rating}>★</span>
												{/each}
											</span>
											{#if fb.wear_concern}
												<span class="wear-concern">⚠️ 磨损问题</span>
											{/if}
										</div>
										<div class="feedback-actions">
											<button
												class="btn-secondary small"
												on:click={() => handleFeedbackStatusChange(fb, 'reviewed')}
											>
												标记已阅
											</button>
											<button
												class="btn-primary small"
												on:click={() => handleFeedbackStatusChange(fb, 'resolved')}
											>
												标记解决
											</button>
										</div>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<EmptyState
							title="暂无待处理反馈"
							description="所有反馈都已处理完毕"
							icon="📭"
						/>
					{/if}
				</div>

				<div class="feedback-section">
					<h3>已审阅反馈</h3>
					{#if reviewedFeedback.length > 0}
						<div class="feedback-list">
							{#each reviewedFeedback as fb}
								<div class="card feedback-card reviewed">
									<div class="feedback-header">
										<span class="member-name">{fb.member_name}</span>
										<span class="badge badge-info">已审阅</span>
									</div>
									<div class="feedback-content">
										<p>{fb.content}</p>
									</div>
									<div class="feedback-actions">
										<button
											class="btn-primary small"
											on:click={() => handleFeedbackStatusChange(fb, 'resolved')}
										>
											标记解决
										</button>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<EmptyState
							title="暂无已审阅反馈"
							description="审阅中的反馈将显示在这里"
							icon="📋"
						/>
					{/if}
				</div>

				<div class="feedback-section">
					<h3>已解决反馈</h3>
					{#if resolvedFeedback.length > 0}
						<div class="feedback-list">
							{#each resolvedFeedback as fb}
								<div class="card feedback-card resolved">
									<div class="feedback-header">
										<span class="member-name">{fb.member_name}</span>
										<span class="badge badge-success">已解决</span>
									</div>
									<div class="feedback-content">
										<p>{fb.content}</p>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<EmptyState
							title="暂无已解决反馈"
							description="解决后的反馈将显示在这里"
							icon="✅"
						/>
					{/if}
				</div>
			</div>
		</div>
	{:else if activeTab === 'records'}
		<div class="records-content">
			<div class="content-header">
				<h2>维护记录</h2>
			</div>

			{#if maintenanceRecords.length > 0}
				<div class="table-container">
					<table>
						<thead>
							<tr>
								<th>日期</th>
								<th>岩点位置</th>
								<th>操作内容</th>
								<th>执行人</th>
								<th>备注</th>
							</tr>
						</thead>
						<tbody>
							{#each maintenanceRecords as record}
								<tr>
									<td>{record.performed_date}</td>
									<td>
										<span class="strong">#{record.hold_id}</span>
									</td>
									<td>{record.action}</td>
									<td>{record.performed_by}</td>
									<td>{record.notes || '-'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<EmptyState
					title="暂无维护记录"
					description="维护操作将自动记录在这里"
					icon="📜"
				/>
			{/if}
		</div>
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

	.stat-card.warning {
		border-left: 3px solid #fbbf24;
	}

	.stat-card.info {
		border-left: 3px solid #457b9d;
	}

	.stat-card.success {
		border-left: 3px solid #4ade80;
	}

	.stat-icon {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(145deg, rgba(255, 183, 3, 0.1), rgba(251, 133, 0, 0.05));
		color: #ffb703;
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

	.alert-banner {
		padding: 16px 20px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.alert-banner.critical {
		background: linear-gradient(145deg, rgba(239, 68, 68, 0.2), rgba(127, 29, 29, 0.2));
		border: 1px solid rgba(239, 68, 68, 0.3);
	}

	.alert-icon {
		font-size: 20px;
	}

	.alert-text {
		color: #fca5a5;
		font-size: 14px;
	}

	.alert-text strong {
		color: #ef4444;
	}

	.tab-navigation {
		display: flex;
		gap: 4px;
		background-color: rgba(255, 255, 255, 0.02);
		padding: 4px;
		border-radius: 12px;
		width: fit-content;
	}

	.tab-button {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px 20px;
		border-radius: 8px;
		border: none;
		background: none;
		color: #64748b;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.tab-button:hover:not(.active) {
		color: #94a3b8;
		background-color: rgba(255, 255, 255, 0.05);
	}

	.tab-button.active {
		background: linear-gradient(145deg, rgba(255, 183, 3, 0.2), rgba(251, 133, 0, 0.1));
		color: #ffb703;
	}

	.tab-badge {
		background-color: rgba(255, 183, 3, 0.3);
		color: #ffb703;
		padding: 2px 8px;
		border-radius: 10px;
		font-size: 11px;
		font-weight: 600;
	}

	.tab-badge.pending {
		background-color: rgba(239, 68, 68, 0.3);
		color: #ef4444;
	}

	.content-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	.content-header h2 {
		font-size: 18px;
		font-weight: 600;
		color: #e5e5e5;
		margin: 0;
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

	.holds-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 16px;
	}

	.hold-card {
		transition: all 0.2s ease;
	}

	.hold-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 12px;
	}

	.hold-position {
		font-size: 16px;
		font-weight: 700;
		color: #e5e5e5;
	}

	.hold-details {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-bottom: 12px;
	}

	.detail-row {
		display: flex;
		justify-content: space-between;
		font-size: 13px;
	}

	.detail-row.urgent {
		color: #ef4444;
	}

	.detail-label {
		color: #64748b;
	}

	.detail-value {
		color: #e5e5e5;
		font-weight: 500;
	}

	.hold-notes {
		display: flex;
		align-items: flex-start;
		gap: 6px;
		padding: 10px;
		background-color: rgba(251, 191, 36, 0.1);
		border-radius: 8px;
		margin-bottom: 12px;
		font-size: 12px;
		color: #fbbf24;
	}

	.hold-actions {
		padding-top: 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.05);
	}

	.select-field.small {
		padding: 6px 10px;
		font-size: 12px;
	}

	.strong {
		font-weight: 600;
		color: #e5e5e5;
	}

	.feedback-sections {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
		gap: 24px;
	}

	.feedback-section h3 {
		font-size: 16px;
		font-weight: 600;
		color: #e5e5e5;
		margin: 0 0 16px 0;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.feedback-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.feedback-card {
		transition: all 0.2s ease;
	}

	.feedback-card.pending {
		border-left: 3px solid #ef4444;
	}

	.feedback-card.reviewed {
		border-left: 3px solid #457b9d;
	}

	.feedback-card.resolved {
		border-left: 3px solid #4ade80;
		opacity: 0.8;
	}

	.feedback-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8px;
	}

	.member-name {
		font-weight: 600;
		color: #e5e5e5;
	}

	.feedback-date {
		font-size: 12px;
		color: #64748b;
	}

	.feedback-content p {
		margin: 0;
		font-size: 14px;
		color: #cbd5e1;
		line-height: 1.5;
	}

	.feedback-footer {
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.feedback-meta {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}

	.route-ref {
		font-size: 12px;
		color: #64748b;
	}

	.rating {
		display: flex;
		gap: 2px;
	}

	.star {
		color: #374151;
		font-size: 14px;
	}

	.star.filled {
		color: #fbbf24;
	}

	.wear-concern {
		font-size: 12px;
		color: #ef4444;
		background-color: rgba(239, 68, 68, 0.1);
		padding: 2px 8px;
		border-radius: 4px;
	}

	.feedback-actions {
		display: flex;
		gap: 8px;
	}

	.btn-primary.small,
	.btn-secondary.small {
		padding: 6px 12px;
		font-size: 12px;
	}
</style>
