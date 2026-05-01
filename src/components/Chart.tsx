import { Component, createEffect, onMount, on, createSignal } from "solid-js";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

interface ChartProps {
  type: "line" | "bar" | "doughnut" | "pie" | "polarArea" | "radar";
  data: any;
  options?: any;
  className?: string;
  height?: number;
}

export const ChartComponent: Component<ChartProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined;
  let chartInstance: Chart | undefined;

  const destroyChart = () => {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = undefined;
    }
  };

  const createChart = () => {
    if (!canvasRef) return;
    
    destroyChart();
    
    const ctx = canvasRef.getContext("2d");
    if (!ctx) return;

    chartInstance = new Chart(ctx, {
      type: props.type,
      data: props.data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: "bottom" as const,
            labels: {
              padding: 20,
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: "rgba(17, 24, 39, 0.9)",
            padding: 12,
            titleColor: "#fff",
            bodyColor: "#fff",
            borderColor: "rgba(255, 255, 255, 0.1)",
            borderWidth: 1,
            displayColors: true,
            callbacks: {
              label: function(context: any) {
                let label = context.dataset.label || "";
                if (label) {
                  label += ": ";
                }
                if (context.parsed.y !== null) {
                  label += context.parsed.y;
                }
                return label;
              },
            },
          },
        },
        scales: props.type === "line" || props.type === "bar"
          ? {
              x: {
                grid: {
                  display: false,
                },
                ticks: {
                  color: "#6b7280",
                },
              },
              y: {
                grid: {
                  color: "rgba(229, 231, 235, 0.5)",
                },
                ticks: {
                  color: "#6b7280",
                },
                beginAtZero: false,
              },
            }
          : undefined,
        interaction: {
          mode: "index" as const,
          intersect: false,
        },
        ...props.options,
      },
    });
  };

  onMount(() => {
    createChart();
  });

  createEffect(
    on(
      () => [props.type, props.data, props.options],
      () => {
        createChart();
      }
    )
  );

  createEffect(() => {
    return () => {
      destroyChart();
    };
  });

  return (
    <div class={`chart-container w-full ${props.className || ""}`} style={{ height: props.height ? `${props.height}px` : "300px" }}>
      <canvas ref={canvasRef} />
    </div>
  );
};

export const LineChart: Component<Omit<ChartProps, "type">> = (props) => (
  <ChartComponent type="line" {...props} />
);

export const BarChart: Component<Omit<ChartProps, "type">> = (props) => (
  <ChartComponent type="bar" {...props} />
);

export const DoughnutChart: Component<Omit<ChartProps, "type">> = (props) => (
  <ChartComponent type="doughnut" {...props} />
);
