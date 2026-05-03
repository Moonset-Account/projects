<script lang="ts">
	import type { PageData } from './$types';
	import type { ArtPiece, Glaze, TemperaturePoint } from '@prisma/client';
	import { 
		Package, Plus, Filter, Search, Trash2, Edit, X,
		Clock, CheckCircle, Inbox, AlertTriangle
	} from 'lucide-svelte';
	import { goto, invalidate } from '$app/navigation';
	import { page } from '$app/stores';
	import ArtPieceCard from '$lib/components/ArtPieceCard.svelte';
	import ArtPieceForm from '$lib/components/ArtPieceForm.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Loading from '$lib/components/Loading.svelte';
	
	export let data: PageData;
	
	let artPieces = $state<typeof data.artPieces>([]);
	let glazes = $state<typeof data.glazes>([]);
	let stats = $state<typeof data.stats>(data.stats);
	
	let isLoading = $state(false);
	let showForm = $state(false);
	let editingPiece = $state<(ArtPiece & { glaze?: Glaze | null; temperaturePoints?: TemperaturePoint[] }) | null>(null);
	let searchTerm = $state('');
	let statusFilter = $state<string>('all');
	let error = $state<string | null>(null);
	
	$effect(() => {
		artPieces = data.artPieces;
		glazes = data.glazes;
		stats = data.stats;
	});
	
	$: filteredPieces = artPieces.filter((piece) => {
		const matchesSearch = !searchTerm || 
			piece.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			piece.studentName.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === 'all' || piece.status === statusFilter;
		return matchesSearch && matchesStatus;
	});
	
	async function handleFormSubmit(e: CustomEvent) {
		const { formData, isEditing: editing, artPiece: existingPiece } = e.detail;
		
		isLoading = true;
		error = null;
		
		try {
			let response;
			
			if (editing && existingPiece) {
				response = await fetch(`/api/art-pieces/${existingPiece.id}`, {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(formData)
				});
			} else {
				response = await fetch('/api/art-pieces', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(formData)
				});
			}
			
			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error || '操作失败');
			}
			
			// Refresh data
			await invalidate('load');
			
			showForm = false;
			editingPiece = null;
		} catch (err) {
			error = err instanceof Error ? err.message : '操作失败';
		} finally {
			isLoading = false;
		}
	}
	
	async function handleDelete(piece: ArtPiece) {
		if (!confirm(`确定要删除作品《${piece.title}》吗？`)) return;
		
		isLoading = true;
		error = null;
		
		try {
			const response = await fetch(`/api/art-pieces/${piece.id}`, {
				method: 'DELETE'
			});
			
			if (!response.ok) {
				throw new Error('删除失败');
			}
			
			await invalidate('load');
		} catch (err) {
			error = err instanceof Error ? err.message : '删除失败';
		} finally {
			isLoading = false;
		}
	}
	
	function handleEdit(piece: typeof artPieces[0]) {
		editingPiece = piece;
		showForm = true;
	}
	
	function handleCancel() {
		showForm = false;
		editingPiece = null;
	}
	
	function getStatusLabel(status: string) {
		const labels: Record<string, string> = {
			PENDING: '待排窑',
			IN_BATCH: '已排窑',
			FIRING: '烧制中',
			COMPLETED: '已完成',
			DELIVERED: '已交付',
			CANCELLED: '已取消'
		};
		return labels[status] || status;
	}
	
	function getStatusBadgeClass(status: string) {
		const classes: Record<string, string> = {
			PENDING: 'badge-warning',
			IN_BATCH: 'badge-primary',
			FIRING: 'badge-info',
			COMPLETED: 'badge-success',
			DELIVERED: 'badge-default',
			CANCELLED: 'badge-danger'
		};
		return classes[status] || 'badge-default';
	}
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold text-gray-900">作品管理</h1>
			<p class="text-gray-600 mt-1">登记作品信息、设置烧制参数</p>
		</div>
		<button
			type="button"
			class="btn btn-primary"
			on:click={() => {
				editingPiece = null;
				showForm = true;
			}}
			disabled={isLoading}
		>
			<Plus class="w-4 h-4 mr-2" />
			登记新作品
		</button>
	</div>
	
	<!-- Stats Cards -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
					<Package class="w-6 h-6 text-amber-700" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.total}</p>
					<p class="text-sm text-gray-500">作品总数</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
					<Clock class="w-6 h-6 text-yellow-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.pending}</p>
					<p class="text-sm text-gray-500">待排窑</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
					<Inbox class="w-6 h-6 text-blue-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.inBatch}</p>
					<p class="text-sm text-gray-500">已排窑</p>
				</div>
			</div>
		</div>
		
		<div class="card">
			<div class="card-body flex items-center gap-4">
				<div class="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
					<CheckCircle class="w-6 h-6 text-green-600" />
				</div>
				<div>
					<p class="text-2xl font-bold text-gray-900">{stats.completed}</p>
					<p class="text-sm text-gray-500">已完成</p>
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
	
	<!-- Form Modal -->
	{#if showForm}
		<div class="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
			<div class="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8 animate-fade-in">
				<div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl flex items-center justify-between">
					<h2 class="text-xl font-bold text-gray-900">
						{editingPiece ? '编辑作品' : '登记新作品'}
					</h2>
					<button
						type="button"
						class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
						on:click={handleCancel}
					>
						<X class="w-5 h-5 text-gray-500" />
					</button>
				</div>
				<div class="p-6">
					{#if isLoading}
						<Loading />
					{:else}
						<ArtPieceForm
							artPiece={editingPiece}
							glazes={glazes}
							isEditing={!!editingPiece}
							on:submit={handleFormSubmit}
							on:cancel={handleCancel}
						/>
					{/if}
				</div>
			</div>
		</div>
	{/if}
	
	<!-- Filters -->
	<div class="card">
		<div class="card-body">
			<div class="flex flex-col md:flex-row gap-4">
				<div class="flex-1 relative">
					<Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
					<input
						type="text"
						class="input pl-10"
						bind:value={searchTerm}
						placeholder="搜索作品名称或学员姓名..."
					/>
				</div>
				<select
					class="select md:w-48"
					bind:value={statusFilter}
				>
					<option value="all">全部状态</option>
					<option value="PENDING">待排窑</option>
					<option value="IN_BATCH">已排窑</option>
					<option value="FIRING">烧制中</option>
					<option value="COMPLETED">已完成</option>
					<option value="DELIVERED">已交付</option>
				</select>
			</div>
		</div>
	</div>
	
	<!-- Art Pieces List -->
	{#if isLoading && !showForm}
		<Loading />
	{:else if filteredPieces.length === 0}
		<Empty
			type="works"
			message={searchTerm || statusFilter !== 'all' ? '没有找到匹配的作品' : '暂无作品'}
			description={searchTerm || statusFilter !== 'all' 
				? '请尝试调整搜索条件或筛选器' 
				: '点击"登记新作品"开始添加'}
		/>
	{:else}
		<div class="space-y-4">
			<p class="text-sm text-gray-500">
				共找到 {filteredPieces.length} 件作品
			</p>
			
			{#each filteredPieces as piece}
				<ArtPieceCard
					artPiece={piece}
					onEdit={() => handleEdit(piece)}
					onDelete={() => handleDelete(piece)}
				/>
			{/each}
		</div>
	{/if}
</div>
