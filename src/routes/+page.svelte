<div class="page-container">
	{#if loading}
		<Loading message="加载中..." />
	{:else if error}
		<Error title="加载失败" description={error} action="重试" onAction={loadData} />
	{:else if specs.length === 0}
		<Empty title="暂无产品规格" description="请先添加产品规格" icon="🍎" />
	{:else}
		<div class="content-grid">
			<section class="section spec-section">
				<h2 class="section-title">选择产品规格</h2>
				<div class="spec-grid">
					{#each specs as spec}
						<button
							class="spec-button"
							class:active={selectedSpec?.id === spec.id}
							on:click={() => selectSpec(spec)}
						>
							<span class="spec-name">{spec.name}</span>
							<span class="spec-price">¥{spec.pricePerKg.toFixed(2)}/kg</span>
						</button>
					{/each}
				</div>
			</section>

			<section class="section weight-section">
				<h2 class="section-title">实时重量</h2>
				<div class="weight-display">
					<div class="weight-value">{weight.toFixed(3)}</div>
					<div class="weight-unit">kg</div>
				</div>
				<div class="weight-controls">
					<button class="control-btn minus" on:click={() => adjustWeight(-0.5)}>-0.5</button>
					<button class="control-btn minus" on:click={() => adjustWeight(-0.1)}>-0.1</button>
					<button class="control-btn minus" on:click={() => adjustWeight(-0.05)}>-0.05</button>
					<button class="control-btn zero" on:click={resetWeight}>清零</button>
					<button class="control-btn plus" on:click={() => adjustWeight(0.05)}>+0.05</button>
					<button class="control-btn plus" on:click={() => adjustWeight(0.1)}>+0.1</button>
					<button class="control-btn plus" on:click={() => adjustWeight(0.5)}>+0.5</button>
				</div>
			</section>

			<section class="section price-section">
				<div class="price-summary">
					<div class="price-item">
						<span class="price-label">单价</span>
						<span class="price-value">¥{selectedSpec ? selectedSpec.pricePerKg.toFixed(2) : '0.00'}/kg</span>
					</div>
					<div class="price-item">
						<span class="price-label">重量</span>
						<span class="price-value">{weight.toFixed(3)} kg</span>
					</div>
					<div class="price-item total">
						<span class="price-label">总价</span>
						<span class="price-value total-value">¥{totalPrice.toFixed(2)}</span>
					</div>
				</div>
			</section>

			<section class="section preview-section">
				<h2 class="section-title">标签预览</h2>
				{#if selectedSpec && weight > 0}
					<div class="label-preview">
						<div class="label-header">
							<span class="label-title">产地直发</span>
							<span class="label-date">{new Date().toLocaleDateString('zh-CN')}</span>
						</div>
						<div class="label-spec">{selectedSpec.name}</div>
						<div class="label-weight">重量: {weight.toFixed(3)} kg</div>
						<div class="label-price">单价: ¥{selectedSpec.pricePerKg.toFixed(2)}/kg</div>
						<div class="label-total">总价: ¥{totalPrice.toFixed(2)}</div>
						<div class="label-footer">
							<span>箱号: {nextBoxNumber}</span>
							<span>时间: {new Date().toLocaleTimeString('zh-CN')}</span>
						</div>
					</div>
				{:else}
					<div class="label-placeholder">
						<p>请选择产品规格并输入重量</p>
					</div>
				{/if}
			</section>

			<div class="action-buttons">
				<button
					class="action-btn print-btn"
					disabled={!selectedSpec || weight <= 0 || submitting}
					on:click={handlePrint}
				>
					{#if submitting}
						<span>提交中...</span>
					{:else}
						<span>🖨️ 打印并出单</span>
					{/if}
				</button>
			</div>
		</div>

		{#if showSuccess}
			<div class="toast success">
				<span>✅ 订单创建成功！</span>
			</div>
		{/if}
	{/if}
</div>

<style>
	.page-container {
		max-width: 1200px;
		margin: 0 auto;
	}

	.content-grid {
		display: grid;
		gap: 1rem;
	}

	@media (min-width: 768px) {
		.content-grid {
			grid-template-columns: 1fr 1fr;
			gap: 1.5rem;
		}

		.spec-section,
		.preview-section {
			grid-column: 1 / -1;
		}

		.action-buttons {
			grid-column: 1 / -1;
		}
	}

	.section {
		background: white;
		border-radius: 0.75rem;
		padding: 1rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.section-title {
		font-size: 1rem;
		font-weight: 600;
		color: #374151;
		margin-bottom: 0.75rem;
	}

	.spec-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.75rem;
	}

	@media (min-width: 640px) {
		.spec-grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}

	@media (min-width: 1024px) {
		.spec-grid {
			grid-template-columns: repeat(5, 1fr);
		}
	}

	.spec-button {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		border: 2px solid #e5e7eb;
		border-radius: 0.75rem;
		background: white;
		cursor: pointer;
		transition: all 0.2s;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		min-height: 80px;
	}

	.spec-button:hover {
		border-color: #059669;
		background: #ecfdf5;
	}

	.spec-button:active {
		transform: scale(0.98);
	}

	.spec-button.active {
		border-color: #059669;
		background: #059669;
		color: white;
	}

	.spec-name {
		font-size: 1rem;
		font-weight: 600;
		text-align: center;
		margin-bottom: 0.25rem;
	}

	.spec-price {
		font-size: 0.875rem;
		opacity: 0.8;
	}

	.weight-section {
		display: flex;
		flex-direction: column;
	}

	.weight-display {
		display: flex;
		align-items: baseline;
		justify-content: center;
		padding: 1.5rem;
		background: #f9fafb;
		border-radius: 0.5rem;
		margin-bottom: 1rem;
	}

	.weight-value {
		font-size: 3rem;
		font-weight: 700;
		color: #059669;
		font-family: 'Courier New', monospace;
	}

	.weight-unit {
		font-size: 1.25rem;
		color: #6b7280;
		margin-left: 0.5rem;
	}

	.weight-controls {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
	}

	.control-btn {
		padding: 0.75rem 0.5rem;
		font-size: 0.875rem;
		font-weight: 600;
		border: none;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: all 0.15s;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}

	.control-btn:active {
		transform: scale(0.95);
	}

	.control-btn.minus {
		background: #fef2f2;
		color: #dc2626;
	}

	.control-btn.minus:hover {
		background: #fee2e2;
	}

	.control-btn.plus {
		background: #ecfdf5;
		color: #059669;
	}

	.control-btn.plus:hover {
		background: #d1fae5;
	}

	.control-btn.zero {
		background: #fef3c7;
		color: #d97706;
	}

	.control-btn.zero:hover {
		background: #fde68a;
	}

	.price-summary {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.price-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 0;
		border-bottom: 1px solid #f3f4f6;
	}

	.price-item:last-child {
		border-bottom: none;
	}

	.price-item.total {
		padding-top: 0.75rem;
	}

	.price-label {
		font-size: 1rem;
		color: #6b7280;
	}

	.price-value {
		font-size: 1.125rem;
		font-weight: 600;
		color: #374151;
	}

	.total-value {
		font-size: 1.5rem;
		color: #059669;
	}

	.label-preview {
		background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
		border: 2px dashed #d97706;
		border-radius: 0.5rem;
		padding: 1rem;
		font-family: 'Courier New', monospace;
	}

	.label-header {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
		font-size: 0.75rem;
		color: #92400e;
	}

	.label-title {
		font-weight: 700;
	}

	.label-spec {
		font-size: 1.25rem;
		font-weight: 700;
		color: #78350f;
		margin-bottom: 0.5rem;
	}

	.label-weight,
	.label-price {
		font-size: 0.875rem;
		color: #92400e;
		margin-bottom: 0.25rem;
	}

	.label-total {
		font-size: 1.125rem;
		font-weight: 700;
		color: #dc2626;
		margin: 0.5rem 0;
		padding: 0.5rem;
		background: white;
		border-radius: 0.25rem;
	}

	.label-footer {
		display: flex;
		justify-content: space-between;
		font-size: 0.75rem;
		color: #92400e;
		margin-top: 0.5rem;
	}

	.label-placeholder {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 150px;
		background: #f9fafb;
		border-radius: 0.5rem;
		color: #9ca3af;
	}

	.action-buttons {
		display: flex;
		gap: 1rem;
	}

	.action-btn {
		flex: 1;
		padding: 1rem 2rem;
		font-size: 1.125rem;
		font-weight: 600;
		border: none;
		border-radius: 0.75rem;
		cursor: pointer;
		transition: all 0.2s;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		min-height: 60px;
	}

	.action-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.print-btn {
		background: #059669;
		color: white;
	}

	.print-btn:hover:not(:disabled) {
		background: #047857;
	}

	.print-btn:active:not(:disabled) {
		transform: scale(0.98);
	}

	.toast {
		position: fixed;
		top: 80px;
		left: 50%;
		transform: translateX(-50%);
		padding: 1rem 2rem;
		border-radius: 0.5rem;
		font-size: 1rem;
		font-weight: 500;
		z-index: 1000;
		animation: slideDown 0.3s ease;
	}

	.toast.success {
		background: #059669;
		color: white;
	}

	@keyframes slideDown {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(-20px);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) translateY(0);
		}
	}
</style>

<script lang="ts">
	import { onMount } from 'svelte';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';
	import type { ProductSpec } from '@prisma/client';

	let loading = true;
	let error: string | null = null;
	let specs: ProductSpec[] = [];
	let selectedSpec: ProductSpec | null = null;
	let weight = 0;
	let submitting = false;
	let showSuccess = false;
	let nextBoxNumber = 1;

	$: totalPrice = selectedSpec ? weight * selectedSpec.pricePerKg : 0;

	async function loadData() {
		loading = true;
		error = null;
		try {
			const response = await fetch('/api/specs');
			if (!response.ok) {
				throw new Error('获取产品规格失败');
			}
			specs = await response.json();
			if (specs.length > 0 && !selectedSpec) {
				selectedSpec = specs[0];
			}
		} catch (e) {
			error = e instanceof Error ? e.message : '加载失败';
		} finally {
			loading = false;
		}
	}

	function selectSpec(spec: ProductSpec) {
		selectedSpec = spec;
		nextBoxNumber = Math.floor(Math.random() * 100) + 1;
	}

	function adjustWeight(amount: number) {
		weight = Math.max(0, weight + amount);
	}

	function resetWeight() {
		weight = 0;
	}

	async function handlePrint() {
		if (!selectedSpec || weight <= 0 || submitting) return;

		submitting = true;
		try {
			const response = await fetch('/api/orders', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					specId: selectedSpec.id,
					weight: weight,
					price: totalPrice
				})
			});

			if (!response.ok) {
				throw new Error('创建订单失败');
			}

			showSuccess = true;
			weight = 0;
			nextBoxNumber++;

			setTimeout(() => {
				showSuccess = false;
			}, 3000);
		} catch (e) {
			error = e instanceof Error ? e.message : '操作失败';
		} finally {
			submitting = false;
		}
	}

	onMount(() => {
		loadData();
	});
</script>
