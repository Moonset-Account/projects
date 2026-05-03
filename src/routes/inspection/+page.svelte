<script lang="ts">
	import { onMount } from 'svelte';
	import { formatCurrency, formatDate, formatDateTime } from '$lib/utils';
	import { toastMessage } from '$lib/stores';
	import type { 
		RentalWithDetails, 
		DamageReportWithDetails, 
		InventoryStats,
		TurnoverStats
	} from '$lib/types';
	import type { 
		RentalStatus, 
		RepairStatus, 
		DamageSeverity 
	} from '@prisma/client';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	
	let loading = true;
	let error: string | null = null;
	
	let activeRentals: RentalWithDetails[] = [];
	let damageReports: DamageReportWithDetails[] = [];
	let inventoryStats: InventoryStats | null = null;
	let turnoverStats: TurnoverStats[] = [];
	
	let activeTab: 'rentals' | 'damages' | 'analytics' = 'rentals';
	let selectedRental: RentalWithDetails | null = null;
	let showInspectionModal = false;
	let showDamageModal = false;
	
	let inspectionForm = {
		rentalId: '',
		gearId: '',
		description: '',
		severity: 'MINOR' as DamageSeverity,
		estimatedCost: 0,
		notes: ''
	};
	
	let checkedItems: Map<string, { checked: boolean; status: 'pass' | 'fail' | 'pending'; notes: string }> = new Map();
	
	const standardChecklist = [
		{ id: '外观', name: '外观检查', description: '检查是否有划痕、变形、污渍' },
		{ id: '功能', name: '功能测试', description: '测试装备功能是否正常' },
		{ id: '配件', name: '配件完整性', description: '检查所有配件是否齐全' },
		{ id: '清洁', name: '清洁状况', description: '检查是否需要清洁' }
	];
	
	onMount(async () => {
		await loadData();
	});
	
	async function loadData() {
		loading = true;
		error = null;
		
		try {
			const [rentalsRes, damagesRes, statsRes] = await Promise.all([
				fetch('/api/rentals?status=ACTIVE'),
				fetch('/api/damages'),
				fetch('/api/stats?months=6')
			]);
			
			if (rentalsRes.ok) {
				const data = await rentalsRes.json();
				if (data.success) activeRentals = data.data;
			}
			
			if (damagesRes.ok) {
				const data = await damagesRes.json();
				if (data.success) damageReports = data.data;
			}
			
			if (statsRes.ok) {
				const data = await statsRes.json();
				if (data.success) {
					inventoryStats = data.data.inventory;
					turnoverStats = data.data.turnover;
				}
			}
		} catch (e) {
			error = e instanceof Error ? e.message : '加载数据失败';
		} finally {
			loading = false;
		}
	}
	
	function openInspection(rental: RentalWithDetails) {
		selectedRental = rental;
		showInspectionModal = true;
		
		checkedItems.clear();
		for (const item of rental.items) {
			for (const check of standardChecklist) {
				const key = `${item.gearId}-${check.id}`;
				checkedItems.set(key, {
					checked: false,
					status: 'pending',
					notes: ''
				});
			}
		}
	}
	
	function openDamageReport(rental: RentalWithDetails, gearId: string) {
		selectedRental = rental;
		inspectionForm = {
			rentalId: rental.id,
			gearId,
			description: '',
			severity: 'MINOR',
			estimatedCost: 0,
			notes: ''
		};
		showDamageModal = true;
	}
	
	async function submitDamageReport() {
		if (!inspectionForm.description.trim()) {
			toastMessage.set({ message: '请输入损坏描述', type: 'error' });
			return;
		}
		
		try {
			const res = await fetch('/api/damages', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					...inspectionForm,
					estimatedCost: inspectionForm.estimatedCost || undefined,
					photos: []
				})
			});
			
			const data = await res.json();
			
			if (data.success) {
				toastMessage.set({ message: '损坏报告提交成功', type: 'success' });
				showDamageModal = false;
				await loadData();
			} else {
				toastMessage.set({ message: data.error || '提交失败', type: 'error' });
			}
		} catch (e) {
			toastMessage.set({ message: '提交失败', type: 'error' });
		}
	}
	
	async function updateRepairStatus(damage: DamageReportWithDetails, newStatus: RepairStatus) {
		try {
			const res = await fetch(`/api/damages/${damage.id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					repairStatus: newStatus
				})
			});
			
			const data = await res.json();
			
			if (data.success) {
				toastMessage.set({ message: '状态更新成功', type: 'success' });
				await loadData();
			} else {
				toastMessage.set({ message: data.error || '更新失败', type: 'error' });
			}
		} catch (e) {
			toastMessage.set({ message: '更新失败', type: 'error' });
		}
	}
	
	async function markAsReturned(rental: RentalWithDetails) {
		try {
			const res = await fetch(`/api/rentals/${rental.id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					status: 'RETURNED'
				})
			});
			
			const data = await res.json();
			
			if (data.success) {
				toastMessage.set({ message: '归还确认成功', type: 'success' });
				showInspectionModal = false;
				await loadData();
			} else {
				toastMessage.set({ message: data.error || '操作失败', type: 'error' });
			}
		} catch (e) {
			toastMessage.set({ message: '操作失败', type: 'error' });
		}
	}
	
	function getSeverityColor(severity: DamageSeverity): string {
		switch (severity) {
			case 'MINOR': return 'text-green-600 bg-green-100';
			case 'MODERATE': return 'text-yellow-600 bg-yellow-100';
			case 'SEVERE': return 'text-orange-600 bg-orange-100';
			case 'CRITICAL': return 'text-red-600 bg-red-100';
			default: return 'text-gray-600 bg-gray-100';
		}
	}
	
	function getStatusColor(status: string): string {
		switch (status) {
			case 'pass': return 'bg-green-100 text-green-800';
			case 'fail': return 'bg-red-100 text-red-800';
			default: return 'bg-gray-100 text-gray-800';
		}
	}
	
	function getStatusLabel(status: string): string {
		switch (status) {
			case 'pass': return '通过';
			case 'fail': return '不通过';
			default: return '待检查';
		}
	}
	
	$: maxRentals = turnoverStats.length > 0 ? Math.max(...turnoverStats.map(t => t.rentals), 1) : 1;
	$: maxRevenue = turnoverStats.length > 0 ? Math.max(...turnoverStats.map(t => t.revenue), 1) : 1;
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
	<div class="page-header mb-6">
		<h1 class="text-2xl font-bold text-gray-800 mb-2">归还质检与维修管理</h1>
		<p class="text-gray-500">管理装备归还质检、损坏报告和维修状态</p>
	</div>
	
	{#if inventoryStats}
		<div class="stats-grid grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
			<div class="stat-card card p-4">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-gray-500">总装备数</p>
						<p class="text-2xl font-bold text-gray-800">{inventoryStats.total}</p>
					</div>
					<div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
						<svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37.996.608 2.296.07 2.572-1.065z" />
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
						</svg>
					</div>
				</div>
			</div>
			
			<div class="stat-card card p-4">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-gray-500">可用装备</p>
						<p class="text-2xl font-bold text-green-600">{inventoryStats.available}</p>
					</div>
					<div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
						<svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
						</svg>
					</div>
				</div>
			</div>
			
			<div class="stat-card card p-4">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-gray-500">出租中</p>
						<p class="text-2xl font-bold text-blue-600">{inventoryStats.rented}</p>
					</div>
					<div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
						<svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
						</svg>
					</div>
				</div>
			</div>
			
			<div class="stat-card card p-4">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm text-gray-500">维修中</p>
						<p class="text-2xl font-bold text-yellow-600">{inventoryStats.inRepair}</p>
					</div>
					<div class="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
						<svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37.996.608 2.296.07 2.572-1.065z" />
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
						</svg>
					</div>
				</div>
			</div>
		</div>
	{/if}
	
	<div class="tab-container flex gap-2 mb-6 overflow-x-auto">
		<button
			on:click={() => activeTab = 'rentals'}
			class="flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all
				{activeTab === 'rentals' 
					? 'bg-primary text-white shadow-md' 
					: 'bg-white text-gray-600 hover:bg-gray-50'}"
		>
			<span class="flex items-center gap-2">
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				进行中的租赁
				{#if activeRentals.length > 0}
					<span class="px-2 py-0.5 bg-white bg-opacity-20 rounded-full text-xs">
						{activeRentals.length}
					</span>
				{/if}
			</span>
		</button>
		
		<button
			on:click={() => activeTab = 'damages'}
			class="flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all
				{activeTab === 'damages' 
					? 'bg-accent text-white shadow-md' 
					: 'bg-white text-gray-600 hover:bg-gray-50'}"
		>
			<span class="flex items-center gap-2">
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
				</svg>
				损坏报告
				{#if damageReports.filter(d => d.repairStatus !== 'COMPLETED').length > 0}
					<span class="px-2 py-0.5 bg-white bg-opacity-20 rounded-full text-xs">
						{damageReports.filter(d => d.repairStatus !== 'COMPLETED').length}
					</span>
				{/if}
			</span>
		</button>
		
		<button
			on:click={() => activeTab = 'analytics'}
			class="flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all
				{activeTab === 'analytics' 
					? 'bg-secondary text-white shadow-md' 
					: 'bg-white text-gray-600 hover:bg-gray-50'}"
		>
			<span class="flex items-center gap-2">
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
				</svg>
				周转率分析
			</span>
		</button>
	</div>
	
	{#if loading}
		<Loading text="加载数据..." />
	{:else if error}
		<Error message={error} retry={loadData} />
	{:else if activeTab === 'rentals'}
		<div class="rentals-list">
			{#if activeRentals.length === 0}
				<Empty 
					title="暂无进行中的租赁" 
					description="所有装备都已归还"
					icon="rental"
				/>
			{:else}
				<div class="space-y-4">
					{#each activeRentals as rental}
						<div class="rental-card card p-4 md:p-6">
							<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
								<div class="flex-1">
									<div class="flex items-center gap-3 mb-2">
										<h3 class="font-semibold text-gray-800">
											订单 #{rental.id.slice(-8)}
										</h3>
										<StatusBadge status={rental.status} />
									</div>
									<div class="text-sm text-gray-500 space-y-1">
										<p>
											<span class="font-medium">用户:</span> {rental.user.name}
											{#if rental.user.phone}
												<span class="text-gray-400">({rental.user.phone})</span>
											{/if}
										</p>
										<p>
											<span class="font-medium">租期:</span> {formatDate(rental.startDate)} - {formatDate(rental.endDate)}
										</p>
										<p>
											<span class="font-medium">租金:</span> {formatCurrency(rental.totalPrice)}
											<span class="text-gray-400 mx-2">|</span>
											<span class="font-medium">押金:</span> 
											<span class={rental.depositPaid ? 'text-green-600' : 'text-orange-600'}>
												{formatCurrency(rental.totalDeposit)}
												{#if rental.depositPaid}
													<span class="text-xs ml-1">(已支付)</span>
												{/if}
											</span>
										</p>
									</div>
									
									<div class="mt-4">
										<p class="text-sm font-medium text-gray-700 mb-2">装备清单:</p>
										<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
											{#each rental.items as item}
												<div class="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
													<div class="flex items-center gap-2">
														<StatusBadge status={item.gear.status} />
														<span class="text-sm text-gray-700">{item.gear.name}</span>
														{#if item.quantity > 1}
															<span class="text-xs text-gray-400">x{item.quantity}</span>
														{/if}
													</div>
												</div>
											{/each}
										</div>
									</div>
								</div>
								
								<div class="flex md:flex-col gap-2">
									<button
										on:click={() => openInspection(rental)}
										class="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium
											hover:bg-green-600 transition-colors"
									>
										<span class="flex items-center gap-2">
											<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
											</svg>
											质检归还
										</span>
									</button>
									{#each rental.items as item}
										<button
											on:click={() => openDamageReport(rental, item.gearId)}
											class="px-4 py-2 bg-accent text-white rounded-lg text-sm font-medium
												hover:bg-orange-600 transition-colors"
										>
											<span class="flex items-center gap-2">
												<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
												</svg>
												报告损坏
											</span>
										</button>
									{/each}
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{:else if activeTab === 'damages'}
		<div class="damages-list">
			{#if damageReports.length === 0}
				<Empty 
					title="暂无损坏报告" 
					description="所有装备都完好无损"
					icon="damage"
				/>
			{:else}
				<div class="space-y-4">
					{#each damageReports as damage}
						<div class="damage-card card p-4 md:p-6">
							<div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
								<div class="flex-1">
									<div class="flex items-center gap-3 mb-2">
										<h3 class="font-semibold text-gray-800">{damage.gear.name}</h3>
										<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium {getSeverityColor(damage.severity)}">
											{damage.severity === 'MINOR' ? '轻微' : 
											 damage.severity === 'MODERATE' ? '中等' :
											 damage.severity === 'SEVERE' ? '严重' : '报废'}
										</span>
										<StatusBadge status={damage.repairStatus} />
									</div>
									
									<div class="text-sm text-gray-500 space-y-1">
										<p>
											<span class="font-medium">用户:</span> {damage.rental.user.name}
											<span class="text-gray-400 mx-2">|</span>
											<span class="font-medium">订单:</span> #{damage.rental.id.slice(-8)}
										</p>
										<p>
											<span class="font-medium">报告时间:</span> {formatDateTime(damage.createdAt)}
										</p>
										{#if damage.estimatedCost}
											<p>
												<span class="font-medium">预估维修费用:</span> 
												<span class="text-orange-600 font-medium">{formatCurrency(damage.estimatedCost)}</span>
											</p>
										{/if}
									</div>
									
									<div class="mt-3">
										<p class="text-sm font-medium text-gray-700 mb-1">损坏描述:</p>
										<p class="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
											{damage.description}
										</p>
										{#if damage.notes}
											<p class="text-sm font-medium text-gray-700 mt-2 mb-1">备注:</p>
											<p class="text-sm text-gray-600">{damage.notes}</p>
										{/if}
									</div>
								</div>
								
								{#if damage.repairStatus !== 'COMPLETED' && damage.repairStatus !== 'DECLINED'}
									<div class="flex md:flex-col gap-2">
										{#if damage.repairStatus === 'PENDING'}
											<button
												on:click={() => updateRepairStatus(damage, 'IN_PROGRESS')}
												class="px-4 py-2 bg-secondary text-white rounded-lg text-sm font-medium
													hover:bg-teal-600 transition-colors"
											>
												开始维修
											</button>
										{/if}
										{#if damage.repairStatus === 'IN_PROGRESS'}
											<button
												on:click={() => updateRepairStatus(damage, 'COMPLETED')}
												class="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium
													hover:bg-green-600 transition-colors"
											>
												标记完成
											</button>
										{/if}
										<button
											on:click={() => updateRepairStatus(damage, 'DECLINED')}
											class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium
												hover:bg-gray-300 transition-colors"
										>
											拒绝维修
										</button>
									</div>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{:else if activeTab === 'analytics'}
		<div class="analytics-section">
			{#if turnoverStats.length === 0}
				<Empty 
					title="暂无数据" 
					description="还没有足够的统计数据"
					icon="search"
				/>
			{:else}
				<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<div class="chart-card card p-4 md:p-6">
						<h3 class="font-semibold text-gray-800 mb-4">租赁数量趋势</h3>
						<div class="chart-container h-64 flex items-end gap-2">
							{#each turnoverStats as stat}
								<div class="flex-1 flex flex-col items-center">
									<div class="w-full bg-blue-100 rounded-t-lg relative transition-all"
										 style="height: {Math.max((stat.rentals / maxRentals) * 100, 5)}%;">
										<div class="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700">
											{stat.rentals}
										</div>
										<div class="w-full h-full bg-blue-500 rounded-t-lg opacity-80"></div>
									</div>
									<p class="text-xs text-gray-500 mt-2">{stat.month.slice(-2)}月</p>
								</div>
							{/each}
						</div>
					</div>
					
					<div class="chart-card card p-4 md:p-6">
						<h3 class="font-semibold text-gray-800 mb-4">收入趋势</h3>
						<div class="chart-container h-64 flex items-end gap-2">
							{#each turnoverStats as stat}
								<div class="flex-1 flex flex-col items-center">
									<div class="w-full bg-green-100 rounded-t-lg relative transition-all"
										 style="height: {Math.max((stat.revenue / maxRevenue) * 100, 5)}%;">
										<div class="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700 whitespace-nowrap">
											{formatCurrency(stat.revenue)}
										</div>
										<div class="w-full h-full bg-green-500 rounded-t-lg opacity-80"></div>
									</div>
									<p class="text-xs text-gray-500 mt-2">{stat.month.slice(-2)}月</p>
								</div>
							{/each}
						</div>
					</div>
					
					<div class="chart-card card p-4 md:p-6 lg:col-span-2">
						<h3 class="font-semibold text-gray-800 mb-4">损坏报告统计</h3>
						<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
							{#each turnoverStats as stat}
								<div class="text-center p-4 bg-gray-50 rounded-lg">
									<p class="text-2xl font-bold text-orange-600">{stat.damages}</p>
									<p class="text-sm text-gray-500">{stat.month.slice(-2)}月损坏数</p>
								</div>
							{/each}
						</div>
						
						<div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<h4 class="text-sm font-medium text-gray-700 mb-3">严重程度分布</h4>
								<div class="space-y-2">
									<div class="flex items-center gap-3">
										<span class="w-24 text-sm text-gray-600">轻微</span>
										<div class="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
											<div class="h-full bg-green-500 rounded-full"
												 style="width: {damageReports.filter(d => d.severity === 'MINOR').length / Math.max(damageReports.length, 1) * 100}%;">
											</div>
										</div>
										<span class="w-8 text-sm text-gray-600 text-right">
											{damageReports.filter(d => d.severity === 'MINOR').length}
										</span>
									</div>
									<div class="flex items-center gap-3">
										<span class="w-24 text-sm text-gray-600">中等</span>
										<div class="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
											<div class="h-full bg-yellow-500 rounded-full"
												 style="width: {damageReports.filter(d => d.severity === 'MODERATE').length / Math.max(damageReports.length, 1) * 100}%;">
											</div>
										</div>
										<span class="w-8 text-sm text-gray-600 text-right">
											{damageReports.filter(d => d.severity === 'MODERATE').length}
										</span>
									</div>
									<div class="flex items-center gap-3">
										<span class="w-24 text-sm text-gray-600">严重</span>
										<div class="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
											<div class="h-full bg-orange-500 rounded-full"
												 style="width: {damageReports.filter(d => d.severity === 'SEVERE').length / Math.max(damageReports.length, 1) * 100}%;">
											</div>
										</div>
										<span class="w-8 text-sm text-gray-600 text-right">
											{damageReports.filter(d => d.severity === 'SEVERE').length}
										</span>
									</div>
									<div class="flex items-center gap-3">
										<span class="w-24 text-sm text-gray-600">报废</span>
										<div class="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
											<div class="h-full bg-red-500 rounded-full"
												 style="width: {damageReports.filter(d => d.severity === 'CRITICAL').length / Math.max(damageReports.length, 1) * 100}%;">
											</div>
										</div>
										<span class="w-8 text-sm text-gray-600 text-right">
											{damageReports.filter(d => d.severity === 'CRITICAL').length}
										</span>
									</div>
								</div>
							</div>
							
							<div>
								<h4 class="text-sm font-medium text-gray-700 mb-3">维修状态分布</h4>
								<div class="grid grid-cols-2 gap-3">
									<div class="text-center p-4 bg-yellow-50 rounded-lg">
										<p class="text-2xl font-bold text-yellow-600">
											{damageReports.filter(d => d.repairStatus === 'PENDING').length}
										</p>
										<p class="text-sm text-gray-500">待处理</p>
									</div>
									<div class="text-center p-4 bg-blue-50 rounded-lg">
										<p class="text-2xl font-bold text-blue-600">
											{damageReports.filter(d => d.repairStatus === 'IN_PROGRESS').length}
										</p>
										<p class="text-sm text-gray-500">维修中</p>
									</div>
									<div class="text-center p-4 bg-green-50 rounded-lg">
										<p class="text-2xl font-bold text-green-600">
											{damageReports.filter(d => d.repairStatus === 'COMPLETED').length}
										</p>
										<p class="text-sm text-gray-500">已完成</p>
									</div>
									<div class="text-center p-4 bg-gray-50 rounded-lg">
										<p class="text-2xl font-bold text-gray-600">
											{damageReports.filter(d => d.repairStatus === 'DECLINED').length}
										</p>
										<p class="text-sm text-gray-500">已拒绝</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>

{#if showInspectionModal && selectedRental}
	<div class="modal-backdrop fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
		 on:click={() => showInspectionModal = false}>
		<div class="modal-content card max-w-4xl w-full max-h-[90vh] overflow-y-auto"
			 on:click|stopPropagation>
			<div class="modal-header flex items-center justify-between p-4 border-b">
				<h2 class="text-lg font-semibold text-gray-800">装备质检</h2>
				<button
					on:click={() => showInspectionModal = false}
					class="p-2 rounded-lg hover:bg-gray-100"
				>
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>
			
			<div class="modal-body p-4 md:p-6">
				<div class="order-info mb-6 p-4 bg-gray-50 rounded-lg">
					<div class="flex flex-wrap items-center gap-4 text-sm">
						<span><strong>订单:</strong> #{selectedRental.id.slice(-8)}</span>
						<span><strong>用户:</strong> {selectedRental.user.name}</span>
						<span><strong>租期:</strong> {formatDate(selectedRental.startDate)} - {formatDate(selectedRental.endDate)}</span>
					</div>
				</div>
				
				{#each selectedRental.items as item}
					<div class="gear-section mb-6 last:mb-0">
						<div class="flex items-center gap-3 mb-4">
							<StatusBadge status={item.gear.status} />
							<h3 class="font-semibold text-gray-800">{item.gear.name}</h3>
							{#if item.quantity > 1}
								<span class="text-sm text-gray-400">x{item.quantity}</span>
							{/if}
							<button
								on:click={() => openDamageReport(selectedRental, item.gearId)}
								class="ml-auto px-3 py-1 bg-accent text-white rounded-lg text-sm font-medium
									hover:bg-orange-600 transition-colors"
							>
								报告损坏
							</button>
						</div>
						
						<div class="checklist space-y-3">
							{#each standardChecklist as check}
								{@const key = `${item.gearId}-${check.id}`}
								{@const status = checkedItems.get(key) || { checked: false, status: 'pending' as const, notes: '' }}
								<div class="checklist-item card p-4">
									<div class="flex items-start justify-between gap-4">
										<div class="flex items-start gap-3">
											<input
												type="checkbox"
												checked={status.checked}
												on:change={(e) => {
													checkedItems.set(key, {
														...status,
														checked: e.target.checked,
														status: e.target.checked ? 'pass' : 'pending'
													});
												}}
												class="mt-1 w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
											/>
											<div>
												<p class="font-medium text-gray-800">{check.name}</p>
												<p class="text-sm text-gray-500">{check.description}</p>
											</div>
										</div>
										
										<div class="flex items-center gap-2">
											<select
												value={status.status}
												on:change={(e) => {
													checkedItems.set(key, {
														...status,
														status: e.target.value as any
													});
												}}
												class="px-2 py-1 text-sm border border-gray-200 rounded-lg
													{getStatusColor(status.status)}"
												disabled={!status.checked}
											>
												<option value="pending">待检查</option>
												<option value="pass">通过</option>
												<option value="fail">不通过</option>
											</select>
										</div>
									</div>
									
									{#if status.status === 'fail'}
										<div class="mt-3 pl-8">
											<input
												type="text"
												placeholder="备注说明..."
												value={status.notes}
												on:input={(e) => {
													checkedItems.set(key, {
														...status,
														notes: e.target.value
													});
												}}
												class="input text-sm"
											/>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
			
			<div class="modal-footer flex justify-end gap-3 p-4 border-t">
				<button
					on:click={() => showInspectionModal = false}
					class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium
						hover:bg-gray-300 transition-colors"
				>
					取消
				</button>
				<button
					on:click={() => markAsReturned(selectedRental)}
					class="px-4 py-2 bg-primary text-white rounded-lg font-medium
						hover:bg-green-600 transition-colors"
				>
					确认归还
				</button>
			</div>
		</div>
	</div>
{/if}

{#if showDamageModal && selectedRental}
	<div class="modal-backdrop fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
		 on:click={() => showDamageModal = false}>
		<div class="modal-content card max-w-lg w-full max-h-[90vh] overflow-y-auto"
			 on:click|stopPropagation>
			<div class="modal-header flex items-center justify-between p-4 border-b">
				<h2 class="text-lg font-semibold text-gray-800">报告装备损坏</h2>
				<button
					on:click={() => showDamageModal = false}
					class="p-2 rounded-lg hover:bg-gray-100"
				>
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>
			
			<div class="modal-body p-4 md:p-6 space-y-4">
				<div class="form-group">
					<label class="block text-sm font-medium text-gray-700 mb-1">
						损坏描述 *
					</label>
					<textarea
						bind:value={inspectionForm.description}
						placeholder="请详细描述装备损坏情况..."
						rows={4}
						class="input"
					></textarea>
				</div>
				
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div class="form-group">
						<label class="block text-sm font-medium text-gray-700 mb-1">
							损坏程度
						</label>
						<select
							bind:value={inspectionForm.severity}
							class="input"
						>
							<option value="MINOR">轻微</option>
							<option value="MODERATE">中等</option>
							<option value="SEVERE">严重</option>
							<option value="CRITICAL">报废</option>
						</select>
					</div>
					
					<div class="form-group">
						<label class="block text-sm font-medium text-gray-700 mb-1">
							预估维修费用
						</label>
						<input
							type="number"
							bind:value={inspectionForm.estimatedCost}
							placeholder="0.00"
							class="input"
						/>
					</div>
				</div>
				
				<div class="form-group">
					<label class="block text-sm font-medium text-gray-700 mb-1">
						备注
					</label>
					<textarea
						bind:value={inspectionForm.notes}
						placeholder="其他补充信息..."
						rows={2}
						class="input"
					></textarea>
				</div>
				
				<div class="form-group">
					<label class="block text-sm font-medium text-gray-700 mb-2">
						损坏照片
					</label>
					<div class="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
						<svg class="w-12 h-12 mx-auto text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
						</svg>
						<p class="text-sm text-gray-400">点击或拖拽上传照片</p>
						<p class="text-xs text-gray-300 mt-1">（移动端可直接拍照）</p>
					</div>
				</div>
				
				<div class="cost-estimation p-4 bg-orange-50 rounded-lg">
					<h4 class="text-sm font-medium text-orange-800 mb-2">赔付建议</h4>
					<div class="text-sm text-orange-700 space-y-1">
						{#if inspectionForm.severity === 'MINOR'}
							<p>• 轻微损坏: 建议从押金中扣除 {formatCurrency(50)}</p>
							<p>• 无需维修或简单处理即可</p>
						{:else if inspectionForm.severity === 'MODERATE'}
							<p>• 中等损坏: 建议从押金中扣除 {formatCurrency(200)}</p>
							<p>• 需要专业维修，维修周期约 3-5 天</p>
						{:else if inspectionForm.severity === 'SEVERE'}
							<p>• 严重损坏: 建议从押金中扣除 {formatCurrency(500)}</p>
							<p>• 需要大修，维修周期约 7-10 天</p>
						{:else}
							<p>• 报废: 建议全额扣除押金</p>
							<p>• 装备无法修复，需购置新品</p>
						{/if}
					</div>
				</div>
			</div>
			
			<div class="modal-footer flex justify-end gap-3 p-4 border-t">
				<button
					on:click={() => showDamageModal = false}
					class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium
						hover:bg-gray-300 transition-colors"
				>
					取消
				</button>
				<button
					on:click={submitDamageReport}
					class="px-4 py-2 bg-accent text-white rounded-lg font-medium
						hover:bg-orange-600 transition-colors"
				>
					提交报告
				</button>
			</div>
		</div>
	</div>
{/if}
