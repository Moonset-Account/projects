<script lang="ts">
	import type { ArtPiece, Glaze, TemperaturePoint, PieceStatus } from '@prisma/client';
	import { 
		Package, User, Thermometer, Ruler, Weight, AlertTriangle, 
		Image as ImageIcon, ChevronRight, Pencil, Trash2, GripVertical
	} from 'lucide-svelte';
	import { onMount } from 'svelte';
	
	export let artPiece: ArtPiece & {
		glaze?: Glaze | null;
		temperaturePoints?: TemperaturePoint[];
	};
	export let isDraggable: boolean = false;
	export let isSelected: boolean = false;
	export let showActions: boolean = true;
	
	export let onEdit: (() => void) | null = null;
	export let onDelete: (() => void) | null = null;
	export let onDragStart: ((e: DragEvent) => void) | null = null;
	export let onClick: (() => void) | null = null;
	
	let expanded = false;
	
	const statusConfig: Record<PieceStatus, { label: string; class: string }> = {
		PENDING: { label: '待排窑', class: 'badge-warning' },
		IN_BATCH: { label: '已排窑', class: 'badge-primary' },
		FIRING: { label: '烧制中', class: 'badge-info' },
		COMPLETED: { label: '已完成', class: 'badge-success' },
		DELIVERED: { label: '已交付', class: 'badge-default' },
		CANCELLED: { label: '已取消', class: 'badge-danger' }
	};
	
	$: statusDisplay = statusConfig[artPiece.status];
</script>

<div
	class="card relative {isSelected ? 'ring-2 ring-amber-500' : ''} {isDraggable ? 'drag-item' : ''} hover:shadow-lg transition-shadow"
	draggable={isDraggable}
	on:dragstart|preventDefault={onDragStart}
	on:click={onClick}
>
	{#if isDraggable}
		<div class="absolute left-0 top-0 bottom-0 w-8 bg-amber-100 flex items-center justify-center cursor-move rounded-l-xl">
			<GripVertical class="w-4 h-4 text-amber-600" />
		</div>
	{/if}
	
	<div class="flex flex-col md:flex-row {isDraggable ? 'pl-10' : ''}">
		<!-- Image -->
		<div class="w-full md:w-48 h-48 md:h-auto relative bg-gray-100 flex-shrink-0">
			{#if artPiece.photos && artPiece.photos.length > 0}
				<img
					src={artPiece.photos[0]}
					alt={artPiece.title}
					class="w-full h-full object-cover"
					onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22><rect fill=%22%23F3F4F6%22 width=%22200%22 height=%22200%22/><text x=%22100%22 y=%22110%22 font-size=%2214%22 text-anchor=%22middle%22 fill=%22%239CA3AF%22>无图片</text></svg>'"
				/>
				{#if artPiece.photos.length > 1}
					<div class="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
						+{artPiece.photos.length - 1}
					</div>
				{/if}
			{:else}
				<div class="w-full h-full flex items-center justify-center">
					<ImageIcon class="w-12 h-12 text-gray-400" />
				</div>
			{/if}
		</div>
		
		<!-- Content -->
		<div class="flex-1 p-4">
			<div class="flex items-start justify-between mb-2">
				<div class="flex-1">
					<div class="flex items-center gap-2 mb-1">
						<h3 class="text-lg font-semibold text-gray-900">{artPiece.title}</h3>
						<span class="badge {statusDisplay.class}">{statusDisplay.label}</span>
					</div>
					<div class="flex items-center gap-1 text-sm text-gray-600">
						<User class="w-4 h-4" />
						<span>{artPiece.studentName}</span>
					</div>
				</div>
				
				{#if showActions}
					<div class="flex gap-1">
						{#if onEdit}
							<button
								type="button"
								class="p-2 hover:bg-amber-100 rounded-lg transition-colors"
								on:click|stopPropagation={(e) => onEdit?.()}
								title="编辑"
							>
								<Pencil class="w-4 h-4 text-gray-600" />
							</button>
						{/if}
						{#if onDelete}
							<button
								type="button"
								class="p-2 hover:bg-red-100 rounded-lg transition-colors"
								on:click|stopPropagation={(e) => onDelete?.()}
								title="删除"
							>
								<Trash2 class="w-4 h-4 text-red-600" />
							</button>
						{/if}
					</div>
				{/if}
			</div>
			
			<!-- Quick Info -->
			<div class="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
				{#if artPiece.glaze}
					<div class="flex items-center gap-1">
						<div
							class="w-4 h-4 rounded-full border border-gray-300"
							style="background-color: {artPiece.glaze.color}"
						></div>
						<span>{artPiece.glaze.name}</span>
					</div>
				{/if}
				
				<div class="flex items-center gap-1">
					<Thermometer class="w-4 h-4 text-orange-500" />
					<span>{artPiece.targetTemp}°C</span>
				</div>
				
				{#if artPiece.weight}
					<div class="flex items-center gap-1">
						<Weight class="w-4 h-4" />
						<span>{artPiece.weight} kg</span>
					</div>
				{/if}
				
				{#if artPiece.width && artPiece.height}
					<div class="flex items-center gap-1">
						<Ruler class="w-4 h-4" />
						<span>{artPiece.width} × {artPiece.height}{#if artPiece.depth} × {artPiece.depth}{/if} cm</span>
					</div>
				{/if}
			</div>
			
			<!-- Risk Notes -->
			{#if artPiece.riskNotes}
				<div class="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
					<AlertTriangle class="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
					<p class="text-sm text-yellow-800">{artPiece.riskNotes}</p>
				</div>
			{/if}
			
			<!-- Expand Button -->
			{#if artPiece.description || (artPiece.temperaturePoints && artPiece.temperaturePoints.length > 0)}
				<button
					type="button"
					class="mt-3 text-sm text-amber-700 hover:text-amber-800 flex items-center gap-1"
					on:click={() => (expanded = !expanded)}
				>
					{expanded ? '收起详情' : '查看详情'}
					<ChevronRight class="w-4 h-4 transition-transform {expanded ? 'rotate-90' : ''}" />
				</button>
				
				{#if expanded}
					<div class="mt-3 pt-3 border-t border-gray-200 animate-fade-in">
						{#if artPiece.description}
							<p class="text-sm text-gray-600 mb-3">{artPiece.description}</p>
						{/if}
						
						{#if artPiece.temperaturePoints && artPiece.temperaturePoints.length > 0}
							<div>
								<h4 class="text-sm font-medium text-gray-700 mb-2">温度曲线</h4>
								<div class="flex flex-wrap gap-2">
									{#each artPiece.temperaturePoints as point}
										<div class="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 rounded text-xs">
											<span class="text-gray-500">{point.timeMinutes}min</span>
											<span class="text-orange-600 font-medium">{point.temperature}°C</span>
											{#if point.description}
												<span class="text-gray-500">({point.description})</span>
											{/if}
										</div>
									{/each}
								</div>
							</div>
						{/if}
					</div>
				{/if}
			{/if}
		</div>
	</div>
</div>
