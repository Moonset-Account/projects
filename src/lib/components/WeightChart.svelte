<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Chart, registerables } from 'chart.js';
	import type { WeightChartData as ChartDataType } from '$lib/types';

	export let chartData: ChartDataType | null = null;
	export let onPointClick: ((index: number, data: ChartDataType) => void) | undefined = undefined;

	let canvasElement: HTMLCanvasElement | undefined;
	let chartInstance: Chart | undefined;

	Chart.register(...registerables);

	function createChart() {
		if (!canvasElement || !chartData) return;

		if (chartInstance) {
			chartInstance.destroy();
		}

		const ctx = canvasElement.getContext('2d');
		if (!ctx) return;

		chartInstance = new Chart(ctx, {
			type: 'line',
			data: {
				labels: chartData.labels,
				datasets: chartData.datasets.map((ds) => ({
					label: ds.label,
					data: ds.data,
					borderColor: ds.borderColor,
					backgroundColor: ds.backgroundColor,
					pointRadius: ds.pointRadius,
					pointHoverRadius: ds.pointHoverRadius,
					pointBackgroundColor: ds.pointBackgroundColor,
					fill: true,
					tension: 0.3
				}))
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				interaction: {
					intersect: false,
					mode: 'index'
				},
				plugins: {
					legend: {
						display: true,
						position: 'top'
					},
					tooltip: {
						enabled: true,
						callbacks: {
							label: function (context) {
								const index = context.dataIndex;
								const abnormal = chartData?.abnormalPoints.find((p) => p.index === index);
								let label = `${context.dataset.label}: ${context.parsed.y}g`;
								if (abnormal) {
									label += ` (异常: ${abnormal.reason})`;
								}
								return label;
							}
						}
					}
				},
				scales: {
					x: {
						display: true,
						title: {
							display: true,
							text: '日期'
						},
						grid: {
							display: true
						}
					},
					y: {
						display: true,
						title: {
							display: true,
							text: '体重 (g)'
						},
						grid: {
							display: true
						},
						ticks: {
							callback: function (value) {
								return value + 'g';
							}
						}
					}
				},
				onClick: (event, elements) => {
					if (elements.length > 0 && chartData && onPointClick) {
						const index = elements[0].index;
						onPointClick(index, chartData);
					}
				}
			}
		});
	}

	onMount(() => {
		createChart();
	});

	$: if (chartData && canvasElement) {
		createChart();
	}

	onDestroy(() => {
		if (chartInstance) {
			chartInstance.destroy();
		}
	});
</script>

<div class="chart-container">
	<canvas bind:this={canvasElement}></canvas>
</div>
