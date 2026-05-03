<script lang="ts">
	import type { Glaze, TemperaturePoint, ArtPiece } from '@prisma/client';
	import { 
		Plus, Minus, X, Image as ImageIcon, AlertTriangle, 
		Thermometer, Save, Trash2, ArrowLeft
	} from 'lucide-svelte';
	import { createEventDispatcher } from 'svelte';
	
	export let artPiece: (ArtPiece & {
		glaze?: Glaze | null;
		temperaturePoints?: TemperaturePoint[];
	}) | null = null;
	export let glazes: Glaze[] = [];
	export let isEditing: boolean = false;
	
	export let title = '';
	export let studentName = '';
	export let description = '';
	export let glazeId = '';
	export let targetTemp = 1250;
	export let weight = '';
	export let width = '';
	export let height = '';
	export let depth = '';
	export let photos: string[] = [];
	export let newPhotoUrl = '';
	export let riskNotes = '';
	
	// Temperature points
	interface TempPointForm {
		timeMinutes: string;
		temperature: string;
		description: string;
	}
	export let tempPoints: TempPointForm[] = [
		{ timeMinutes: '0', temperature: '20', description: '室温' },
		{ timeMinutes: '120', temperature: '600', description: '预热阶段' },
		{ timeMinutes: '240', temperature: '1000', description: '氧化阶段' },
		{ timeMinutes: '360', temperature: '1250', description: '保温阶段' }
	];
	
	const dispatch = createEventDispatcher();
	
	$: if (artPiece) {
		title = artPiece.title;
		studentName = artPiece.studentName;
		description = artPiece.description || '';
		glazeId = artPiece.glazeId || '';
		targetTemp = artPiece.targetTemp;
		weight = artPiece.weight?.toString() || '';
		width = artPiece.width?.toString() || '';
		height = artPiece.height?.toString() || '';
		depth = artPiece.depth?.toString() || '';
		photos = artPiece.photos || [];
		riskNotes = artPiece.riskNotes || '';
		
		if (artPiece.temperaturePoints && artPiece.temperaturePoints.length > 0) {
			tempPoints = artPiece.temperaturePoints.map((p) => ({
				timeMinutes: p.timeMinutes.toString(),
				temperature: p.temperature.toString(),
				description: p.description || ''
			}));
		}
	}
	
	function addPhoto() {
		if (newPhotoUrl.trim()) {
			photos = [...photos, newPhotoUrl.trim()];
			newPhotoUrl = '';
		}
	}
	
	function removePhoto(index: number) {
		photos = photos.filter((_, i) => i !== index);
	}
	
	function addTempPoint() {
		tempPoints = [...tempPoints, { timeMinutes: '', temperature: '', description: '' }];
	}
	
	function removeTempPoint(index: number) {
		if (tempPoints.length > 1) {
			tempPoints = tempPoints.filter((_, i) => i !== index);
		}
	}
	
	function handleSubmit(e: Event) {
		e.preventDefault();
		
		const formData = {
			title,
			studentName,
			description: description || null,
			glazeId: glazeId || null,
			targetTemp,
			weight: weight ? parseFloat(weight) : null,
			width: width ? parseFloat(width) : null,
			height: height ? parseFloat(height) : null,
			depth: depth ? parseFloat(depth) : null,
			photos,
			riskNotes: riskNotes || null,
			temperaturePoints: tempPoints
				.filter((p) => p.timeMinutes && p.temperature)
				.map((p) => ({
					timeMinutes: parseInt(p.timeMinutes),
					temperature: parseFloat(p.temperature),
					description: p.description || null
				}))
		};
		
		dispatch('submit', { formData, isEditing, artPiece });
	}
	
	function handleCancel() {
		dispatch('cancel');
	}
</script>

