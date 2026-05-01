<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Loading, Empty, StatusBadge } from '$lib/components';
	import type { PageData } from './$types';
	import type { Order, ServiceItem, Station } from '@prisma/client';
	import dayjs from 'dayjs';
	import relativeTime from 'dayjs/plugin/relativeTime';
	import duration from 'dayjs/plugin/duration';
	import 'dayjs/locale/zh-cn';

	dayjs.extend(relativeTime);
	dayjs.extend(duration);
	dayjs.locale('zh-cn');

	export let data: PageData;

	let currentTime = new Date();
	let interval: NodeJS.Timeout | null = null;
	let autoRefresh = true;

	$: queueCount = data.pendingOrders.length;
	$: inProgressCount = data.inProgressOrders.length;
	$: availableCount = data.stations.filter((s) => s.status === 'AVAILABLE').length;
	$: maintenanceCount = data.stations.filter((s) => s.status === 'MAINTENANCE').length;

	function getProgress(order: Order & { serviceItem: ServiceItem }) {
		if (!order.actualStart || !order.estimatedEnd) return 0;
		const total = dayjs(order.estimatedEnd).diff(dayjs(order.actualStart), 'minute');
		const elapsed = dayjs().diff(dayjs(order.actualStart), 'minute');
		return Math.min(Math.max((elapsed / total) * 100, 0), 100);
	}

	function getWaitMinutes(order: Order) {
		if (!order.createdAt) return 0;
		return dayjs().diff(dayjs(order.createdAt), 'minute');
	}

	function isLongWait(order: Order) {
		return getWaitMinutes(order) >= 30;
	}

	function formatTime(date: Date | string | null) {
		if (!date) return '--:--';
		return dayjs(date).format('HH:mm');
	}

	function getRemainingTime(order: Order & { serviceItem: ServiceItem }) {
		if (!order.estimatedEnd) return null;
		const remaining = dayjs(order.estimatedEnd).diff(dayjs(), 'minute');
		if (remaining <= 0) return '即将完成';
		return `还剩 ${remaining} 分钟`;
	}

	async function refreshData() {
		location.reload();
	}

	onMount(() => {
		interval = setInterval(() => {
			currentTime = new Date();
		}, 1000);

		if (autoRefresh) {
			setInterval(() => {
				refreshData();
			}, 30000);
		}
	});

	onDestroy(() => {
		if (interval) {
			clearInterval(interval);
		}
	});
</script>

