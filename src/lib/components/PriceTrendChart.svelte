<script lang="ts">
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';
	import type { PriceTrendData } from '$lib/types';

	export let data: PriceTrendData[];
	export let title: string = '价格走势';

	let chartContainer: HTMLCanvasElement;
	let chart: Chart;

	const platformColors: Record<string, string> = {
		'淘宝': '#FF4400',
		'京东': '#E4393C',
		'拼多多': '#E02E24',
		'孔夫子旧书网': '#1E88E5',
		'闲鱼': '#FFB800'
	};

	onMount(() => {
		const platforms = [...new Set(data.map((d) => d.platform))];
		const dates = [...new Set(data.map((d) => d.date))].sort();

		const datasets = platforms.map((platform) => {
			const platformData = data
				.filter((d) => d.platform === platform)
				.sort((a, b) => a.date.localeCompare(b.date));

			return {
				label: platform,
				data: dates.map(
					(date) => platformData.find((d) => d.date === date)?.price || null
				),
				borderColor: platformColors[platform] || `hsl(${Math.random() * 360}, 70%, 50%)`,
				backgroundColor: platformColors[platform] || `hsl(${Math.random() * 360}, 70%, 50%)`,
				borderWidth: 2,
				tension: 0.3,
				fill: false,
				pointRadius: 4,
				pointHoverRadius: 6
			};
		});

		const ctx = chartContainer.getContext('2d');
		if (!ctx) return;

		chart = new Chart(ctx, {
			type: 'line',
			data: {
				labels: dates,
				datasets
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					legend: {
						position: 'top',
						labels: {
							usePointStyle: true,
							padding: 16
						}
					},
					title: {
						display: true,
						text: title,
						font: {
							size: 14,
							weight: 'bold'
						},
						padding: {
							bottom: 16
						}
					},
					tooltip: {
						mode: 'index',
						intersect: false,
						callbacks: {
							label: (context) => {
								return `${context.dataset.label}: ¥${context.parsed.y?.toFixed(2)}`;
							}
						}
					}
				},
				scales: {
					y: {
						beginAtZero: false,
						ticks: {
							callback: (value) => `¥${value}`
						},
						grid: {
							color: 'rgba(0, 0, 0, 0.05)'
						}
					},
					x: {
						grid: {
							display: false
						}
					}
				},
				interaction: {
					mode: 'nearest',
					axis: 'x',
					intersect: false
				}
			}
		});
	});
</script>

<div class="chart-container">
	<canvas bind:this={chartContainer}></canvas>
</div>

<style>
	.chart-container {
		width: 100%;
		height: 300px;
		padding: 1rem;
	}
</style>
