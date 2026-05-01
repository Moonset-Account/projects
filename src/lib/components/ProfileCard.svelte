<script lang="ts">
	import type { RabbitWithStats } from '$lib/types';

	export let rabbit: RabbitWithStats;

	function formatDate(date: Date | null): string {
		if (!date) return '未知';
		return new Date(date).toLocaleDateString('zh-CN');
	}

	function getAge(birthDate: Date | null): string {
		if (!birthDate) return '未知';
		const now = new Date();
		const birth = new Date(birthDate);
		const days = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
		
		if (days < 30) {
			return `${days} 天`;
		} else if (days < 365) {
			const months = Math.floor(days / 30);
			return `${months} 个月`;
		} else {
			const years = Math.floor(days / 365);
			const months = Math.floor((days % 365) / 30);
			return months > 0 ? `${years} 岁 ${months} 个月` : `${years} 岁`;
		}
	}

	function getWeightChangeColor(change: number | null): string {
		if (change === null) return 'text-secondary';
		if (change > 0) return 'text-green-600';
		if (change < 0) return 'text-red-600';
		return 'text-secondary';
	}

	function getWeightChangeText(change: number | null): string {
		if (change === null) return '-';
		if (change > 0) return `+${change}g`;
		if (change < 0) return `${change}g`;
		return '0g';
	}
</script>

<div class="profile-card">
	<div class="profile-avatar">🐰</div>
	<div class="profile-info">
		<h3>{rabbit.name} <span class="text-sm text-secondary">({rabbit.identifier})</span></h3>
		<div class="grid grid-2 gap-2 text-sm">
			<p><strong>品种：</strong>{rabbit.breed || '未知'}</p>
			<p><strong>性别：</strong>{rabbit.gender || '未知'}</p>
			<p><strong>年龄：</strong>{getAge(rabbit.birthDate)}</p>
			<p><strong>出生日期：</strong>{formatDate(rabbit.birthDate)}</p>
			<p><strong>分组：</strong><span class="badge badge-info">{rabbit.groupName}</span></p>
			<p><strong>当前体重：</strong>{rabbit.latestWeight ? `${rabbit.latestWeight}g` : '-'}</p>
			<p>
				<strong>体重变化：</strong>
				<span class={getWeightChangeColor(rabbit.weightChange)}>
					{getWeightChangeText(rabbit.weightChange)}
				</span>
			</p>
			<p><strong>记录数量：</strong>{rabbit.totalRecords} 条</p>
		</div>
		{#if rabbit.notes}
			<p class="text-sm text-secondary mt-2"><strong>备注：</strong>{rabbit.notes}</p>
		{/if}
	</div>
</div>

<style>
	.text-green-600 {
		color: #16a34a;
	}
	.text-red-600 {
		color: #dc2626;
	}
</style>
