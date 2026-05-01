<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import StatsCard from '$lib/components/StatsCard.svelte';
	import ProfileCard from '$lib/components/ProfileCard.svelte';
	import WeightChart from '$lib/components/WeightChart.svelte';
	import BatchEntryModal from '$lib/components/BatchEntryModal.svelte';
	import LoadingState from '$lib/components/LoadingState.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	let loading = false;
	let showBatchModal = false;
	let selectedPoint: { index: number; reason: string } | null = null;

	async function handleGroupChange(group: string) {
		loading = true;
		const params = new URLSearchParams($page.url.searchParams);
		params.set('group', group);
		await goto(`?${params.toString()}`);
		loading = false;
	}

	async function handleRabbitSelect(rabbitId: string) {
		loading = true;
		const params = new URLSearchParams($page.url.searchParams);
		params.set('rabbit', rabbitId);
		await goto(`?${params.toString()}`);
		loading = false;
	}

	async function handleChartPointClick(index: number) {
		if (data.chartData) {
			const abnormal = data.chartData.abnormalPoints.find((p) => p.index === index);
			if (abnormal) {
				selectedPoint = abnormal;
			}
		}
	}

	async function handleBatchSubmit(event: CustomEvent) {
		const { entries } = event.detail;
		
		loading = true;

		try {
			const response = await fetch('/api/weight-records/batch', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ records: entries })
			});

			if (response.ok) {
				await goto($page.url.href);
			}
		} catch (error) {
			console.error('批量录入失败:', error);
		} finally {
			loading = false;
		}
	}

	function formatDate(date: Date | string): string {
		return new Date(date).toLocaleDateString('zh-CN');
	}

	function getStatusBadgeClass(isAbnormal: boolean): string {
		return isAbnormal ? 'badge-danger' : 'badge-success';
	}

	function getStatusText(isAbnormal: boolean, abnormalReason: string | null): string {
		return isAbnormal ? `异常: ${abnormalReason || '未知原因'}` : '正常';
	}
</script>

<svelte:head>
	<title>体重记录 - 实验室助手</title>
</svelte:head>

<div class="page-header">
	<h1>体重曲线记录</h1>
	<p>记录和分析每只兔子的体重变化趋势</p>
</div>

