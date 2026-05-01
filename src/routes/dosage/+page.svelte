<script lang="ts">
	import StatsCard from '$lib/components/StatsCard.svelte';
	import LoadingState from '$lib/components/LoadingState.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	let loading = false;

	async function handleExportCSV() {
		loading = true;
		try {
			const response = await fetch('/api/dosages/export?format=csv');
			if (response.ok) {
				const blob = await response.blob();
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = `dosages-${new Date().toISOString().split('T')[0]}.csv`;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				window.URL.revokeObjectURL(url);
			}
		} catch (error) {
			console.error('导出失败:', error);
		} finally {
			loading = false;
		}
	}

	function getAlertBadgeClass(status: string): string {
		switch (status) {
			case 'critical':
				return 'badge-danger';
			case 'warning':
				return 'badge-warning';
			default:
				return 'badge-success';
		}
	}

	function getAlertIcon(status: string): string {
		switch (status) {
			case 'critical':
				return '🚨';
			case 'warning':
				return '⚠️';
			default:
				return '✅';
		}
	}

	function getDaysRemainingText(days: number | null): string {
		if (days === null) return '-';
		if (days <= 3) return `${days} 天 (即将耗尽)`;
		return `${days} 天`;
	}
</script>

<svelte:head>
	<title>药剂量生成 - 实验室助手</title>
</svelte:head>

<div class="page-header">
	<h1>药剂量自动生成表</h1>
	<p>基于体重自动计算每日药剂量，跟踪饲料库存和采购提醒</p>
</div>

{#if loading}
	<LoadingState message="加载数据中..." />
{:else}
	<div class="stats-grid">
		<StatsCard
			value={data.dosages.length}
			label="需要给药的实验对象"
			icon="💊"
		/>
		<StatsCard
			value={data.feedInventory.length}
			label="饲料种类"
			icon="🥕"
		/>
		<StatsCard
			value={data.alerts.critical}
			label="紧急采购提醒"
			icon="🚨"
			trend={data.alerts.critical > 0 ? 'down' : 'neutral'}
			trendValue={data.alerts.critical > 0 ? '需要关注' : '正常'}
		/>
		<StatsCard
			value={data.alerts.warning}
			label="库存预警"
			icon="⚠️"
		/>
	</div>

	{#if data.alerts.critical > 0 || data.alerts.warning > 0}
		<div class="card" style:border-left="4px solid #ef4444">
			<div class="card-header">
				<h2>🚨 采购提醒</h2>
			</div>
			<div class="table-container">
				<table class="table">
					<thead>
						<tr>
							<th>状态</th>
							<th>饲料名称</th>
							<th>当前库存</th>
							<th>最低阈值</th>
							<th>预计可用天数</th>
						</tr>
					</thead>
					<tbody>
						{#each data.feedAlerts.filter((a) => a.status !== 'ok') as alert}
							<tr>
								<td>
									<span class="badge {getAlertBadgeClass(alert.status)}">
										{getAlertIcon(alert.status)} {alert.status === 'critical' ? '紧急' : '预警'}
									</span>
								</td>
								<td><strong>{alert.feedName}</strong></td>
								<td>{alert.currentQuantity} {alert.unit}</td>
								<td>{alert.minThreshold} {alert.unit}</td>
								<td>{getDaysRemainingText(alert.daysRemaining)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}

	<div class="grid grid-2">
		<div class="card">
			<div class="card-header">
				<h2>📋 每日药剂量计算表</h2>
				<button class="btn btn-primary btn-sm" on:click={handleExportCSV} disabled={loading}>
					{loading ? '导出中...' : '导出 CSV'}
				</button>
			</div>
			{#if data.dosages.length > 0}
				<div class="table-container">
					<table class="table">
						<thead>
							<tr>
								<th>编号</th>
								<th>名称</th>
								<th>体重 (g)</th>
								{#each data.medications as med}
									<th>{med.name}</th>
								{/each}
								<th>总剂量</th>
							</tr>
						</thead>
						<tbody>
							{#each data.dosages as dosage}
								<tr>
									<td><strong>{dosage.rabbitIdentifier}</strong></td>
									<td>{dosage.rabbitName}</td>
									<td>{dosage.weight}</td>
									{#each dosage.medications as med}
										<td>
											{med.dosage} {med.unit.replace('/kg', '')}
											{#if med.notes}
												<br /><span class="text-sm text-secondary">{med.notes}</span>
											{/if}
										</td>
									{/each}
									<td><strong>{dosage.totalDailyDosage} mg</strong></td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<EmptyState
					icon="💊"
					title="暂无药剂量数据"
					description="请先为实验对象添加体重记录"
				/>
			{/if}
		</div>

		<div class="card">
			<div class="card-header">
				<h2>🥕 饲料库存管理</h2>
			</div>
			{#if data.feedInventory.length > 0}
				<div class="table-container">
					<table class="table">
						<thead>
							<tr>
								<th>饲料名称</th>
								<th>当前库存</th>
								<th>最低阈值</th>
								<th>状态</th>
								<th>最后更新</th>
							</tr>
						</thead>
						<tbody>
							{#each data.feedInventory as feed}
								{@const alert = data.feedAlerts.find((a) => a.feedId === feed.id)}
								<tr>
									<td><strong>{feed.name}</strong></td>
									<td>{feed.quantity} {feed.unit}</td>
									<td>{feed.minThreshold} {feed.unit}</td>
									<td>
										{#if alert}
											<span class="badge {getAlertBadgeClass(alert.status)}">
												{getAlertIcon(alert.status)} {alert.status === 'critical' ? '紧急' : alert.status === 'warning' ? '预警' : '正常'}
											</span>
										{:else}
											<span class="badge badge-success">✅ 正常</span>
										{/if}
									</td>
									<td>{new Date(feed.lastUpdated).toLocaleDateString('zh-CN')}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<EmptyState
					icon="🥕"
					title="暂无饲料库存数据"
					description="请添加饲料库存信息"
				/>
			{/if}
		</div>
	</div>

	<div class="card">
		<div class="card-header">
			<h2>📋 药物配置</h2>
		</div>
		{#if data.medications.length > 0}
			<div class="table-container">
				<table class="table">
					<thead>
						<tr>
							<th>药物名称</th>
							<th>每公斤剂量</th>
							<th>单位</th>
							<th>备注</th>
						</tr>
					</thead>
					<tbody>
						{#each data.medications as med}
							<tr>
								<td><strong>{med.name}</strong></td>
								<td>{med.dosagePerKg}</td>
								<td>{med.unit}</td>
								<td>{med.notes || '-'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<EmptyState
				icon="💊"
				title="暂无药物配置"
				description="请添加药物配置信息"
			/>
		{/if}
	</div>
{/if}
