<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import type { Rabbit } from '$lib/types';

	export let isOpen: boolean = false;
	export let rabbits: Rabbit[] = [];

	let dispatch = createEventDispatcher();

	let selectedRabbitId: string = '';
	let recordDate: string = new Date().toISOString().split('T')[0];
	let batchEntries: { rabbitId: string; weight: string; recordDate: string }[] = [];

	function addEntry() {
		if (!selectedRabbitId || !recordDate) return;

		const rabbit = rabbits.find((r) => r.id === selectedRabbitId);
		if (!rabbit) return;

		batchEntries = [
			...batchEntries,
			{
				rabbitId: selectedRabbitId,
				weight: '',
				recordDate
			}
		];
	}

	function removeEntry(index: number) {
		batchEntries = batchEntries.filter((_, i) => i !== index);
	}

	function updateEntry(index: number, field: 'weight' | 'recordDate', value: string) {
		batchEntries[index] = {
			...batchEntries[index],
			[field]: value
		};
	}

	function handleSubmit() {
		const validEntries = batchEntries.filter((e) => e.weight && e.recordDate);
		if (validEntries.length === 0) {
			return;
		}

		dispatch('submit', { entries: validEntries });
		closeModal();
	}

	function closeModal() {
		dispatch('close');
		batchEntries = [];
		selectedRabbitId = '';
		recordDate = new Date().toISOString().split('T')[0];
	}

	function getRabbitName(rabbitId: string): string {
		const rabbit = rabbits.find((r) => r.id === rabbitId);
		return rabbit ? `${rabbit.name} (${rabbit.identifier})` : '未知';
	}
</script>

{#if isOpen}
	<div class="modal-overlay" on:click={closeModal}>
		<div class="modal" on:click|stopPropagation>
			<div class="modal-header">
				<h2>批量录入体重记录</h2>
				<button class="modal-close" on:click={closeModal}>&times;</button>
			</div>
			<div class="modal-body">
				<div class="flex gap-4 mb-4">
					<div class="form-group flex-1">
						<label class="form-label">选择兔子</label>
						<select class="form-select" bind:value={selectedRabbitId}>
							<option value="">-- 请选择 --</option>
							{#each rabbits as rabbit}
								<option value={rabbit.id}>{rabbit.name} ({rabbit.identifier})</option>
							{/each}
						</select>
					</div>
					<div class="form-group flex-1">
						<label class="form-label">记录日期</label>
						<input type="date" class="form-input" bind:value={recordDate} />
					</div>
					<div class="form-group flex items-end">
						<button class="btn btn-primary" on:click={addEntry} disabled={!selectedRabbitId || !recordDate}>
							添加
						</button>
					</div>
				</div>

				{#if batchEntries.length > 0}
					<div class="table-container">
						<table class="table">
							<thead>
								<tr>
									<th>兔子</th>
									<th>日期</th>
									<th>体重 (g)</th>
									<th>操作</th>
								</tr>
							</thead>
							<tbody>
								{#each batchEntries as entry, index}
									<tr>
										<td>{getRabbitName(entry.rabbitId)}</td>
										<td>
											<input
												type="date"
												class="form-input"
												value={entry.recordDate}
												on:input={(e) => updateEntry(index, 'recordDate', (e.target as HTMLInputElement).value)}
											/>
										</td>
										<td>
											<input
												type="number"
												class="form-input"
												placeholder="输入体重"
												value={entry.weight}
												on:input={(e) => updateEntry(index, 'weight', (e.target as HTMLInputElement).value)}
											/>
										</td>
										<td>
											<button class="btn btn-danger btn-sm" on:click={() => removeEntry(index)}>
												删除
											</button>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{:else}
					<div class="empty-state" style="padding: 32px;">
						<p class="text-secondary">请添加要录入的记录</p>
					</div>
				{/if}
			</div>
			<div class="modal-footer">
				<button class="btn btn-secondary" on:click={closeModal}>取消</button>
				<button
					class="btn btn-primary"
					on:click={handleSubmit}
					disabled={batchEntries.length === 0}
				>
					确认录入
				</button>
			</div>
		</div>
	</div>
{/if}