{#if loading}
	<LoadingState message="加载数据中..." />
{:else}
	<div class="stats-grid">
		<StatsCard
			value={data.stats.totalRabbits}
			label="实验对象总数"
			icon="🐰"
		/>
		<StatsCard
			value={data.stats.totalRecords}
			label="体重记录总数"
			icon="📊"
		/>
		<StatsCard
			value={data.stats.abnormalRecords}
			label="异常波动记录"
			icon="⚠️"
		/>
		<StatsCard
			value={data.stats.groupsCount}
			label="分组数量"
			icon="📁"
		/>
	</div>

	<div class="filter-bar">
		<div class="filter-item">
			<label>选择分组</label>
			<select
				class="form-select"
				value={data.selectedGroup}
				on:change={(e) => handleGroupChange((e.target as HTMLSelectElement).value)}
			>
				{#each data.groups as group}
					<option value={group}>{group === 'all' ? '全部' : group}</option>
				{/each}
			</select>
		</div>
		<div class="filter-item flex items-end">
			<button class="btn btn-primary" on:click={() => (showBatchModal = true)}>
				批量录入
			</button>
		</div>
	</div>

	<div class="grid grid-2">
		<div class="card">
			<div class="card-header">
				<h2>实验对象列表</h2>
			</div>
			{#if data.rabbits.length > 0}
				<div class="table-container">
					<table class="table">
						<thead>
							<tr>
								<th>编号</th>
								<th>名称</th>
								<th>分组</th>
								<th>当前体重</th>
								<th>体重变化</th>
								<th>操作</th>
							</tr>
						</thead>
						<tbody>
							{#each data.rabbits as rabbit}
								<tr
									class:hover={data.selectedRabbit?.id === rabbit.id}
									style:cursor="pointer"
								>
									<td><strong>{rabbit.identifier}</strong></td>
									<td>{rabbit.name}</td>
									<td><span class="badge badge-info">{rabbit.groupName}</span></td>
									<td>{rabbit.latestWeight ? `${rabbit.latestWeight}g` : '-'}</td>
									<td>
										{#if rabbit.weightChange !== null}
											<span
												class:text-green-600={rabbit.weightChange > 0}
												class:text-red-600={rabbit.weightChange < 0}
											>
												{rabbit.weightChange > 0 ? '+' : ''}{rabbit.weightChange}g
											</span>
										{:else}
											-
										{/if}
									</td>
									<td>
										<button
											class="btn btn-secondary btn-sm"
											on:click={() => handleRabbitSelect(rabbit.id)}
										>
											查看详情
										</button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<EmptyState
					icon="🐰"
					title="暂无实验对象"
					description="当前分组下还没有实验对象"
				/>
			{/if}
		</div>

		{#if data.selectedRabbit}
			<div class="card">
				<div class="card-header">
					<h2>实验对象档案</h2>
				</div>
				<ProfileCard rabbit={data.selectedRabbit} />
			</div>
		{:else}
			<div class="card">
				<EmptyState
					icon="👆"
					title="选择实验对象"
					description="点击左侧列表中的「查看详情」按钮查看具体信息"
				/>
			</div>
		{/if}
	</div>

	{#if data.selectedRabbit && data.chartData}
		<div class="card">
			<div class="card-header">
				<h2>体重变化曲线</h2>
			</div>
			<WeightChart
				chartData={data.chartData}
				onPointClick={handleChartPointClick}
			/>
			{#if selectedPoint}
				<div class="mt-4 p-4 bg-red-50 rounded-md border border-red-200">
					<p class="text-red-700">
						<strong>异常记录：</strong>{selectedPoint.reason}
					</p>
				</div>
			{/if}
		</div>
	{/if}

	{#if data.selectedRabbit && data.weightRecords}
		<div class="card">
			<div class="card-header">
				<h2>体重记录历史</h2>
			</div>
			{#if data.weightRecords.length > 0}
				<div class="table-container">
					<table class="table">
						<thead>
							<tr>
								<th>记录日期</th>
								<th>体重 (g)</th>
								<th>状态</th>
								<th>备注</th>
							</tr>
						</thead>
						<tbody>
							{#each [...data.weightRecords].reverse() as record}
								<tr>
									<td>{formatDate(record.recordDate)}</td>
									<td><strong>{record.weight}</strong></td>
									<td>
										<span class="badge {getStatusBadgeClass(record.isAbnormal)}">
											{getStatusText(record.isAbnormal, record.abnormalReason)}
										</span>
									</td>
									<td>{record.notes || '-'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}
				<EmptyState
					icon="📋"
					title="暂无体重记录"
					description="该实验对象还没有体重记录"
				/>
			{/if}
		</div>
	{/if}

	<BatchEntryModal
		isOpen={showBatchModal}
		rabbits={data.allRabbits}
		on:close={() => (showBatchModal = false)}
		on:submit={handleBatchSubmit}
	/>
{/if}

<style>
	.text-green-600 {
		color: #16a34a;
	}
	.text-red-600 {
		color: #dc2626;
	}

	.bg-red-50 {
		background-color: #fef2f2;
	}

	.border-red-200 {
		border-color: #fecaca;
	}

	.text-red-700 {
		color: #b91c1c;
	}

	.mt-4 {
		margin-top: 16px;
	}

	.p-4 {
		padding: 16px;
	}

	.rounded-md {
		border-radius: 6px;
	}

	.border {
		border-width: 1px;
	}

	tr:hover {
		background-color: #f8fafc;
	}
</style>
