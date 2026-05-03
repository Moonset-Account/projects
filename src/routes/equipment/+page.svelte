<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import type { Equipment, EquipmentLoan, RepairRecord, Band, EquipmentStatus, EquipmentType, LoanStatus, RepairStatus } from '@prisma/client';

	export let data: PageData;

	let loading = false;
	let error: string | null = null;
	let success: string | null = null;

	let activeTab: 'equipment' | 'loans' | 'repairs' = 'equipment';

	let equipmentFilterStatus: string = 'all';
	let equipmentFilterType: string = 'all';

	let showLoanModal = false;
	let selectedEquipmentId: string = '';
	let selectedBandId: string = '';
	let loanCheckoutTime: string = new Date().toISOString().slice(0, 16);
	let loanExpectedReturn: string = '';
	let loanCheckoutCondition: string = '';

	let showRepairModal = false;
	let repairEquipmentId: string = '';
	let repairIssueDescription: string = '';
	let repairResponsibleBand: string = '';
	let repairEstimatedCost: string = '';

	let selectedEquipmentDetail: (Equipment & { repairs: RepairRecord[]; equipmentLoans: (EquipmentLoan & { band: Band })[] }) | null = null;

	let equipmentList: (Equipment & { repairs: RepairRecord[]; equipmentLoans: (EquipmentLoan & { band: Band })[] })[] = [];
	let loanList: (EquipmentLoan & { equipment: Equipment; band: Band; damages: { description: string; status: string; estimatedCost: number | null }[] })[] = [];
	let repairList: (RepairRecord & { equipment: Equipment })[] = [];

	$: filteredEquipment = equipmentList.filter((eq) => {
		if (equipmentFilterStatus !== 'all' && eq.status !== equipmentFilterStatus) return false;
		if (equipmentFilterType !== 'all' && eq.type !== equipmentFilterType) return false;
		return true;
	});

	$: availableEquipment = equipmentList.filter((eq) => eq.status === 'AVAILABLE');

	function getStatusColor(status: EquipmentStatus): string {
		switch (status) {
			case 'AVAILABLE':
				return 'status-available';
			case 'IN_USE':
				return 'status-in-use';
			case 'MAINTENANCE':
				return 'status-maintenance';
			case 'DAMAGED':
				return 'status-damaged';
			case 'LOST':
				return 'status-lost';
			default:
				return 'status-available';
		}
	}

	function getStatusText(status: EquipmentStatus): string {
		switch (status) {
			case 'AVAILABLE':
				return '可借用';
			case 'IN_USE':
				return '使用中';
			case 'MAINTENANCE':
				return '维护中';
			case 'DAMAGED':
				return '已损坏';
			case 'LOST':
				return '已丢失';
			default:
				return status;
		}
	}

	function getLoanStatusColor(status: LoanStatus): string {
		switch (status) {
			case 'CHECKED_OUT':
				return 'status-checked-out';
			case 'RETURNED':
				return 'status-returned';
			case 'OVERDUE':
				return 'status-overdue';
			case 'DAMAGED':
				return 'status-damaged';
			default:
				return 'status-checked-out';
		}
	}

	function getLoanStatusText(status: LoanStatus): string {
		switch (status) {
			case 'CHECKED_OUT':
				return '已借出';
			case 'RETURNED':
				return '已归还';
			case 'OVERDUE':
				return '已逾期';
			case 'DAMAGED':
				return '有损坏';
			default:
				return status;
		}
	}

	function getRepairStatusColor(status: RepairStatus): string {
		switch (status) {
			case 'PENDING':
				return 'status-pending';
			case 'IN_PROGRESS':
				return 'status-in-progress';
			case 'COMPLETED':
				return 'status-completed';
			case 'CANCELLED':
				return 'status-cancelled';
			default:
				return 'status-pending';
		}
	}

	function getRepairStatusText(status: RepairStatus): string {
		switch (status) {
			case 'PENDING':
				return '待处理';
			case 'IN_PROGRESS':
				return '维修中';
			case 'COMPLETED':
				return '已完成';
			case 'CANCELLED':
				return '已取消';
			default:
				return status;
		}
	}

	function getTypeText(type: EquipmentType): string {
		switch (type) {
			case 'GUITAR':
				return '吉他';
			case 'BASS':
				return '贝斯';
			case 'DRUM':
				return '鼓组';
			case 'KEYBOARD':
				return '键盘';
			case 'AMPLIFIER':
				return '音箱';
			case 'MICROPHONE':
				return '麦克风';
			case 'MIXER':
				return '调音台';
			case 'EFFECTS':
				return '效果器';
			case 'CABLE':
				return '线材';
			case 'OTHER':
				return '其他';
			default:
				return type;
		}
	}

	function formatDate(date: Date | string): string {
		const d = new Date(date);
		return d.toLocaleDateString('zh-CN', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	async function createLoan() {
		if (!selectedEquipmentId || !selectedBandId || !loanCheckoutTime || !loanExpectedReturn) {
			error = '请完整填写借用信息';
			return;
		}

		loading = true;
		error = null;
		try {
			const response = await fetch('/api/loans', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					equipmentId: selectedEquipmentId,
					bandId: selectedBandId,
					checkoutTime: new Date(loanCheckoutTime).toISOString(),
					expectedReturn: new Date(loanExpectedReturn).toISOString(),
					checkoutCondition: loanCheckoutCondition
				})
			});

			const result = await response.json();

			if (result.success) {
				success = '设备借用记录创建成功！';
				showLoanModal = false;
				resetLoanForm();
				await loadData();
				setTimeout(() => {
					success = null;
				}, 3000);
			} else {
				error = result.error;
			}
		} catch (e) {
			error = '创建借用记录失败';
		} finally {
			loading = false;
		}
	}

	async function returnLoan(loan: EquipmentLoan & { equipment: Equipment }) {
		loading = true;
		error = null;
		try {
			const response = await fetch(`/api/loans?id=${loan.id}`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					actualReturn: new Date().toISOString(),
					status: 'RETURNED'
				})
			});

			const result = await response.json();

			if (result.success) {
				success = '设备已成功归还！';
				await loadData();
				setTimeout(() => {
					success = null;
				}, 3000);
			} else {
				error = result.error;
			}
		} catch (e) {
			error = '归还设备失败';
		} finally {
			loading = false;
		}
	}

	async function createRepair() {
		if (!repairEquipmentId || !repairIssueDescription) {
			error = '请填写设备和问题描述';
			return;
		}

		loading = true;
		error = null;
		try {
			const response = await fetch('/api/repairs', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					equipmentId: repairEquipmentId,
					reportedDate: new Date().toISOString(),
					issueDescription: repairIssueDescription,
					responsibleBand: repairResponsibleBand || null,
					repairCost: repairEstimatedCost ? parseFloat(repairEstimatedCost) : null
				})
			});

			const result = await response.json();

			if (result.success) {
				success = '维修记录创建成功！';
				showRepairModal = false;
				resetRepairForm();
				await loadData();
				setTimeout(() => {
					success = null;
				}, 3000);
			} else {
				error = result.error;
			}
		} catch (e) {
			error = '创建维修记录失败';
		} finally {
			loading = false;
		}
	}

	async function updateRepairStatus(repair: RepairRecord & { equipment: Equipment }, newStatus: RepairStatus) {
		loading = true;
		error = null;
		try {
			const updateData: Record<string, unknown> = {
				status: newStatus
			};

			if (newStatus === 'COMPLETED') {
				updateData.repairedDate = new Date().toISOString();
			}

			const response = await fetch(`/api/repairs?id=${repair.id}`, {
				method: 'PATCH',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(updateData)
			});

			const result = await response.json();

			if (result.success) {
				success = '维修状态更新成功！';
				await loadData();
				setTimeout(() => {
					success = null;
				}, 3000);
			} else {
				error = result.error;
			}
		} catch (e) {
			error = '更新维修状态失败';
		} finally {
			loading = false;
		}
	}

	function resetLoanForm() {
		selectedEquipmentId = '';
		selectedBandId = '';
		loanCheckoutTime = new Date().toISOString().slice(0, 16);
		loanExpectedReturn = '';
		loanCheckoutCondition = '';
	}

	function resetRepairForm() {
		repairEquipmentId = '';
		repairIssueDescription = '';
		repairResponsibleBand = '';
		repairEstimatedCost = '';
	}

	async function loadData() {
		loading = true;
		error = null;
		try {
			const [eqRes, loanRes, repairRes] = await Promise.all([
				fetch('/api/equipment'),
				fetch('/api/loans'),
				fetch('/api/repairs')
			]);

			const [eqResult, loanResult, repairResult] = await Promise.all([
				eqRes.json(),
				loanRes.json(),
				repairRes.json()
			]);

			if (eqResult.success) {
				equipmentList = eqResult.data;
			}
			if (loanResult.success) {
				loanList = loanResult.data.map((l: EquipmentLoan) => ({
					...l,
					checkoutTime: new Date(l.checkoutTime),
					expectedReturn: new Date(l.expectedReturn),
					actualReturn: l.actualReturn ? new Date(l.actualReturn) : null
				}));
			}
			if (repairResult.success) {
				repairList = repairResult.data.map((r: RepairRecord) => ({
					...r,
					reportedDate: new Date(r.reportedDate),
					repairedDate: r.repairedDate ? new Date(r.repairedDate) : null
				}));
			}
		} catch (e) {
			error = '加载数据失败';
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		equipmentList = data.equipment.map((eq) => ({
			...eq,
			equipmentLoans: eq.equipmentLoans.map((el) => ({
				...el,
				checkoutTime: new Date(el.checkoutTime),
				expectedReturn: new Date(el.expectedReturn),
				actualReturn: el.actualReturn ? new Date(el.actualReturn) : null
			}))
		}));

		loanList = data.loans.map((l) => ({
			...l,
			checkoutTime: new Date(l.checkoutTime),
			expectedReturn: new Date(l.expectedReturn),
			actualReturn: l.actualReturn ? new Date(l.actualReturn) : null
		}));

		repairList = data.repairs.map((r) => ({
			...r,
			reportedDate: new Date(r.reportedDate),
			repairedDate: r.repairedDate ? new Date(r.repairedDate) : null
		}));
	});
