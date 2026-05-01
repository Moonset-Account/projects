import { Component, createMemo, createEffect, onMount, onCleanup } from 'solid-js';
import { Chart, registerables, TooltipItem } from 'chart.js';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

Chart.register(...registerables);

interface ChartDataset {
  label: string;
  data: { x: string | number | Date; y: number }[];
  borderColor: string;
  backgroundColor?: string;
  fill?: boolean;
  tension?: number;
  pointRadius?: number;
  pointHoverRadius?: number;
  borderWidth?: number;
  hidden?: boolean;
}

interface ThresholdLine {
  value: number;
  label: string;
  color: string;
  type: 'min' | 'max';
}

interface TimeSeriesChartProps {
  datasets: ChartDataset[];
  title?: string;
  yAxisLabel?: string;
  xAxisLabel?: string;
  thresholds?: ThresholdLine[];
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  onPointClick?: (dataset: ChartDataset, index: number) => void;
  loading?: boolean;
  error?: string;
}

const CHART_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#06b6d4',
  '#8b5cf6',
  '#ec4899',
  '#6366f1',
];

export const TimeSeriesChart: Component<TimeSeriesChartProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined;
  let chartInstance: Chart | undefined;

  const chartData = createMemo(() => {
    return {
      datasets: props.datasets.map((ds, idx) => ({
        ...ds,
        borderColor: ds.borderColor || CHART_COLORS[idx % CHART_COLORS.length],
        backgroundColor: ds.backgroundColor || `${ds.borderColor || CHART_COLORS[idx % CHART_COLORS.length]}20`,
        fill: ds.fill ?? false,
        tension: ds.tension ?? 0.4,
        pointRadius: ds.pointRadius ?? 2,
        pointHoverRadius: ds.pointHoverRadius ?? 5,
        borderWidth: ds.borderWidth ?? 2,
        hidden: ds.hidden ?? false,
      })),
    };
  });

  const createChart = () => {
    if (!canvasRef) return;

    const ctx = canvasRef.getContext('2d');
    if (!ctx) return;

    chartInstance = new Chart(ctx, {
      type: 'line',
      data: chartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          title: {
            display: !!props.title,
            text: props.title || '',
            font: {
              size: 14,
              weight: '600',
            },
            padding: {
              top: 10,
              bottom: 20,
            },
          },
          legend: {
            display: props.showLegend ?? true,
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 20,
              font: {
                size: 12,
              },
            },
          },
          tooltip: {
            backgroundColor: 'rgba(30, 41, 59, 0.95)',
            padding: 12,
            titleFont: {
              size: 13,
              weight: '600',
            },
            bodyFont: {
              size: 12,
            },
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
              title: (items: TooltipItem<'line'>[]) => {
                if (items.length === 0) return '';
                const xValue = items[0].parsed.x;
                if (typeof xValue === 'number') {
                  return format(new Date(xValue), 'yyyy-MM-dd HH:mm', { locale: zhCN });
                }
                return String(xValue);
              },
              label: (item: TooltipItem<'line'>) => {
                const dataset = props.datasets[item.datasetIndex];
                const value = item.parsed.y;
                return `${dataset.label}: ${value.toFixed(2)}`;
              },
            },
          },
        },
        scales: {
          x: {
            type: 'time',
            time: {
              displayFormats: {
                hour: 'HH:mm',
                day: 'MM-dd',
                week: 'MM-dd',
                month: 'yyyy-MM',
              },
              tooltipFormat: 'yyyy-MM-dd HH:mm',
            },
            title: {
              display: !!props.xAxisLabel,
              text: props.xAxisLabel || '',
              font: {
                size: 12,
                weight: '500',
              },
            },
            grid: {
              display: props.showGrid ?? true,
              color: 'rgba(226, 232, 240, 0.5)',
            },
            ticks: {
              color: '#94a3b8',
              font: {
                size: 11,
              },
              maxTicksLimit: 8,
            },
          },
          y: {
            title: {
              display: !!props.yAxisLabel,
              text: props.yAxisLabel || '',
              font: {
                size: 12,
                weight: '500',
              },
            },
            grid: {
              display: props.showGrid ?? true,
              color: 'rgba(226, 232, 240, 0.5)',
            },
            ticks: {
              color: '#94a3b8',
              font: {
                size: 11,
              },
            },
          },
        },
        onClick: (_event, elements) => {
          if (props.onPointClick && elements.length > 0) {
            const element = elements[0];
            props.onPointClick(props.datasets[element.datasetIndex], element.index);
          }
        },
      },
    });
  };

  const updateThresholds = () => {
    if (!chartInstance || !props.thresholds || props.thresholds.length === 0) return;

    const existingPlugins = chartInstance.options.plugins?.annotation;
    if (existingPlugins) {
      // @ts-ignore - annotation plugin
      chartInstance.options.plugins.annotation = undefined;
    }

    const annotations: Record<string, any> = {};
    props.thresholds.forEach((threshold, idx) => {
      annotations[`threshold-${idx}`] = {
        type: 'line',
        yMin: threshold.value,
        yMax: threshold.value,
        borderColor: threshold.color,
        borderWidth: 2,
        borderDash: [5, 5],
        label: {
          display: true,
          content: `${threshold.label}: ${threshold.value}`,
          position: 'start',
          backgroundColor: threshold.color,
          color: 'white',
          font: {
            size: 10,
          },
          padding: 4,
          borderRadius: 4,
        },
      };
    });

    // @ts-ignore - annotation plugin
    chartInstance.options.plugins.annotation = {
      annotations,
    };

    chartInstance.update();
  };

  onMount(() => {
    createChart();
  });

  onCleanup(() => {
    if (chartInstance) {
      chartInstance.destroy();
    }
  });

  createEffect(() => {
    if (chartInstance) {
      chartInstance.data = chartData();
      chartInstance.update();
    }
  });

  createEffect(() => {
    updateThresholds();
  });

  if (props.loading) {
    return (
      <div class="chart-container" style={{ height: `${props.height || 300}px` }}>
        <div style="display: flex; align-items: center; justify-content: center; height: 100%;">
          <div class="loading-spinner"></div>
          <span style="margin-left: 0.75rem; color: var(--text-muted);">加载图表数据...</span>
        </div>
      </div>
    );
  }

  if (props.error) {
    return (
      <div class="chart-container" style={{ height: `${props.height || 300}px` }}>
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--danger-color);">
          <span style="font-size: 2rem; margin-bottom: 0.5rem;">⚠️</span>
          <span>{props.error}</span>
        </div>
      </div>
    );
  }

  if (props.datasets.length === 0 || props.datasets.every(ds => ds.data.length === 0)) {
    return (
      <div class="chart-container" style={{ height: `${props.height || 300}px` }}>
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
          <span style="font-size: 2rem; margin-bottom: 0.5rem;">📊</span>
          <span style="color: var(--text-muted);">暂无图表数据</span>
        </div>
      </div>
    );
  }

  return (
    <div class="chart-container" style={{ height: `${props.height || 300}px` }}>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export const createChartDataset = (
  label: string,
  data: { timestamp: Date; value: number }[],
  options?: Partial<ChartDataset>
): ChartDataset => {
  return {
    label,
    data: data.map(d => ({ x: d.timestamp, y: d.value })),
    borderColor: options?.borderColor || CHART_COLORS[Math.floor(Math.random() * CHART_COLORS.length)],
    ...options,
  };
};

export const getParameterColor = (parameterType: string): string => {
  const colorMap: Record<string, string> = {
    PH: '#3b82f6',
    CHLORINE: '#10b981',
    TEMPERATURE: '#f59e0b',
    TURBIDITY: '#ef4444',
    TDS: '#06b6d4',
    ORP: '#8b5cf6',
  };
  return colorMap[parameterType] || '#6366f1';
};

export const getParameterLabel = (parameterType: string): string => {
  const labelMap: Record<string, string> = {
    PH: 'pH值',
    CHLORINE: '余氯',
    TEMPERATURE: '水温',
    TURBIDITY: '浊度',
    TDS: '总溶解固体',
    ORP: '氧化还原电位',
  };
  return labelMap[parameterType] || parameterType;
};

export const getParameterUnit = (parameterType: string): string => {
  const unitMap: Record<string, string> = {
    PH: 'pH',
    CHLORINE: 'mg/L',
    TEMPERATURE: '°C',
    TURBIDITY: 'NTU',
    TDS: 'mg/L',
    ORP: 'mV',
  };
  return unitMap[parameterType] || '';
};
