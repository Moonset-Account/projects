<script lang="ts">
	export let value: string | number;
	export let label: string;
	export let icon: string = '';
	export let trend: 'up' | 'down' | 'neutral' | null = null;
	export let trendValue: string | number | null = null;
</script>

<div class="stat-card">
	{#if icon}
		<div class="stat-icon">{icon}</div>
	{/if}
	<div class="stat-value">{value}</div>
	<div class="stat-label">{label}</div>
	{#if trend !== null && trendValue !== null}
		<div class="stat-trend trend-{trend}">
			{#if trend === 'up'}
				↑
			{:else if trend === 'down'}
				↓
			{/if}
			{trendValue}
		</div>
	{/if}
</div>

<style>
	.stat-card {
		position: relative;
	}

	.stat-icon {
		position: absolute;
		top: 16px;
		right: 16px;
		font-size: 2rem;
		opacity: 0.2;
	}

	.stat-trend {
		position: absolute;
		bottom: 16px;
		right: 16px;
		font-size: 0.75rem;
		font-weight: 500;
	}

	.trend-up {
		color: #16a34a;
	}

	.trend-down {
		color: #dc2626;
	}

	.trend-neutral {
		color: #64748b;
	}
</style>