</script>

<div class="equipment-page">
	{#if !data.success}
		<div class="error-state">
			<div class="error-icon">⚠️</div>
			<h3>加载失败</h3>
			<p>{data.error || '无法加载页面数据，请刷新页面重试'}</p>
			<button class="btn btn-primary" on:click={() => location.reload()}>刷新页面</button>
		</div>
	{:else}
		{#if success}
			<div class="alert alert-success">
				<span class="alert-icon">✅</span>
				<span>{success}</span>
			</div>
		{/if}

		{#if error}
			<div class="alert alert-error">
				<span class="alert-icon">❌</span>
				<span>{error}</span>
				<button class="alert-close" on:click={() => (error = null)}>×</button>
			</div>
		{/if}

		<div class="page-header">
			<h2>🎛️ 设备管理</h2>
			<p class="subtitle">管理设备借用、维修记录和损坏责任</p>
		</div>

		<div class="tabs">
			<button class="tab" class:active={activeTab === 'equipment'} on:click={() => (activeTab = 'equipment')}>
				📦 设备清单
			</button>
			<button class="tab" class:active={activeTab === 'loans'} on:click={() => (activeTab = 'loans')}>
				🤝 借用记录
			</button>
			<button class="tab" class:active={activeTab === 'repairs'} on:click={() => (activeTab = 'repairs')}>
				🔧 维修记录
			</button>
		</div>

		<div class="tab-content">
			{#if activeTab === 'equipment'}
				<div class="equipment-section">
					<div class="section-controls">
						<div class="filters">
							<div class="filter-group">
								<label class="filter-label">状态筛选:</label>
								<select class="filter-select" bind:value={equipmentFilterStatus}>
									<option value="all">全部状态</option>
									<option value="AVAILABLE">可借用</option>
									<option value="IN_USE">使用中</option>
									<option value="MAINTENANCE">维护中</option>
									<option value="DAMAGED">已损坏</option>
								</select>
							</div>
							<div class="filter-group">
								<label class="filter-label">类型筛选:</label>
								<select class="filter-select" bind:value={equipmentFilterType}>
									<option value="all">全部类型</option>
									<option value="GUITAR">吉他</option>
									<option value="BASS">贝斯</option>
									<option value="DRUM">鼓组</option>
									<option value="KEYBOARD">键盘</option>
									<option value="AMPLIFIER">音箱</option>
									<option value="MICROPHONE">麦克风</option>
									<option value="MIXER">调音台</option>
									<option value="OTHER">其他</option>
								</select>
							</div>
						</div>
						<div class="actions">
							<button class="btn btn-primary" on:click={() => (showLoanModal = true)}>
								🤝 新增借用
							</button>
							<button class="btn btn-secondary" on:click={() => (showRepairModal = true)}>
								🔧 上报维修
							</button>
						</div>
					</div>

					{#if loading}
						<div class="loading-state">
							<div class="spinner"></div>
							<p>加载中...</p>
						</div>
					{:else if filteredEquipment.length === 0}
						<div class="empty-state">
							<div class="empty-icon">📦</div>
							<h4>暂无设备</h4>
							<p>没有找到符合筛选条件的设备</p>
						</div>
					{:else}
						<div class="equipment-grid">
							{#each filteredEquipment as equipment}
								<div class="equipment-card" class:{getStatusColor(equipment.status)}>
									<div class="card-header">
										<div class="equipment-name">{equipment.name}</div>
										<span class="status-badge {getStatusColor(equipment.status)}">
											{getStatusText(equipment.status)}
										</span>
									</div>

									<div class="card-body">
										<div class="equipment-type">
											<span class="type-label">类型:</span>
											<span class="type-value">{getTypeText(equipment.type)}</span>
										</div>

										{#if equipment.brand}
											<div class="equipment-detail">
												<span class="detail-icon">🏷️</span>
												<span class="detail-text">{equipment.brand} {equipment.model || ''}</span>
											</div>
										{/if}

										{#if equipment.serialNumber}
											<div class="equipment-detail">
												<span class="detail-icon">🔢</span>
												<span class="detail-text">SN: {equipment.serialNumber}</span>
											</div>
										{/if}

										{#if equipment.location}
											<div class="equipment-detail">
												<span class="detail-icon">📍</span>
												<span class="detail-text">{equipment.location}</span>
											</div>
										{/if}

										{#if equipment.purchasePrice}
											<div class="equipment-detail">
												<span class="detail-icon">💰</span>
												<span class="detail-text">购入价: ¥{equipment.purchasePrice}</span>
											</div>
										{/if}

										{#if equipment.condition}
											<div class="equipment-detail">
												<span class="detail-icon">📋</span>
												<span class="detail-text">状态: {equipment.condition}</span>
											</div>
										{/if}
									</div>

									{#if equipment.repairs.length > 0 || equipment.equipmentLoans.length > 0}
										<div class="card-footer">
											{#if equipment.repairs.length > 0}
												<span class="stat">🔧 {equipment.repairs.length} 次维修</span>
											{/if}
											{#if equipment.equipmentLoans.length > 0}
												<span class="stat">🤝 {equipment.equipmentLoans.length} 次借用</span>
											{/if}
										</div>
									{/if}

									<div class="card-actions">
										<button
											class="btn btn-secondary btn-small"
											on:click={() => (selectedEquipmentDetail = equipment)}
										>
											查看详情
										</button>
										{#if equipment.status === 'AVAILABLE'}
											<button
												class="btn btn-primary btn-small"
												on:click={() => {
													selectedEquipmentId = equipment.id;
													showLoanModal = true;
												}}
											>
												借出
											</button>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{:else if activeTab === 'loans'}
				<div class="loans-section">
					<div class="section-actions">
						<button class="btn btn-primary" on:click={() => (showLoanModal = true)}>
							➕ 新增借用
						</button>
					</div>

					{#if loading}
						<div class="loading-state">
							<div class="spinner"></div>
							<p>加载中...</p>
						</div>
					{:else if loanList.length === 0}
						<div class="empty-state">
							<div class="empty-icon">🤝</div>
							<h4>暂无借用记录</h4>
							<p>还没有任何设备借用记录</p>
						</div>
					{:else}
						<div class="loans-list">
							{#each loanList as loan}
								<div class="loan-card" class:{getLoanStatusColor(loan.status)}>
									<div class="loan-header">
										<div class="loan-equipment">
											<span class="equipment-icon">🎸</span>
											<span class="equipment-name">{loan.equipment?.name || '未知设备'}</span>
										</div>
										<span class="status-badge {getLoanStatusColor(loan.status)}">
											{getLoanStatusText(loan.status)}
										</span>
									</div>

									<div class="loan-body">
										<div class="loan-detail">
											<span class="detail-icon">🎵</span>
											<span class="detail-text">借用乐队: {loan.band?.name || '未知乐队'}</span>
										</div>
										<div class="loan-detail">
											<span class="detail-icon">📅</span>
											<span class="detail-text">借出时间: {formatDate(loan.checkoutTime)}</span>
										</div>
										<div class="loan-detail">
											<span class="detail-icon">⏰</span>
											<span class="detail-text">预计归还: {formatDate(loan.expectedReturn)}</span>
										</div>
										{#if loan.actualReturn}
											<div class="loan-detail">
												<span class="detail-icon">✅</span>
												<span class="detail-text">实际归还: {formatDate(loan.actualReturn)}</span>
											</div>
										{/if}
										{#if loan.checkoutCondition}
											<div class="loan-detail">
												<span class="detail-icon">📝</span>
												<span class="detail-text">借出时状态: {loan.checkoutCondition}</span>
											</div>
										{/if}
									</div>

									{#if loan.damages.length > 0}
										<div class="loan-damages">
											<div class="damages-header">
												<span class="damage-icon">⚠️</span>
												<span>损坏记录 ({loan.damages.length})</span>
											</div>
											{#each loan.damages as damage}
												<div class="damage-item">
													<div class="damage-desc">{damage.description}</div>
													{#if damage.estimatedCost}
														<div class="damage-cost">预估费用: ¥{damage.estimatedCost}</div>
													{/if}
													<div class="damage-status">
														状态: {damage.status === 'REPORTED' ? '已上报' :
															damage.status === 'ASSESSING' ? '评估中' :
															damage.status === 'RESOLVED' ? '已解决' : '待确认'}
													</div>
												</div>
											{/each}
										</div>
									{/if}

									{#if loan.status === 'CHECKED_OUT' || loan.status === 'OVERDUE'}
										<div class="loan-actions">
											<button
												class="btn btn-primary btn-small"
												on:click={() => returnLoan(loan)}
											>
												确认归还
											</button>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{:else if activeTab === 'repairs'}
				<div class="repairs-section">
					<div class="section-actions">
						<button class="btn btn-primary" on:click={() => (showRepairModal = true)}>
							➕ 上报维修
						</button>
					</div>

					{#if loading}
						<div class="loading-state">
							<div class="spinner"></div>
							<p>加载中...</p>
						</div>
					{:else if repairList.length === 0}
						<div class="empty-state">
							<div class="empty-icon">🔧</div>
							<h4>暂无维修记录</h4>
							<p>还没有任何设备维修记录</p>
						</div>
					{:else}
						<div class="repairs-list">
							{#each repairList as repair}
								<div class="repair-card" class:{getRepairStatusColor(repair.status)}>
									<div class="repair-header">
										<div class="repair-equipment">
											<span class="equipment-icon">🔧</span>
											<span class="equipment-name">{repair.equipment?.name || '未知设备'}</span>
										</div>
										<span class="status-badge {getRepairStatusColor(repair.status)}">
											{getRepairStatusText(repair.status)}
										</span>
									</div>

									<div class="repair-body">
										<div class="repair-detail">
											<span class="detail-icon">📅</span>
											<span class="detail-text">上报时间: {formatDate(repair.reportedDate)}</span>
										</div>
										{#if repair.repairedDate}
											<div class="repair-detail">
												<span class="detail-icon">✅</span>
												<span class="detail-text">完成时间: {formatDate(repair.repairedDate)}</span>
											</div>
										{/if}
										<div class="repair-detail issue">
											<span class="detail-icon">⚠️</span>
											<span class="detail-text">问题: {repair.issueDescription}</span>
										</div>
										{#if repair.repairDetails}
											<div class="repair-detail">
												<span class="detail-icon">📝</span>
												<span class="detail-text">维修详情: {repair.repairDetails}</span>
											</div>
										{/if}
										{#if repair.repairCost}
											<div class="repair-detail cost">
												<span class="detail-icon">💰</span>
												<span class="detail-text">维修费用: ¥{repair.repairCost}</span>
											</div>
										{/if}
										{#if repair.responsibleBand}
											<div class="repair-detail">
												<span class="detail-icon">🎵</span>
												<span class="detail-text">责任方: {repair.responsibleBand}</span>
											</div>
										{/if}
									</div>

									{#if repair.status === 'PENDING' || repair.status === 'IN_PROGRESS'}
										<div class="repair-actions">
											{#if repair.status === 'PENDING'}
												<button
													class="btn btn-secondary btn-small"
													on:click={() => updateRepairStatus(repair, 'IN_PROGRESS')}
												>
													开始维修
												</button>
											{/if}
											{#if repair.status === 'IN_PROGRESS'}
												<button
													class="btn btn-primary btn-small"
													on:click={() => updateRepairStatus(repair, 'COMPLETED')}
												>
													标记完成
												</button>
											{/if}
											<button
												class="btn btn-secondary btn-small"
												on:click={() => updateRepairStatus(repair, 'CANCELLED')}
											>
												取消
											</button>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	{/if}

	{#if selectedEquipmentDetail}
		<div class="modal-overlay" on:click={() => (selectedEquipmentDetail = null)}>
			<div class="modal" on:click|stopPropagation>
				<div class="modal-header">
					<h3>设备详情</h3>
					<button class="modal-close" on:click={() => (selectedEquipmentDetail = null)}>×</button>
				</div>

				<div class="modal-body">
					<div class="detail-section">
						<h4>基本信息</h4>
						<div class="detail-grid">
							<div class="detail-item">
								<span class="detail-label">设备名称</span>
								<span class="detail-value">{selectedEquipmentDetail.name}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">设备类型</span>
								<span class="detail-value">{getTypeText(selectedEquipmentDetail.type)}</span>
							</div>
							<div class="detail-item">
								<span class="detail-label">当前状态</span>
								<span class="detail-value">
									<span class="status-badge {getStatusColor(selectedEquipmentDetail.status)}">
										{getStatusText(selectedEquipmentDetail.status)}
									</span>
								</span>
							</div>
							{#if selectedEquipmentDetail.brand}
								<div class="detail-item">
									<span class="detail-label">品牌型号</span>
									<span class="detail-value">{selectedEquipmentDetail.brand} {selectedEquipmentDetail.model || ''}</span>
								</div>
							{/if}
							{#if selectedEquipmentDetail.serialNumber}
								<div class="detail-item">
									<span class="detail-label">序列号</span>
									<span class="detail-value">{selectedEquipmentDetail.serialNumber}</span>
								</div>
							{/if}
							{#if selectedEquipmentDetail.location}
								<div class="detail-item">
									<span class="detail-label">存放位置</span>
									<span class="detail-value">{selectedEquipmentDetail.location}</span>
								</div>
							{/if}
							{#if selectedEquipmentDetail.purchasePrice}
								<div class="detail-item">
									<span class="detail-label">购入价格</span>
									<span class="detail-value">¥{selectedEquipmentDetail.purchasePrice}</span>
								</div>
							{/if}
							{#if selectedEquipmentDetail.condition}
								<div class="detail-item">
									<span class="detail-label">设备状况</span>
									<span class="detail-value">{selectedEquipmentDetail.condition}</span>
								</div>
							{/if}
							{#if selectedEquipmentDetail.notes}
								<div class="detail-item full">
									<span class="detail-label">备注</span>
									<span class="detail-value">{selectedEquipmentDetail.notes}</span>
								</div>
							{/if}
						</div>
					</div>

					{#if selectedEquipmentDetail.repairs.length > 0}
						<div class="detail-section">
							<h4>维修历史 ({selectedEquipmentDetail.repairs.length})</h4>
							<div class="history-list">
								{#each selectedEquipmentDetail.repairs as repair}
									<div class="history-item">
										<div class="history-header">
											<span class="history-date">{formatDate(repair.reportedDate)}</span>
											<span class="status-badge {getRepairStatusColor(repair.status)}">
												{getRepairStatusText(repair.status)}
											</span>
										</div>
										<div class="history-desc">{repair.issueDescription}</div>
										{#if repair.repairCost}
											<div class="history-cost">费用: ¥{repair.repairCost}</div>
										{/if}
									</div>
								{/each}
							</div>
						</div>
					{/if}

					{#if selectedEquipmentDetail.equipmentLoans.length > 0}
						<div class="detail-section">
							<h4>借用历史 ({selectedEquipmentDetail.equipmentLoans.length})</h4>
							<div class="history-list">
								{#each selectedEquipmentDetail.equipmentLoans as loan}
									<div class="history-item">
										<div class="history-header">
											<span class="history-date">{formatDate(loan.checkoutTime)}</span>
											<span class="status-badge {getLoanStatusColor(loan.status)}">
												{getLoanStatusText(loan.status)}
											</span>
										</div>
										<div class="history-desc">
											借用乐队: {loan.band?.name || '未知'}
										</div>
										<div class="history-time">
											预计归还: {formatDate(loan.expectedReturn)}
										</div>
									</div>
								{/each}
							</div>
						</div>
					{/if}
				</div>

				<div class="modal-footer">
					<button class="btn btn-secondary" on:click={() => (selectedEquipmentDetail = null)}>关闭</button>
				</div>
			</div>
		</div>
	{/if}

	{#if showLoanModal}
		<div class="modal-overlay" on:click={() => {
			showLoanModal = false;
			resetLoanForm();
		}}>
			<div class="modal" on:click|stopPropagation>
				<div class="modal-header">
					<h3>新增设备借用</h3>
					<button class="modal-close" on:click={() => {
						showLoanModal = false;
						resetLoanForm();
					}}>×</button>
				</div>

				<div class="modal-body">
					<div class="form-group">
						<label class="form-label">选择设备 *</label>
						<select class="form-select" bind:value={selectedEquipmentId}>
							<option value="">-- 请选择设备 --</option>
							{#each availableEquipment as eq}
								<option value={eq.id}>{eq.name} ({getTypeText(eq.type)})</option>
							{/each}
						</select>
					</div>

					<div class="form-group">
						<label class="form-label">选择乐队 *</label>
						<select class="form-select" bind:value={selectedBandId}>
							<option value="">-- 请选择乐队 --</option>
							{#each data.bands as band}
								<option value={band.id}>{band.name}</option>
							{/each}
						</select>
					</div>

					<div class="form-row">
						<div class="form-group">
							<label class="form-label">借出时间 *</label>
							<input
								type="datetime-local"
								class="form-input"
								bind:value={loanCheckoutTime}
							/>
						</div>

						<div class="form-group">
							<label class="form-label">预计归还时间 *</label>
							<input
								type="datetime-local"
								class="form-input"
								bind:value={loanExpectedReturn}
							/>
						</div>
					</div>

					<div class="form-group">
						<label class="form-label">借出时设备状态</label>
						<textarea
							class="form-textarea"
							bind:value={loanCheckoutCondition}
							placeholder="描述设备借出时的状态..."
							rows={3}
						/>
					</div>
				</div>

				<div class="modal-footer">
					<button class="btn btn-secondary" on:click={() => {
						showLoanModal = false;
						resetLoanForm();
					}}>取消</button>
					<button class="btn btn-primary" on:click={createLoan} disabled={loading}>
						{loading ? '提交中...' : '确认借出'}
					</button>
				</div>
			</div>
		</div>
	{/if}

	{#if showRepairModal}
		<div class="modal-overlay" on:click={() => {
			showRepairModal = false;
			resetRepairForm();
		}}>
			<div class="modal" on:click|stopPropagation>
				<div class="modal-header">
					<h3>上报设备维修</h3>
					<button class="modal-close" on:click={() => {
						showRepairModal = false;
						resetRepairForm();
					}}>×</button>
				</div>

				<div class="modal-body">
					<div class="form-group">
						<label class="form-label">选择设备 *</label>
						<select class="form-select" bind:value={repairEquipmentId}>
							<option value="">-- 请选择设备 --</option>
							{#each equipmentList as eq}
								<option value={eq.id}>{eq.name} ({getTypeText(eq.type)})</option>
							{/each}
						</select>
					</div>

					<div class="form-group">
						<label class="form-label">问题描述 *</label>
						<textarea
							class="form-textarea"
							bind:value={repairIssueDescription}
							placeholder="详细描述设备的问题..."
							rows={4}
						/>
					</div>

					<div class="form-group">
						<label class="form-label">责任乐队</label>
						<select class="form-select" bind:value={repairResponsibleBand}>
							<option value="">-- 待定 --</option>
							{#each data.bands as band}
								<option value={band.name}>{band.name}</option>
							{/each}
						</select>
					</div>

					<div class="form-group">
						<label class="form-label">预估维修费用 (¥)</label>
						<input
							type="number"
							class="form-input"
							bind:value={repairEstimatedCost}
							placeholder="输入预估费用..."
						/>
					</div>
				</div>

				<div class="modal-footer">
					<button class="btn btn-secondary" on:click={() => {
						showRepairModal = false;
						resetRepairForm();
					}}>取消</button>
					<button class="btn btn-primary" on:click={createRepair} disabled={loading}>
						{loading ? '提交中...' : '确认上报'}
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.equipment-page {
		max-width: 1400px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: 2rem;
	}

	.page-header h2 {
		margin: 0 0 0.5rem 0;
		font-size: 1.75rem;
		color: #1f2937;
	}

	.subtitle {
		margin: 0;
		color: #6b7280;
	}

	.tabs {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 2rem;
		background: white;
		padding: 0.5rem;
		border-radius: 0.75rem;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
	}

	.tab {
		padding: 0.75rem 1.5rem;
		border: none;
		background: transparent;
		color: #6b7280;
		font-size: 1rem;
		font-weight: 600;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.tab:hover {
		background: #f3f4f6;
	}

	.tab.active {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.tab-content {
		background: white;
		border-radius: 1rem;
		padding: 1.5rem;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
	}

	.section-controls {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.filters {
		display: flex;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.filter-group {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.filter-label {
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
	}

	.filter-select {
		padding: 0.5rem 1rem;
		border: 2px solid #e5e7eb;
		border-radius: 0.5rem;
		font-size: 0.875rem;
	}

	.actions,
	.section-actions {
		display: flex;
		gap: 0.75rem;
		margin-bottom: 1.5rem;
	}

	.equipment-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.5rem;
	}

	.equipment-card {
		background: #f9fafb;
		border-radius: 0.75rem;
		padding: 1.25rem;
		border-left: 4px solid #d1d5db;
		transition: all 0.2s;
	}

	.equipment-card:hover {
		transform: translateY(-4px);
		box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
	}

	.equipment-card.status-available {
		border-left-color: #10b981;
	}

	.equipment-card.status-in-use {
		border-left-color: #3b82f6;
	}

	.equipment-card.status-maintenance {
		border-left-color: #f59e0b;
	}

	.equipment-card.status-damaged {
		border-left-color: #ef4444;
	}

	.equipment-card.status-lost {
		border-left-color: #6b7280;
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1rem;
	}

	.equipment-name {
		font-size: 1.125rem;
		font-weight: 700;
		color: #1f2937;
	}

	.status-badge {
		padding: 0.25rem 0.75rem;
		border-radius: 1rem;
		font-size: 0.75rem;
		font-weight: 600;
	}

	.status-badge.status-available {
		background: #d1fae5;
		color: #065f46;
	}

	.status-badge.status-in-use {
		background: #dbeafe;
		color: #1e40af;
	}

	.status-badge.status-maintenance {
		background: #fef3c7;
		color: #92400e;
	}

	.status-badge.status-damaged {
		background: #fee2e2;
		color: #991b1b;
	}

	.status-badge.status-lost {
		background: #f3f4f6;
		color: #4b5563;
	}

	.status-badge.status-checked-out {
		background: #dbeafe;
		color: #1e40af;
	}

	.status-badge.status-returned {
		background: #d1fae5;
		color: #065f46;
	}

	.status-badge.status-overdue {
		background: #fee2e2;
		color: #991b1b;
	}

	.status-badge.status-pending {
		background: #fef3c7;
		color: #92400e;
	}

	.status-badge.status-in-progress {
		background: #dbeafe;
		color: #1e40af;
	}

	.status-badge.status-completed {
		background: #d1fae5;
		color: #065f46;
	}

	.status-badge.status-cancelled {
		background: #f3f4f6;
		color: #4b5563;
	}

	.card-body {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.equipment-type {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.type-label {
		font-weight: 600;
		color: #6b7280;
		font-size: 0.875rem;
	}

	.type-value {
		color: #374151;
		font-size: 0.875rem;
	}

	.equipment-detail {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.detail-icon {
		font-size: 1rem;
	}

	.detail-text {
		color: #4b5563;
	}

	.card-footer {
		display: flex;
		gap: 1rem;
		padding-top: 0.75rem;
		border-top: 1px solid #e5e7eb;
		margin-bottom: 0.75rem;
	}

	.stat {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.card-actions {
		display: flex;
		gap: 0.5rem;
	}

	.loans-list,
	.repairs-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.loan-card,
	.repair-card {
		background: #f9fafb;
		border-radius: 0.75rem;
		padding: 1.25rem;
		border-left: 4px solid #d1d5db;
		transition: all 0.2s;
	}

	.loan-card:hover,
	.repair-card:hover {
		transform: translateX(4px);
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
	}

	.loan-card.status-checked-out,
	.repair-card.status-in-progress {
		border-left-color: #3b82f6;
	}

	.loan-card.status-returned,
	.repair-card.status-completed {
		border-left-color: #10b981;
	}

	.loan-card.status-overdue {
		border-left-color: #ef4444;
	}

	.repair-card.status-pending {
		border-left-color: #f59e0b;
	}

	.loan-header,
	.repair-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}

	.loan-equipment,
	.repair-equipment {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.equipment-icon {
		font-size: 1.25rem;
	}

	.loan-body,
	.repair-body {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.loan-detail,
	.repair-detail {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.repair-detail.issue {
		background: #fef3c7;
		padding: 0.75rem;
		border-radius: 0.5rem;
		margin-top: 0.5rem;
	}

	.repair-detail.cost {
		font-weight: 600;
		color: #ef4444;
	}

	.loan-damages {
		background: #fee2e2;
		border-radius: 0.5rem;
		padding: 1rem;
		margin-bottom: 1rem;
	}

	.damages-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 600;
		color: #991b1b;
		margin-bottom: 0.75rem;
	}

	.damage-icon {
		font-size: 1.125rem;
	}

	.damage-item {
		background: white;
		border-radius: 0.5rem;
		padding: 0.75rem;
		margin-bottom: 0.5rem;
	}

	.damage-item:last-child {
		margin-bottom: 0;
	}

	.damage-desc {
		color: #374151;
		font-size: 0.875rem;
		margin-bottom: 0.25rem;
	}

	.damage-cost {
		font-size: 0.75rem;
		color: #ef4444;
		font-weight: 600;
	}

	.damage-status {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.loan-actions,
	.repair-actions {
		display: flex;
		gap: 0.5rem;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1.5rem;
		border-radius: 0.5rem;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		border: none;
	}

	.btn-primary {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.btn-primary:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
	}

	.btn-primary:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.btn-secondary {
		background: #f3f4f6;
		color: #4b5563;
	}

	.btn-secondary:hover {
		background: #e5e7eb;
	}

	.btn-small {
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
	}

	.alert {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		border-radius: 0.75rem;
		margin-bottom: 1.5rem;
	}

	.alert-success {
		background: #d1fae5;
		color: #065f46;
	}

	.alert-error {
		background: #fee2e2;
		color: #991b1b;
	}

	.alert-icon {
		font-size: 1.25rem;
	}

	.alert-close {
		margin-left: auto;
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: inherit;
	}

	.loading-state,
	.empty-state,
	.error-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem 1rem;
		text-align: center;
	}

	.spinner {
		width: 40px;
		height: 40px;
		border: 4px solid #e5e7eb;
		border-top-color: #667eea;
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin-bottom: 1rem;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.empty-icon,
	.error-icon {
		font-size: 3rem;
		margin-bottom: 1rem;
	}

	.loading-state p,
	.empty-state h4,
	.error-state h3 {
		margin: 0 0 0.5rem 0;
		color: #6b7280;
	}

	.empty-state p,
	.error-state p {
		margin: 0;
		color: #9ca3af;
	}

	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 1rem;
	}

	.modal {
		background: white;
		border-radius: 1rem;
		width: 100%;
		max-width: 600px;
		max-height: 90vh;
		overflow-y: auto;
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.modal-header h3 {
		margin: 0;
		color: #1f2937;
	}

	.modal-close {
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: #6b7280;
	}

	.modal-body {
		padding: 1.5rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.form-label {
		display: block;
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
		margin-bottom: 0.5rem;
	}

	.form-input,
	.form-select,
	.form-textarea {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 2px solid #e5e7eb;
		border-radius: 0.5rem;
		font-size: 1rem;
		transition: border-color 0.2s;
		font-family: inherit;
	}

	.form-input:focus,
	.form-select:focus,
	.form-textarea:focus {
		outline: none;
		border-color: #667eea;
	}

	.form-textarea {
		resize: vertical;
		min-height: 80px;
	}

	.modal-footer {
		display: flex;
		gap: 1rem;
		justify-content: flex-end;
		padding: 1.5rem;
		border-top: 1px solid #e5e7eb;
	}

	.detail-section {
		margin-bottom: 1.5rem;
	}

	.detail-section:last-child {
		margin-bottom: 0;
	}

	.detail-section h4 {
		margin: 0 0 1rem 0;
		color: #374151;
		font-size: 1rem;
	}

	.detail-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1rem;
	}

	.detail-item {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.detail-item.full {
		grid-column: 1 / -1;
	}

	.detail-item .detail-label {
		font-size: 0.75rem;
		color: #6b7280;
		margin: 0;
	}

	.detail-item .detail-value {
		font-size: 0.875rem;
		color: #1f2937;
		font-weight: 500;
	}

	.history-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.history-item {
		background: #f9fafb;
		border-radius: 0.5rem;
		padding: 0.75rem;
	}

	.history-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.history-date {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.history-desc {
		font-size: 0.875rem;
		color: #374151;
		margin-bottom: 0.25rem;
	}

	.history-time,
	.history-cost {
		font-size: 0.75rem;
		color: #6b7280;
	}

	@media (max-width: 768px) {
		.section-controls {
			flex-direction: column;
			align-items: stretch;
		}

		.filters {
			flex-direction: column;
		}

		.filter-group {
			justify-content: space-between;
		}

		.actions,
		.section-actions {
			flex-direction: column;
		}

		.form-row {
			grid-template-columns: 1fr;
		}

		.equipment-grid {
			grid-template-columns: 1fr;
		}

		.detail-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
