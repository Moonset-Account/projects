<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { Loading, Empty, ErrorDisplay, StatusBadge } from '$lib/components';
	import type { PageData } from './$types';
	import type { MembershipCard, ServiceItem, Station, Order } from '@prisma/client';
	import dayjs from 'dayjs';
	import relativeTime from 'dayjs/plugin/relativeTime';
	import 'dayjs/locale/zh-cn';

	dayjs.extend(relativeTime);
	dayjs.locale('zh-cn');

	export let data: PageData;

	let searchType: 'plate' | 'card' = 'plate';
	let searchQuery = '';
	let searching = false;
	let searchError: string | null = null;
	let foundMembership: (MembershipCard & { orders: Order[] }) | null = null;

	let selectedService: ServiceItem | null = null;
	let selectedStation: Station | null = null;
	let customPlate = '';
	let customName = '';
	let customPhone = '';
	let creatingOrder = false;
	let createError: string | null = null;
	let createSuccess = false;

	$: availableStations = data.stations.filter((s) => s.status === 'AVAILABLE');
	$: queueCount = data.pendingOrders.length;
	$: inProgressCount = data.inProgressOrders.length;

	async function searchMembership() {
		if (!searchQuery.trim()) return;

		searching = true;
		searchError = null;
		foundMembership = null;

		try {
			const params = new URLSearchParams();
			if (searchType === 'plate') {
				params.set('plateNumber', searchQuery.trim());
			} else {
				params.set('cardNumber', searchQuery.trim());
			}

			const response = await fetch(`/api/memberships?${params}`);
			const result = await response.json();

			if (result.exists) {
				foundMembership = result.data;
				customPlate = result.data.plateNumber;
				customName = result.data.ownerName;
				customPhone = result.data.phone;
			} else {
				searchError = '未找到该月卡信息，请检查输入是否正确';
			}
		} catch (e) {
			searchError = '搜索失败，请稍后重试';
			console.error('Search error:', e);
		} finally {
			searching = false;
		}
	}

	async function createOrder() {
		if (!selectedService) {
			createError = '请选择服务项目';
			return;
		}

		if (!customPlate.trim()) {
			createError = '请输入车牌号';
			return;
		}

		creatingOrder = true;
		createError = null;
		createSuccess = false;

		try {
			const orderData: Record<string, unknown> = {
				plateNumber: customPlate.trim(),
				serviceItemId: selectedService.id,
				ownerName: customName.trim() || null,
				phone: customPhone.trim() || null
			};

			if (foundMembership && foundMembership.status === 'ACTIVE') {
				orderData.membershipCardId = foundMembership.id;
			}

			const response = await fetch('/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(orderData)
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.message || '创建订单失败');
			}

			createSuccess = true;
			resetForm();

			setTimeout(() => {
				goto('/');
			}, 1500);
		} catch (e) {
			createError = e instanceof Error ? e.message : '创建订单失败';
		} finally {
			creatingOrder = false;
		}
	}

	function resetForm() {
		searchQuery = '';
		foundMembership = null;
		selectedService = null;
		selectedStation = null;
		customPlate = '';
		customName = '';
		customPhone = '';
	}

	async function startOrder(order: Order, station: Station) {
		try {
			await fetch('/api/orders', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					id: order.id,
					status: 'IN_PROGRESS',
					stationId: station.id
				})
			});
			goto('/');
		} catch (e) {
			console.error('Start order error:', e);
		}
	}

	async function completeOrder(order: Order) {
		try {
			await fetch('/api/orders', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					id: order.id,
					status: 'COMPLETED'
				})
			});
			goto('/');
		} catch (e) {
			console.error('Complete order error:', e);
		}
	}

	function formatTime(date: Date | string | null) {
		if (!date) return '-';
		return dayjs(date).format('HH:mm');
	}

	function getProgress(order: Order & { serviceItem: ServiceItem }) {
		if (!order.actualStart || !order.estimatedEnd) return 0;
		const total = dayjs(order.estimatedEnd).diff(dayjs(order.actualStart), 'minute');
		const elapsed = dayjs().diff(dayjs(order.actualStart), 'minute');
		return Math.min(Math.max((elapsed / total) * 100, 0), 100);
	}

	function getWaitTime(order: Order) {
		if (!order.createdAt) return '-';
		return dayjs(order.createdAt).fromNow();
	}
</script>

