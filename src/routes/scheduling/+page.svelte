<script lang="ts">
	import type { PageData } from './$types';
	import type { ArtPiece, Batch, BatchStatus, Notification, NotificationType } from '@prisma/client';
	import { 
		Calendar, Plus, Filter, Search, Trash2, Edit, X,
		Clock, CheckCircle, Bell, Package, Users,
		ChevronRight, ChevronDown, Send, User, Calendar as CalendarIcon,
		Thermometer, AlertTriangle, Loader2
	} from 'lucide-svelte';
	import { invalidate } from '$app/navigation';
	import ArtPieceCard from '$lib/components/ArtPieceCard.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Loading from '$lib/components/Loading.svelte';
	
	export let data: PageData;
	
	let batches = $state<typeof data.batches>([]);
	let pendingPieces = $state<typeof data.pendingPieces>([]);
	let kilns = $state<typeof data.kilns>([]);
	let notifications = $state<typeof data.notifications>([]);
	let stats = $state<typeof data.stats>(data.stats);
	
	let isLoading = $state(false);
	let showCreateBatch = $state(false);
	let selectedBatchId = $state<string | null>(null);
	let searchTerm = $state('');
	let statusFilter = $state<string>('all');
	let activeTab = $state<'batches' | 'notifications'>('batches');
	let error = $state<string | null>(null);
	
	// Drag state
	let draggedPieceId = $state<string | null>(null);
	let dragOverBatchId = $state<string | null>(null);
	
	// Create batch form
	let newBatchName = $state('');
	let newBatchKilnId = $state('');
	let newBatchScheduledAt = $state('');
	
	$effect(() => {
		batches = data.batches;
		pendingPieces = data.pendingPieces;
		kilns = data.kilns;
		notifications = data.notifications;
		stats = data.stats;
	});
	
	$: filteredBatches = batches.filter((batch) => {
		const matchesSearch = !searchTerm || 
			batch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			batch.kiln.name.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;
		return matchesSearch && matchesStatus;
	});
	
	$: selectedBatch = batches.find((b) => b.id === selectedBatchId);
	
	function getStatusLabel(status: string) {
		const labels: Record<string, string> = {
			PENDING: '待排窑',
			SCHEDULED: '已排期',
			FIRING: '烧制中',
			COMPLETED: '已完成',
			ARCHIVED: '已归档'
		};
		return labels[status] || status;
	}
	
	function getStatusBadgeClass(status: string) {
		const classes: Record<string, string> = {
			PENDING: 'badge-warning',
			SCHEDULED: 'badge-info',
			FIRING: 'badge-primary',
			COMPLETED: 'badge-success',
			ARCHIVED: 'badge-default'
		};
		return classes[status] || 'badge-default';
	}
	
	function getNotificationTypeLabel(type: NotificationType) {
		const labels: Record<NotificationType, string> = {
			BATCH_SCHEDULED: '排窑通知',
			FIRING_STARTED: '烧制开始',
			FIRING_COMPLETED: '烧制完成',
			PICKUP_READY: '取件通知',
			PIECE_DELIVERED: '已交付'
		};
		return labels[type] || type;
	}
	
	function getNotificationTypeIcon(type: NotificationType) {
		const icons: Record<NotificationType, string> = {
			BATCH_SCHEDULED: 'bg-blue-100 text-blue-600',
			FIRING_STARTED: 'bg-orange-100 text-orange-600',
			FIRING_COMPLETED: 'bg-green-100 text-green-600',
			PICKUP_READY: 'bg-amber-100 text-amber-600',
			PIECE_DELIVERED: 'bg-gray-100 text-gray-600'
		};
		return icons[type] || 'bg-gray-100 text-gray-600';
	}
	
	function formatDate(date: Date | null) {
		if (!date) return '-';
		return new Date(date).toLocaleDateString('zh-CN', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
	
	// Drag and drop handlers
	function handleDragStart(e: DragEvent, pieceId: string) {
		draggedPieceId = pieceId;
		if (e.dataTransfer) {
			e.dataTransfer.effectAllowed = 'move';
			e.dataTransfer.setData('text/plain', pieceId);
		}
	}
	
	function handleDragEnd() {
		draggedPieceId = null;
		dragOverBatchId = null;
	}
	
	function handleDragOver(e: DragEvent, batchId: string) {
		e.preventDefault();
		if (e.dataTransfer) {
			e.dataTransfer.dropEffect = 'move';
		}
		dragOverBatchId = batchId;
	}
	
	function handleDragLeave() {
		dragOverBatchId = null;
	}
	
	async function handleDrop(e: DragEvent, batchId: string) {
		e.preventDefault();
		const pieceId = draggedPieceId;
		
		if (!pieceId) return;
		
		draggedPieceId = null;
		dragOverBatchId = null;
		
		await addPieceToBatch(pieceId, batchId);
	}
	
	async function addPieceToBatch(pieceId: string, batchId: string) {
		isLoading = true;
		error = null;
		
		try {
			const response = await fetch(`/api/batches/${batchId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					pieceIdsToAdd: [pieceId],
					addNotification: true
				})
			});
			
			if (!response.ok) {
				throw new Error('添加作品失败');
			}
			
			await invalidate('load');
		} catch (err) {
			error = err instanceof Error ? err.message : '操作失败';
		} finally {
			isLoading = false;
		}
	}
	
	async function removePieceFromBatch(pieceId: string, batchId: string) {
		isLoading = true;
		error = null;
		
		try {
			const response = await fetch(`/api/batches/${batchId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					pieceIdsToRemove: [pieceId]
				})
			});
			
			if (!response.ok) {
				throw new Error('移除作品失败');
			}
			
			await invalidate('load');
		} catch (err) {
			error = err instanceof Error ? err.message : '操作失败';
		} finally {
			isLoading = false;
		}
	}
	
	async function createBatch() {
		if (!newBatchName || !newBatchKilnId) {
			error = '请填写批次名称和选择窑炉';
			return;
		}
		
		isLoading = true;
		error = null;
		
		try {
			const response = await fetch('/api/batches', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: newBatchName,
					kilnId: newBatchKilnId,
					scheduledAt: newBatchScheduledAt || null
				})
			});
			
			if (!response.ok) {
				throw new Error('创建批次失败');
			}
			
			showCreateBatch = false;
			newBatchName = '';
			newBatchKilnId = '';
			newBatchScheduledAt = '';
			
			await invalidate('load');
		} catch (err) {
			error = err instanceof Error ? err.message : '操作失败';
		} finally {
			isLoading = false;
		}
	}
	
	async function updateBatchStatus(batchId: string, status: BatchStatus) {
		if (!confirm(`确定要将批次状态更新为"${getStatusLabel(status)}"吗？`)) return;
		
		isLoading = true;
		error = null;
		
		try {
			const response = await fetch(`/api/batches/${batchId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					status,
					addNotification: true
				})
			});
			
			if (!response.ok) {
				throw new Error('更新状态失败');
			}
			
			await invalidate('load');
		} catch (err) {
			error = err instanceof Error ? err.message : '操作失败';
		} finally {
			isLoading = false;
		}
	}
	
	async function deleteBatch(batchId: string) {
		if (!confirm('确定要删除这个批次吗？批次中的作品将被移回待排窑状态。')) return;
		
		isLoading = true;
		error = null;
		
		try {
			const response = await fetch(`/api/batches/${batchId}`, {
				method: 'DELETE'
			});
			
			if (!response.ok) {
				throw new Error('删除批次失败');
			}
			
			if (selectedBatchId === batchId) {
				selectedBatchId = null;
			}
			
			await invalidate('load');
		} catch (err) {
			error = err instanceof Error ? err.message : '操作失败';
		} finally {
			isLoading = false;
		}
	}
	
	async function markNotificationAsRead(notificationId: string) {
		try {
			await fetch(`/api/notifications/${notificationId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ read: true })
			});
			
			await invalidate('load');
		} catch (err) {
			console.error('Failed to mark notification as read:', err);
		}
	}
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold text-gray-900">窑炉排期</h1>
			<p class="text-gray-600 mt-1">安排窑炉批次、管理取件通知</p>
		</div>
		<div class="flex gap-3">
			<div class="flex bg-white rounded-lg border border-amber-200 overflow-hidden">
				<button
					type="button"
					class="px-4 py-2 text-sm font-medium transition-colors {activeTab === 'batches' ? 'bg-amber-700 text-white' : 'text-gray-700 hover:bg-amber-50'}"
					on:click={() => (activeTab = 'batches')}
				>
					<Calendar class="w-4 h-4 inline mr-2" />
					批次管理
				</button>
				<button
					type="button"
					class="px-4 py-2 text-sm font-medium transition-colors relative {activeTab === 'notifications' ? 'bg-amber-700 text-white' : 'text-gray-700 hover:bg-amber-50'}"
					on:click={() => (activeTab = 'notifications')}
				>
					<Bell class="w-4 h-4 inline mr-2" />
					通知记录
					{#if stats.unreadNotifications > 0}
						<span class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
							{stats.unreadNotifications}
						</span>
					{/if}
				</button>
			</div>
			{#if activeTab === 'batches'}
				<button
					type="button"
					class="btn btn-primary"
					on:click={() => (showCreateBatch = true)}
					disabled={isLoading}
				>
					<Plus class="w-4 h-4 mr-2" />
					新建批次
				</button>
			{/if}
		</div>
	</div>
	
	<!-- Stats Cards -->
	<div class="grid grid-cols-2 md:grid-cols-5 gap-4">
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
					<Calendar class="w-6 h-6 text-amber-700" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.totalBatches}</p>
					<p class="text-sm text-gray-500">总批次</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
					<Clock class="w-6 h-6 text-blue-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.activeBatches}</p>
					<p class="text-sm text-gray-500">进行中</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
					<CheckCircle class="w-6 h-6 text-green-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.completedBatches}</p>
					<p class="text-sm text-gray-500">已完成</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
					<Package class="w-6 h-6 text-yellow-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.pendingPieces}</p>
					<p class="text-sm text-gray-500">待排窑</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
					<Bell class="w-6 h-6 text-red-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.unreadNotifications}</p>
					<p class="text-sm text-gray-500">未读通知</p>
				</div>
			</div>
		</div>
	</div>
	
	<!-- Error Message -->
	{#if error}
		<div class="card">
			<div class="card-body flex items-center gap-3 bg-red-50">
				<AlertTriangle class="w-5 h-5 text-red-600 flex-shrink-0" />
				<p class="text-red-700">{error}</p>
				<button
					type="button"
					class="ml-auto p-1 hover:bg-red-100 rounded"
					on:click={() => (error = null)}
				>
					<X class="w-4 h-4 text-red-600" />
				</button>
			</div>
		</div>
	{/if}
	
	<!-- Loading Overlay -->
	{#if isLoading}
		<div class="fixed inset-0 bg-black/20 flex items-center justify-center z-40">
			<div class="bg-white rounded-xl shadow-lg p-6 flex items-center gap-4">
				<Loader2 class="w-6 h-6 text-amber-600 animate-spin" />
				<span class="text-gray-700">处理中...</span>
			</div>
		</div>
	{/if}
	
	<!-- Create Batch Modal -->
	{#if showCreateBatch}
		<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
			<div class="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
				<div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
					<h2 class="text-xl font-bold text-gray-900">新建窑炉批次</h2>
					<button
						type="button"
						class="p-2 hover:bg-gray-100 rounded-lg"
						on:click={() => (showCreateBatch = false)}
					>
						<X class="w-5 h-5 text-gray-500" />
					</button>
				</div>
				<div class="p-6 space-y-4">
					<div class="input-group">
						<label class="label">批次名称 <span class="text-red-500">*</span></label>
						<input
							type="text"
							class="input"
							bind:value={newBatchName}
							placeholder="例如：2026年5月第1窑"
						/>
					</div>
					
					<div class="input-group">
						<label class="label">选择窑炉 <span class="text-red-500">*</span></label>
						<select class="select" bind:value={newBatchKilnId}>
							<option value="">-- 请选择窑炉 --</option>
							{#each kilns as kiln}
								<option value={kiln.id}>
									{kiln.name} (容量: {kiln.capacity}件, 最高: {kiln.maxTemp}°C)
								</option>
							{/each}
						</select>
					</div>
					
					<div class="input-group">
						<label class="label">预计排期时间</label>
						<input
							type="datetime-local"
							class="input"
							bind:value={newBatchScheduledAt}
						/>
					</div>
					
					<div class="flex gap-3 pt-4">
						<button
							type="button"
							class="btn btn-outline flex-1"
							on:click={() => (showCreateBatch = false)}
						>
							取消
						</button>
						<button
							type="button"
							class="btn btn-primary flex-1"
							on:click={createBatch}
							disabled={isLoading || !newBatchName || !newBatchKilnId}
						>
							{isLoading ? '<Loader2 class="w-4 h-4 animate-spin" />' : ''}
							创建批次
						</button>
					</div>
				</div>
			</div>
		</div>
	{/if}
	
	<!-- Batches Tab -->
	{#if activeTab === 'batches'}
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
			<!-- Pending Pieces Panel -->
			<div class="lg:col-span-1">
				<div class="card sticky top-24">
					<div class="card-header">
						<div class="flex items-center justify-between">
							<h3 class="text-lg font-semibold text-gray-900">待排窑作品</h3>
							<span class="badge badge-warning">{pendingPieces.length} 件</span>
						</div>
						<p class="text-sm text-gray-500 mt-1">拖拽作品到批次中进行排窑</p>
					</div>
					<div class="card-body">
						{#if pendingPieces.length === 0}
							<Empty
								type="works"
								message="没有待排窑的作品"
								description="所有作品都已安排烧制"
							/>
						{:else}
							<div class="space-y-3 max-h-[600px] overflow-y-auto pr-2">
								{#each pendingPieces as piece}
									<div
										class="card p-3 cursor-move hover:shadow-md transition-shadow {draggedPieceId === piece.id ? 'opacity-50' : ''}"
										draggable
										on:dragstart={(e) => handleDragStart(e, piece.id)}
										on:dragend={handleDragEnd}
									>
										<div class="flex items-center gap-3">
											{#if piece.photos && piece.photos.length > 0}
												<div class="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
													<img
														src={piece.photos[0]}
														alt={piece.title}
														class="w-full h-full object-cover"
													/>
												</div>
											{:else}
												<div class="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
													<Package class="w-5 h-5 text-amber-600" />
												</div>
											{/if}
											<div class="flex-1 min-w-0">
												<p class="font-medium text-gray-900 truncate">{piece.title}</p>
												<p class="text-sm text-gray-500 truncate">{piece.studentName}</p>
												<div class="flex items-center gap-2 mt-1">
													{#if piece.glaze}
														<div
															class="w-3 h-3 rounded-full"
															style="background-color: {piece.glaze.color}"
														></div>
														<span class="text-xs text-gray-500">{piece.glaze.name}</span>
													{/if}
													<span class="text-xs text-orange-600">{piece.targetTemp}°C</span>
												</div>
											</div>
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			</div>
			
			<!-- Batches List Panel -->
			<div class="lg:col-span-2">
				<!-- Filters -->
				<div class="card mb-4">
					<div class="card-body">
						<div class="flex flex-col md:flex-row gap-4">
							<div class="flex-1 relative">
								<Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
								<input
									type="text"
									class="input pl-10"
									bind:value={searchTerm}
									placeholder="搜索批次或窑炉名称..."
								/>
							</div>
							<select
								class="select md:w-48"
								bind:value={statusFilter}
							>
								<option value="all">全部状态</option>
								<option value="PENDING">待排窑</option>
								<option value="SCHEDULED">已排期</option>
								<option value="FIRING">烧制中</option>
								<option value="COMPLETED">已完成</option>
							</select>
						</div>
					</div>
				</div>
				
				<!-- Batches -->
				{#if filteredBatches.length === 0}
					<Empty
						type="batches"
						message={searchTerm || statusFilter !== 'all' ? '没有找到匹配的批次' : '暂无窑炉批次'}
						description={searchTerm || statusFilter !== 'all' 
							? '请尝试调整搜索条件或筛选器' 
							: '点击"新建批次"开始创建'}
					/>
				{:else}
					<div class="space-y-4">
						{#each filteredBatches as batch}
							<div
								class="card {dragOverBatchId === batch.id ? 'drag-over ring-2 ring-amber-500' : ''} {selectedBatchId === batch.id ? 'ring-2 ring-amber-500' : ''}"
								on:dragover={(e) => handleDragOver(e, batch.id)}
								on:dragleave={handleDragLeave}
								on:drop={(e) => handleDrop(e, batch.id)}
							>
								<div class="card-header">
									<div class="flex items-start justify-between">
										<div>
											<div class="flex items-center gap-3">
												<h3 class="text-lg font-semibold text-gray-900">{batch.name}</h3>
												<span class="badge {getStatusBadgeClass(batch.status)}">
													{getStatusLabel(batch.status)}
												</span>
											</div>
											<div class="flex items-center gap-4 mt-2 text-sm text-gray-500">
												<div class="flex items-center gap-1">
													<CalendarIcon class="w-4 h-4" />
													<span>{batch.kiln.name}</span>
												</div>
												{#if batch.scheduledAt}
													<div class="flex items-center gap-1">
														<Clock class="w-4 h-4" />
														<span>{formatDate(batch.scheduledAt)}</span>
													</div>
												{/if}
											</div>
										</div>
										
										<!-- Capacity Progress -->
										<div class="text-right">
											<div class="flex items-center gap-2">
												<span class="text-2xl font-bold text-amber-700">
													{batch.pieces.length}
												</span>
												<span class="text-gray-400">/</span>
												<span class="text-gray-500">{batch.kiln.capacity}</span>
											</div>
											<div class="w-32 mt-1">
												<div class="progress-bar">
													<div
														class="progress-bar-fill"
														style="width: {Math.min((batch.pieces.length / batch.kiln.capacity) * 100, 100)}%"
													></div>
												</div>
											</div>
											<p class="text-xs text-gray-500 mt-1">
												{batch.pieces.length >= batch.kiln.capacity ? '已满' : '容量使用'}
											</p>
										</div>
									</div>
								</div>
								
								<!-- Batch Actions -->
								<div class="px-6 py-3 bg-gray-50 border-t border-b border-gray-100">
									<div class="flex flex-wrap items-center gap-2">
										{#if batch.status === 'PENDING' || batch.status === 'SCHEDULED'}
											<button
												type="button"
												class="btn btn-primary text-sm py-1.5 px-3"
												on:click={() => updateBatchStatus(batch.id, 'FIRING' as BatchStatus)}
												disabled={isLoading}
											>
												<Thermometer class="w-4 h-4 mr-1" />
												开始烧制
											</button>
										{/if}
										{#if batch.status === 'FIRING'}
											<button
												type="button"
												class="btn btn-success text-sm py-1.5 px-3"
												on:click={() => updateBatchStatus(batch.id, 'COMPLETED' as BatchStatus)}
												disabled={isLoading}
											>
												<CheckCircle class="w-4 h-4 mr-1" />
												完成烧制
											</button>
										{/if}
										{#if batch.status === 'PENDING'}
											<button
												type="button"
												class="btn btn-danger text-sm py-1.5 px-3"
												on:click={() => deleteBatch(batch.id)}
												disabled={isLoading}
											>
												<Trash2 class="w-4 h-4 mr-1" />
												删除批次
											</button>
										{/if}
										<button
											type="button"
											class="btn btn-outline text-sm py-1.5 px-3 ml-auto"
											on:click={() => (selectedBatchId = selectedBatchId === batch.id ? null : batch.id)}
										>
											{selectedBatchId === batch.id ? '收起详情' : '展开详情'}
											<ChevronRight class="w-4 h-4 ml-1 transition-transform {selectedBatchId === batch.id ? 'rotate-90' : ''}" />
										</button>
									</div>
								</div>
								
								<!-- Pieces in Batch -->
								{#if selectedBatchId === batch.id}
									<div class="card-body">
										{#if batch.pieces.length === 0}
											<Empty
												message="批次中暂无作品"
												description="拖拽左侧的作品到此处添加"
											/>
										{:else}
											<div class="space-y-3">
												{#each batch.pieces as piece}
													<div class="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
														{#if piece.photos && piece.photos.length > 0}
															<div class="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
																<img
																	src={piece.photos[0]}
																	alt={piece.title}
																	class="w-full h-full object-cover"
																/>
															</div>
														{:else}
															<div class="w-16 h-16 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
																<Package class="w-6 h-6 text-amber-600" />
															</div>
														{/if}
														<div class="flex-1 min-w-0">
															<p class="font-medium text-gray-900">{piece.title}</p>
															<p class="text-sm text-gray-500">{piece.studentName}</p>
															<div class="flex items-center gap-3 mt-1">
																{#if piece.glaze}
																	<div class="flex items-center gap-1">
																		<div
																			class="w-3 h-3 rounded-full"
																			style="background-color: {piece.glaze.color}"
																		></div>
																		<span class="text-xs text-gray-500">{piece.glaze.name}</span>
																	</div>
																{/if}
																<span class="text-xs text-orange-600">{piece.targetTemp}°C</span>
															</div>
														</div>
														{#if batch.status === 'PENDING' || batch.status === 'SCHEDULED'}
															<button
																type="button"
																class="p-2 hover:bg-red-100 rounded-lg transition-colors"
																on:click={() => removePieceFromBatch(piece.id, batch.id)}
																title="移出批次"
															>
																<X class="w-5 h-5 text-red-500" />
															</button>
														{/if}
													</div>
												{/each}
											</div>
										{/if}
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{:else}
		<!-- Notifications Tab -->
		<div class="card">
			<div class="card-header flex items-center justify-between">
				<h3 class="text-lg font-semibold text-gray-900">通知记录</h3>
				<span class="badge badge-info">
					{notifications.length} 条通知
				</span>
			</div>
			<div class="card-body">
				{#if notifications.length === 0}
					<Empty
						type="notifications"
						message="暂无通知"
						description="当有排窑、烧制完成等事件时会生成通知"
					/>
				{:else}
					<div class="space-y-3">
						{#each notifications as notification}
							<div
								class="flex items-start gap-4 p-4 rounded-lg transition-colors {!notification.readAt ? 'bg-amber-50' : 'bg-gray-50 hover:bg-gray-100'}"
								on:click={() => markNotificationAsRead(notification.id)}
							>
								<div class="w-10 h-10 rounded-full {getNotificationTypeIcon(notification.type)} flex items-center justify-center flex-shrink-0">
									<Bell class="w-5 h-5" />
								</div>
								<div class="flex-1 min-w-0">
									<div class="flex items-center gap-2">
										<span class="badge {notification.type === 'PICKUP_READY' ? 'badge-warning' : notification.type === 'FIRING_COMPLETED' ? 'badge-success' : 'badge-info'}">
											{getNotificationTypeLabel(notification.type)}
										</span>
										{#if !notification.readAt}
											<span class="w-2 h-2 bg-red-500 rounded-full"></span>
										{/if}
									</div>
									<p class="text-gray-700 mt-1">{notification.message}</p>
									<p class="text-xs text-gray-500 mt-1">
										收件人: {notification.recipient} · {formatDate(notification.createdAt)}
									</p>
								</div>
								{#if notification.sentAt}
									<span class="text-xs text-green-600 flex items-center gap-1 flex-shrink-0">
										<Send class="w-3 h-3" />
										已发送
									</span>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>