<form on:submit={handleSubmit} class="space-y-6">
	<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
		<!-- Left Column -->
		<div class="space-y-6">
			<!-- Basic Info -->
			<div class="card">
				<div class="card-header">
					<h3 class="text-lg font-semibold text-gray-900">基本信息</h3>
				</div>
				<div class="card-body space-y-4">
					<div class="input-group">
						<label class="label">
							作品名称 <span class="text-red-500">*</span>
						</label>
						<input
							type="text"
							class="input"
							bind:value={title}
							placeholder="例如：手工茶杯套装"
							required
						/>
					</div>
					
					<div class="input-group">
						<label class="label">
							学员姓名 <span class="text-red-500">*</span>
						</label>
						<input
							type="text"
							class="input"
							bind:value={studentName}
							placeholder="请输入学员姓名"
							required
						/>
					</div>
					
					<div class="input-group">
						<label class="label">作品描述</label>
						<textarea
							class="textarea"
							bind:value={description}
							placeholder="描述作品的特点、制作过程等..."
							rows={3}
						></textarea>
					</div>
				</div>
			</div>
			
			<!-- Glaze and Temperature -->
			<div class="card">
				<div class="card-header">
					<h3 class="text-lg font-semibold text-gray-900">釉色与温度</h3>
				</div>
				<div class="card-body space-y-4">
					<div class="input-group">
						<label class="label">釉色选择</label>
						<select class="select" bind:value={glazeId}>
							<option value="">-- 请选择釉色 --</option>
							{#each glazes as glaze}
								<option value={glaze.id}>
									{glaze.name} ({glaze.temperature}°C)
								</option>
							{/each}
						</select>
					</div>
					
					<div class="input-group">
						<label class="label">
							目标温度 (°C) <span class="text-red-500">*</span>
						</label>
						<input
							type="number"
							class="input"
							bind:value={targetTemp}
							min={800}
							max={1400}
							step={10}
							required
						/>
					</div>
				</div>
			</div>
			
			<!-- Dimensions -->
			<div class="card">
				<div class="card-header">
					<h3 class="text-lg font-semibold text-gray-900">尺寸与重量</h3>
				</div>
				<div class="card-body">
					<div class="grid grid-cols-2 gap-4">
						<div class="input-group">
							<label class="label">重量 (kg)</label>
							<input
								type="number"
								class="input"
								bind:value={weight}
								min={0}
								step={0.1}
								placeholder="例如：1.5"
							/>
						</div>
						<div class="input-group">
							<label class="label">宽度 (cm)</label>
							<input
								type="number"
								class="input"
								bind:value={width}
								min={0}
								step={0.5}
								placeholder="例如：10"
							/>
						</div>
						<div class="input-group">
							<label class="label">高度 (cm)</label>
							<input
								type="number"
								class="input"
								bind:value={height}
								min={0}
								step={0.5}
								placeholder="例如：8"
							/>
						</div>
						<div class="input-group">
							<label class="label">深度 (cm)</label>
							<input
								type="number"
								class="input"
								bind:value={depth}
								min={0}
								step={0.5}
								placeholder="例如：10"
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
		
		<!-- Right Column -->
		<div class="space-y-6">
			<!-- Photos -->
			<div class="card">
				<div class="card-header flex items-center justify-between">
					<h3 class="text-lg font-semibold text-gray-900">作品照片</h3>
				</div>
				<div class="card-body">
					<!-- Add Photo Input -->
					<div class="flex gap-2 mb-4">
						<input
							type="url"
							class="input flex-1"
							bind:value={newPhotoUrl}
							placeholder="输入图片URL..."
							on:keydown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									addPhoto();
								}
							}}
						/>
						<button
							type="button"
							class="btn btn-secondary"
							on:click={addPhoto}
							disabled={!newPhotoUrl.trim()}
						>
							<Plus class="w-4 h-4" />
						</button>
					</div>
					
					<!-- Photo Grid -->
					{#if photos.length > 0}
						<div class="grid grid-cols-3 gap-3">
							{#each photos as photo, index}
								<div class="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden">
									<img
										src={photo}
										alt="作品照片 {index + 1}"
										class="w-full h-full object-cover"
										onerror="this.parentElement.innerHTML='<div class=\'flex items-center justify-center h-full text-gray-400 text-sm\'>加载失败</div>'"
									/>
									<button
										type="button"
										class="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
										on:click={() => removePhoto(index)}
									>
										<X class="w-3 h-3" />
									</button>
								</div>
							{/each}
						</div>
					{:else}
						<div class="flex flex-col items-center justify-center py-8 text-gray-400">
							<ImageIcon class="w-12 h-12 mb-2" />
							<p class="text-sm">暂无照片，请添加图片URL</p>
						</div>
					{/if}
				</div>
			</div>
			
			<!-- Temperature Curve Points -->
			<div class="card">
				<div class="card-header flex items-center justify-between">
					<h3 class="text-lg font-semibold text-gray-900">温度曲线</h3>
					<button
						type="button"
						class="btn btn-secondary text-sm"
						on:click={addTempPoint}
					>
						<Plus class="w-4 h-4 mr-1" />
						添加阶段
					</button>
				</div>
				<div class="card-body">
					<div class="space-y-3 max-h-[300px] overflow-y-auto">
						{#each tempPoints as point, index}
							<div class="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
								<div class="flex-1 grid grid-cols-3 gap-2">
									<div class="input-group">
										<label class="label text-xs">时间 (分)</label>
										<input
											type="number"
											class="input text-sm py-1"
											bind:value={point.timeMinutes}
											min={0}
											placeholder="0"
										/>
									</div>
									<div class="input-group">
										<label class="label text-xs">温度 (°C)</label>
										<input
											type="number"
											class="input text-sm py-1"
											bind:value={point.temperature}
											min={0}
											max={1500}
											placeholder="20"
										/>
									</div>
									<div class="input-group">
										<label class="label text-xs">描述</label>
										<input
											type="text"
											class="input text-sm py-1"
											bind:value={point.description}
											placeholder="如：预热"
										/>
									</div>
								</div>
								{#if tempPoints.length > 1}
									<button
										type="button"
										class="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
										on:click={() => removeTempPoint(index)}
									>
										<Minus class="w-4 h-4" />
									</button>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			</div>
			
			<!-- Risk Notes -->
			<div class="card">
				<div class="card-header">
					<h3 class="text-lg font-semibold text-gray-900 flex items-center gap-2">
						<AlertTriangle class="w-5 h-5 text-yellow-600" />
						烧制风险提示
					</h3>
				</div>
				<div class="card-body">
					<textarea
						class="textarea"
						bind:value={riskNotes}
						placeholder="记录可能的风险因素，如：釉层较厚可能流釉、大件作品需注意受热均匀等..."
						rows={3}
					></textarea>
				</div>
			</div>
		</div>
	</div>
	
	<!-- Action Buttons -->
	<div class="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
		<button
			type="button"
			class="btn btn-outline"
			on:click={handleCancel}
		>
			<ArrowLeft class="w-4 h-4 mr-2" />
			取消
		</button>
		<button
			type="submit"
			class="btn btn-primary"
		>
			<Save class="w-4 h-4 mr-2" />
			{isEditing ? '保存修改' : '登记作品'}
		</button>
	</div>
</form>