<div class="min-h-screen bg-gray-900 text-white">
	<!-- 顶部状态栏 -->
	<header class="bg-gray-800 border-b border-gray-700 py-4 px-6">
		<div class="max-w-full mx-auto flex items-center justify-between">
			<div class="flex items-center gap-6">
				<div class="flex items-center gap-3">
					<span class="text-4xl">🚗</span>
					<div>
						<h1 class="text-2xl font-bold">洗车店施工实况大屏</h1>
						<p class="text-gray-400 text-sm">实时监控 · 智能调度</p>
					</div>
				</div>
			</div>

			<div class="flex items-center gap-8">
				<div class="text-right">
					<div class="text-3xl font-mono font-bold text-primary-400">
						{dayjs(currentTime).format('HH:mm:ss')}
					</div>
					<div class="text-gray-400 text-sm">
						{dayjs(currentTime).format('YYYY年MM月DD日 dddd')}
					</div>
				</div>

				<a href="/" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm">
					← 返回操作台
				</a>
			</div>
		</div>
	</header>

	<!-- 统计卡片 -->
	<section class="px-6 py-6">
		<div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
			<div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
				<div class="flex items-center gap-3">
					<div class="w-12 h-12 bg-warning-500/20 rounded-lg flex items-center justify-center">
						<span class="text-2xl">⏳</span>
					</div>
					<div>
						<div class="text-3xl font-bold text-warning-400">{queueCount}</div>
						<div class="text-gray-400 text-sm">排队中</div>
					</div>
				</div>
			</div>

			<div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
				<div class="flex items-center gap-3">
					<div class="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center">
						<span class="text-2xl">🔧</span>
					</div>
					<div>
						<div class="text-3xl font-bold text-primary-400">{inProgressCount}</div>
						<div class="text-gray-400 text-sm">施工中</div>
					</div>
				</div>
			</div>

			<div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
				<div class="flex items-center gap-3">
					<div class="w-12 h-12 bg-success-500/20 rounded-lg flex items-center justify-center">
						<span class="text-2xl">✅</span>
					</div>
					<div>
						<div class="text-3xl font-bold text-success-400">{data.completedToday}</div>
						<div class="text-gray-400 text-sm">今日完成</div>
					</div>
				</div>
			</div>

			<div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
				<div class="flex items-center gap-3">
					<div class="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
						<span class="text-2xl">🆓</span>
					</div>
					<div>
						<div class="text-3xl font-bold text-green-400">{availableCount}</div>
						<div class="text-gray-400 text-sm">空闲工位</div>
					</div>
				</div>
			</div>

			<div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
				<div class="flex items-center gap-3">
					<div class="w-12 h-12 bg-danger-500/20 rounded-lg flex items-center justify-center">
						<span class="text-2xl">⚠️</span>
					</div>
					<div>
						<div class="text-3xl font-bold text-danger-400">{maintenanceCount}</div>
						<div class="text-gray-400 text-sm">维护中</div>
					</div>
				</div>
			</div>

			<div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
				<div class="flex items-center gap-3">
					<div class="w-12 h-12 bg-gray-600/20 rounded-lg flex items-center justify-center">
						<span class="text-2xl">📍</span>
					</div>
					<div>
						<div class="text-3xl font-bold text-gray-300">{data.stations.length}</div>
						<div class="text-gray-400 text-sm">总工位</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 主要内容区 -->
	<main class="px-6 pb-8">
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
			<!-- 工位状态卡片 -->
			<div class="lg:col-span-2">
				<div class="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
					<div class="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
						<h2 class="text-xl font-bold flex items-center gap-2">
							<span>📍</span> 工位状态
						</h2>
						<div class="flex items-center gap-4 text-sm">
							<div class="flex items-center gap-2">
								<span class="w-3 h-3 rounded-full bg-success-500"></span>
								<span class="text-gray-400">空闲</span>
							</div>
							<div class="flex items-center gap-2">
								<span class="w-3 h-3 rounded-full bg-warning-500"></span>
								<span class="text-gray-400">占用</span>
							</div>
							<div class="flex items-center gap-2">
								<span class="w-3 h-3 rounded-full bg-danger-500"></span>
								<span class="text-gray-400">维护</span>
							</div>
						</div>
					</div>

					<div class="p-6">
						<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
							{#each data.stations as station}
								<div
									class="rounded-xl p-4 border-2 transition-all {station.status === 'AVAILABLE'
										? 'bg-gray-700/50 border-success-500/50 hover:border-success-500'
										: station.status === 'OCCUPIED'
											? 'bg-gray-700/50 border-warning-500/50 hover:border-warning-500'
											: 'bg-gray-700/50 border-danger-500/50 hover:border-danger-500'}"
								>
									<!-- 工位头部 -->
									<div class="flex items-center justify-between mb-3">
										<div class="flex items-center gap-2">
											<span class="text-2xl">
												{station.status === 'AVAILABLE'
													? '🆓'
													: station.status === 'OCCUPIED'
														? '🚗'
														: '🔧'}
											</span>
											<span class="text-lg font-bold">{station.name}</span>
										</div>
										<StatusBadge status={station.status} />
									</div>

									<!-- 工位内容 -->
									{#if station.order}
										<div class="space-y-3">
											<div class="flex items-center justify-between">
												<span class="text-2xl font-bold text-warning-400">
													{station.order.plateNumber}
												</span>
												<span class="text-sm text-gray-400">
													{station.order.serviceItem.name}
												</span>
											</div>

											<!-- 进度条 -->
											<div>
												<div class="h-3 bg-gray-600 rounded-full overflow-hidden">
													<div
														class="h-full transition-all duration-1000 {getProgress(station.order) >= 80
															? 'bg-danger-500'
															: getProgress(station.order) >= 50
																? 'bg-warning-500'
																: 'bg-primary-500'}"
														style="width: {getProgress(station.order)}%"
													/>
												</div>
												<div class="flex justify-between text-xs text-gray-400 mt-1">
													<span>{Math.round(getProgress(station.order))}%</span>
													<span class="{getProgress(station.order) >= 80 ? 'text-danger-400 font-bold animate-pulse' : ''}">
														{getRemainingTime(station.order)}
													</span>
												</div>
											</div>

											<!-- 时间信息 -->
											<div class="grid grid-cols-2 gap-2 text-xs">
												<div class="bg-gray-600/50 rounded-lg p-2">
													<div class="text-gray-400">开始时间</div>
													<div class="font-mono text-sm">
														{formatTime(station.order.actualStart)}
													</div>
												</div>
												<div class="bg-gray-600/50 rounded-lg p-2">
													<div class="text-gray-400">预计完成</div>
													<div class="font-mono text-sm text-warning-400">
														{formatTime(station.order.estimatedEnd)}
													</div>
												</div>
											</div>

											{#if station.order.membershipCard}
												<div class="flex items-center gap-2 text-xs text-success-400">
													<span>💳</span>
													<span>月卡用户</span>
												</div>
											{/if}
										</div>
									{:else if station.status === 'AVAILABLE'}
										<div class="text-center py-6">
											<span class="text-5xl mb-2 block">🚗</span>
											<p class="text-gray-400">等待车辆</p>
										</div>
									{:else}
										<div class="text-center py-6">
											<span class="text-5xl mb-2 block">🔧</span>
											<p class="text-gray-400">设备维护中</p>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<!-- 排队队列 -->
			<div>
				<div class="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden h-full">
					<div class="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
						<h2 class="text-xl font-bold flex items-center gap-2">
							<span>⏳</span> 排队队列
						</h2>
						<span class="px-3 py-1 bg-warning-500/20 text-warning-400 rounded-full text-sm font-medium">
							{queueCount} 辆
						</span>
					</div>

					<div class="p-4 max-h-[600px] overflow-y-auto">
						{#if data.pendingOrders.length === 0}
							<div class="text-center py-12">
								<span class="text-6xl mb-4 block">🎉</span>
								<p class="text-gray-400 text-lg">暂无排队车辆</p>
								<p class="text-gray-500 text-sm mt-2">当前所有工位空闲</p>
							</div>
						{:else}
							<div class="space-y-3">
								{#each data.pendingOrders as order, index}
									<div
										class="rounded-lg p-4 border transition-all {isLongWait(order)
											? 'bg-danger-500/10 border-danger-500/50'
											: 'bg-gray-700/30 border-gray-600'}"
									>
										<!-- 排队位置和车牌 -->
										<div class="flex items-center justify-between mb-3">
											<div class="flex items-center gap-3">
												<div
													class="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg {index ===
													0
														? 'bg-success-500 text-white'
														: 'bg-gray-600 text-gray-300'}"
												>
													{order.queuePosition}
												</div>
												<div>
													<div class="font-bold text-lg">{order.plateNumber}</div>
													<div class="text-sm text-gray-400">
														{order.serviceItem.name}
													</div>
												</div>
											</div>

											<!-- 等待时长高亮 -->
											<div
												class="text-right {isLongWait(order) ? 'text-danger-400 animate-pulse' : 'text-gray-400'}"
											>
												<div class="text-2xl font-mono font-bold">
													{getWaitMinutes(order)}
												</div>
												<div class="text-xs">分钟</div>
											</div>
										</div>

										<!-- 等待时长条 -->
										<div class="mb-3">
											<div class="h-2 bg-gray-600 rounded-full overflow-hidden">
												<div
													class="h-full transition-all {isLongWait(order)
														? 'bg-danger-500'
														: getWaitMinutes(order) >= 15
															? 'bg-warning-500'
															: 'bg-success-500'}"
													style="width: {Math.min((getWaitMinutes(order) / 60) * 100, 100)}%"
												/>
											</div>
										</div>

										<!-- 时间信息 -->
										<div class="grid grid-cols-2 gap-2 text-xs">
											<div class="bg-gray-600/30 rounded p-2">
												<div class="text-gray-400">预计开始</div>
												<div class="font-mono text-primary-400">
													{formatTime(order.estimatedStart)}
												</div>
											</div>
											<div class="bg-gray-600/30 rounded p-2">
												<div class="text-gray-400">预计完成</div>
												<div class="font-mono text-warning-400">
													{formatTime(order.estimatedEnd)}
												</div>
											</div>
										</div>

										<!-- 月卡标识 -->
										{#if order.membershipCard}
											<div class="mt-2 flex items-center gap-2">
												<span class="text-xs px-2 py-1 bg-success-500/20 text-success-400 rounded">
													💳 月卡
												</span>
												<span class="text-xs text-gray-400">
													{order.membershipCard.ownerName}
												</span>
											</div>
										{/if}

										<!-- 首位提示 -->
										{#if index === 0}
											<div class="mt-2 text-center">
												<span
													class="text-xs px-3 py-1 bg-success-500/20 text-success-400 rounded-full"
												>
													🎯 下一位
												</span>
											</div>
										{/if}
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</main>

	<!-- 底部状态条 -->
	<footer class="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 px-6 py-3">
		<div class="flex items-center justify-between text-sm text-gray-400">
			<div class="flex items-center gap-4">
				<span class="flex items-center gap-1">
					<span class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
					系统运行正常
				</span>
				<span>数据每30秒自动刷新</span>
			</div>
			<div class="flex items-center gap-4">
				<button
					on:click={refreshData}
					class="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
				>
					🔄 手动刷新
				</button>
				<span>最后更新: {dayjs(currentTime).format('HH:mm:ss')}</span>
			</div>
		</div>
	</footer>
</div>