<div class="min-h-screen bg-gray-50">
	<header class="bg-white shadow-sm border-b border-gray-200">
		<div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
			<div class="flex items-center gap-3">
				<span class="text-3xl">🚗</span>
				<div>
					<h1 class="text-xl font-bold text-gray-900">洗车店管理系统</h1>
					<p class="text-sm text-gray-500">月卡核销 · 施工派工</p>
				</div>
			</div>
			<div class="flex items-center gap-4">
				<div class="flex items-center gap-2 text-sm">
					<span class="w-3 h-3 rounded-full bg-warning-500"></span>
					<span class="text-gray-600">排队: {queueCount}</span>
				</div>
				<div class="flex items-center gap-2 text-sm">
					<span class="w-3 h-3 rounded-full bg-primary-500"></span>
					<span class="text-gray-600">施工中: {inProgressCount}</span>
				</div>
				<a href="/dashboard" class="btn-primary text-sm">
					📊 查看大屏
				</a>
			</div>
		</div>
	</header>

	<main class="max-w-7xl mx-auto px-4 py-6">
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
			<!-- 左侧：月卡搜索与订单创建 -->
			<div class="lg:col-span-2 space-y-6">
				<!-- 月卡搜索 -->
				<div class="card">
					<div class="card-header">
						<h2 class="text-lg font-semibold text-gray-900">
							🔍 月卡扫码核销
						</h2>
					</div>
					<div class="card-body space-y-4">
						<div class="flex gap-2">
							<button
								on:click={() => (searchType = 'plate')}
								class="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors {searchType === 'plate'
									? 'bg-primary-600 text-white'
									: 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
							>
								按车牌查询
							</button>
							<button
								on:click={() => (searchType = 'card')}
								class="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors {searchType === 'card'
									? 'bg-primary-600 text-white'
									: 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
							>
								按卡号查询
							</button>
						</div>

						<div class="flex gap-2">
							<input
								type="text"
								bind:value={searchQuery}
								placeholder={searchType === 'plate' ? '请输入车牌号，如：京A12345' : '请输入卡号，如：MC20240001'}
								class="input-field flex-1"
								on:keydown={(e) => e.key === 'Enter' && searchMembership()}
							/>
							<button
								on:click={searchMembership}
								disabled={searching || !searchQuery.trim()}
								class="btn-primary min-w-24"
							>
								{#if searching}
									<Loading size="sm" />
								{:else}
									搜索
								{/if}
							</button>
						</div>

						{#if searchError}
							<div class="p-3 bg-danger-50 border border-danger-200 rounded-lg text-danger-700 text-sm">
								{searchError}
							</div>
						{/if}

						{#if foundMembership}
							<div class="mt-4 p-4 bg-primary-50 border border-primary-200 rounded-lg">
								<div class="flex items-start justify-between">
									<div class="space-y-2">
										<div class="flex items-center gap-2">
											<span class="text-lg font-bold text-gray-900">
												{foundMembership.plateNumber}
											</span>
											<StatusBadge status={foundMembership.status} />
										</div>
										<div class="text-sm text-gray-600">
											<p>车主: {foundMembership.ownerName}</p>
											<p>电话: {foundMembership.phone}</p>
											<p>卡号: {foundMembership.cardNumber}</p>
											<p>
												有效期: {dayjs(foundMembership.validFrom).format('YYYY-MM-DD')} ~
												{dayjs(foundMembership.validTo).format('YYYY-MM-DD')}
											</p>
										</div>
									</div>
									<div class="text-right">
										<div class="text-2xl font-bold text-primary-600">
											{foundMembership.totalTimes - foundMembership.usedTimes}
										</div>
										<div class="text-sm text-gray-500">剩余次数</div>
										<div class="text-xs text-gray-400 mt-1">
											已用 {foundMembership.usedTimes}/{foundMembership.totalTimes}
										</div>
									</div>
								</div>
								{#if foundMembership.status !== 'ACTIVE'}
									<div class="mt-3 p-2 bg-warning-50 rounded text-sm text-warning-700">
										⚠️ 该月卡状态异常，无法使用
									</div>
								{/if}
							</div>
						{/if}
					</div>
				</div>

				<!-- 创建订单 -->
				<div class="card">
					<div class="card-header">
						<h2 class="text-lg font-semibold text-gray-900">
							📝 新建派工单
						</h2>
					</div>
					<div class="card-body space-y-4">
						{#if createSuccess}
							<div class="p-4 bg-success-50 border border-success-200 rounded-lg text-success-700">
								✅ 订单创建成功！正在刷新页面...
							</div>
						{/if}

						{#if createError}
							<div class="p-3 bg-danger-50 border border-danger-200 rounded-lg text-danger-700 text-sm">
								{createError}
							</div>
						{/if}

						<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-1">
									车牌号 <span class="text-danger-500">*</span>
								</label>
								<input
									type="text"
									bind:value={customPlate}
									placeholder="请输入车牌号"
									class="input-field"
								/>
							</div>
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-1">车主姓名</label>
								<input
									type="text"
									bind:value={customName}
									placeholder="请输入车主姓名"
									class="input-field"
								/>
							</div>
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
								<input
									type="text"
									bind:value={customPhone}
									placeholder="请输入联系电话"
									class="input-field"
								/>
							</div>
						</div>

						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								选择服务项目 <span class="text-danger-500">*</span>
							</label>
							<div class="grid grid-cols-2 md:grid-cols-4 gap-3">
								{#each data.services as service}
									<button
										on:click={() => (selectedService = service)}
										class="p-3 border-2 rounded-lg text-left transition-all {selectedService?.id ===
										service.id
											? 'border-primary-500 bg-primary-50'
											: 'border-gray-200 hover:border-primary-300'}"
									>
										<div class="font-medium text-gray-900">{service.name}</div>
										<div class="text-xs text-gray-500 mt-1">
											{service.duration}分钟 · ¥{service.price}
										</div>
										{#if service.description}
											<div class="text-xs text-gray-400 mt-1">{service.description}</div>
										{/if}
									</button>
								{/each}
							</div>
						</div>

						{#if selectedService && queueCount === 0 && availableStations.length > 0}
							<div>
								<label class="block text-sm font-medium text-gray-700 mb-2">
									选择工位（可选，直接开始）
								</label>
								<div class="grid grid-cols-2 md:grid-cols-4 gap-3">
									{#each availableStations as station}
										<button
											on:click={() =>
												(selectedStation = selectedStation?.id === station.id ? null : station)}
											class="p-3 border-2 rounded-lg text-center transition-all {selectedStation?.id ===
											station.id
												? 'border-success-500 bg-success-50'
												: 'border-gray-200 hover:border-success-300'}"
										>
											<div class="font-medium text-gray-900">{station.name}</div>
											<StatusBadge status={station.status} />
										</button>
									{/each}
								</div>
							</div>
						{/if}

						{#if selectedService}
							<div class="p-4 bg-gray-50 rounded-lg">
								<div class="flex items-center justify-between">
									<div>
										<span class="text-sm text-gray-500">预计等待: </span>
										<span class="font-medium text-primary-600">
											{queueCount === 0
												? '无需等待'
												: `约 ${queueCount * 15} 分钟`}
										</span>
									</div>
									<div>
										<span class="text-sm text-gray-500">服务时长: </span>
										<span class="font-medium">{selectedService.duration} 分钟</span>
									</div>
									{#if foundMembership && foundMembership.status === 'ACTIVE'}
										<div>
											<span class="text-sm text-gray-500">扣次: </span>
											<span class="font-medium text-success-600">1 次</span>
										</div>
									{:else}
										<div>
											<span class="text-sm text-gray-500">费用: </span>
											<span class="font-medium text-warning-600">¥{selectedService.price}</span>
										</div>
									{/if}
								</div>
							</div>
						{/if}

						<div class="flex gap-3 pt-2">
							<button on:click={resetForm} class="btn-secondary flex-1">
								重置
							</button>
							<button
								on:click={createOrder}
								disabled={creatingOrder || !selectedService || !customPlate.trim()}
								class="btn-primary flex-1"
							>
								{#if creatingOrder}
									<Loading size="sm" />
								{:else}
									创建订单
								{/if}
							</button>
						</div>
					</div>
				</div>
			</div>

			<!-- 右侧：实时队列 -->
			<div class="space-y-6">
				<!-- 排队中 -->
				<div class="card">
					<div class="card-header flex items-center justify-between">
						<h2 class="text-lg font-semibold text-gray-900">
							⏳ 排队队列
						</h2>
						<span class="px-2 py-1 bg-warning-100 text-warning-700 rounded-full text-sm font-medium">
							{queueCount} 辆
						</span>
					</div>
					<div class="card-body">
						{#if data.pendingOrders.length === 0}
							<Empty
								icon="🚗"
								title="暂无排队车辆"
								description="当前没有车辆在排队等待"
							/>
						{:else}
							<div class="space-y-3">
								{#each data.pendingOrders as order, index}
									<div class="p-3 border border-gray-200 rounded-lg">
										<div class="flex items-start justify-between">
											<div>
												<div class="flex items-center gap-2">
													<span class="w-6 h-6 rounded-full bg-warning-500 text-white text-xs flex items-center justify-center font-bold">
														{order.queuePosition}
													</span>
													<span class="font-bold text-gray-900">{order.plateNumber}</span>
												</div>
												<div class="text-sm text-gray-500 mt-1">
													{order.serviceItem.name}
												</div>
												<div class="text-xs text-gray-400 mt-1">
													等待 {getWaitTime(order)}
												</div>
											</div>
											<div class="text-right">
												<div class="text-sm font-medium">
													预计 {formatTime(order.estimatedStart)} 开始
												</div>
												<div class="text-xs text-gray-400 mt-1">
													{order.serviceItem.duration}分钟
												</div>
											</div>
										</div>
										{#if availableStations.length > 0 && index === 0}
											<div class="mt-3 pt-3 border-t border-gray-100">
												<div class="text-xs text-gray-500 mb-2">分配工位开始:</div>
												<div class="flex gap-2 flex-wrap">
													{#each availableStations as station}
														<button
															on:click={() => startOrder(order, station)}
															class="px-3 py-1 text-xs bg-success-100 text-success-700 rounded hover:bg-success-200 transition-colors"
														>
															{station.name}
														</button>
													{/each}
												</div>
											</div>
										{/if}
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>

				<!-- 施工中 -->
				<div class="card">
					<div class="card-header flex items-center justify-between">
						<h2 class="text-lg font-semibold text-gray-900">
							🔧 施工中
						</h2>
						<span class="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
							{inProgressCount} 辆
						</span>
					</div>
					<div class="card-body">
						{#if data.inProgressOrders.length === 0}
							<Empty
								icon="✅"
								title="暂无施工车辆"
								description="所有工位当前空闲"
							/>
						{:else}
							<div class="space-y-4">
								{#each data.inProgressOrders as order}
									<div class="p-3 border border-primary-200 rounded-lg bg-primary-50">
										<div class="flex items-start justify-between">
											<div>
												<div class="flex items-center gap-2">
													<span class="font-bold text-gray-900">{order.plateNumber}</span>
													<StatusBadge status={order.status} />
												</div>
												<div class="text-sm text-gray-600 mt-1">
													{order.serviceItem.name}
												</div>
												{#if order.station}
													<div class="text-xs text-primary-600 mt-1">
														📍 {order.station.name}
													</div>
												{/if}
											</div>
											<div class="text-right">
												<div class="text-sm font-medium">
													预计 {formatTime(order.estimatedEnd)} 完成
												</div>
												<div class="text-xs text-gray-400 mt-1">
													开始于 {formatTime(order.actualStart)}
												</div>
											</div>
										</div>
										<div class="mt-3">
											<div class="progress-bar">
												<div
													class="progress-fill {getProgress(order) >= 80 ? 'bg-warning-500' : ''}"
													style="width: {getProgress(order)}%"
												/>
											</div>
											<div class="flex justify-between text-xs text-gray-500 mt-1">
												<span>{Math.round(getProgress(order))}%</span>
												<span>{order.serviceItem.duration}分钟</span>
											</div>
										</div>
										<button
											on:click={() => completeOrder(order)}
											class="btn-success w-full mt-3 text-sm"
										>
											✅ 完成施工
										</button>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>

				<!-- 工位状态 -->
				<div class="card">
					<div class="card-header">
						<h2 class="text-lg font-semibold text-gray-900">
							📍 工位状态
						</h2>
					</div>
					<div class="card-body">
						<div class="grid grid-cols-2 gap-3">
							{#each data.stations as station}
								<div
									class="p-3 border rounded-lg text-center {station.status === 'AVAILABLE'
										? 'border-success-200 bg-success-50'
										: station.status === 'OCCUPIED'
											? 'border-warning-200 bg-warning-50'
											: 'border-danger-200 bg-danger-50'}"
								>
									<div class="font-medium text-gray-900">{station.name}</div>
									<StatusBadge status={station.status} />
									{#if station.order}
										<div class="text-xs text-gray-600 mt-1">
											{station.order.plateNumber}
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</main>
</div>
