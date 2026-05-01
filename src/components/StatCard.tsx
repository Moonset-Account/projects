import { Component, JSX } from "solid-js";
import { getChangeColor, getChangeIcon } from "~/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: JSX.Element;
  iconBg?: string;
  change?: number;
  changePercent?: number;
  isPositiveGood?: boolean;
  trend?: "up" | "down" | "neutral";
  subtitle?: string;
  className?: string;
}

export const StatCard: Component<StatCardProps> = (props) => {
  return (
    <div class={`stat-card ${props.className || ""}`}>
      <div class="flex items-start justify-between">
        <div>
          <p class="text-sm font-medium text-gray-500">{props.title}</p>
          <div class="mt-1 flex items-baseline gap-1">
            <h3 class="text-2xl font-bold text-gray-900">{props.value}</h3>
            {props.unit && <span class="text-sm text-gray-500">{props.unit}</span>}
          </div>
          {(props.change !== undefined || props.subtitle) && (
            <div class="mt-2 flex items-center gap-2">
              {props.change !== undefined && (
                <span class={`inline-flex items-center text-sm font-medium ${getChangeColor(props.change, props.isPositiveGood)}`}>
                  {getChangeIcon(props.change, props.isPositiveGood)}
                  {Math.abs(props.change)}
                  {props.changePercent !== undefined && (
                    <span class="ml-1">({props.changePercent > 0 ? "+" : ""}{props.changePercent}%)</span>
                  )}
                </span>
              )}
              {props.subtitle && (
                <span class="text-sm text-gray-500">{props.subtitle}</span>
              )}
            </div>
          )}
        </div>
        {props.icon && (
          <div class={`stat-card-icon ${props.iconBg || "bg-primary-100 text-primary-600"}`}>
            {props.icon}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProgressCard: Component<{
  title: string;
  current: number;
  total: number;
  unit?: string;
  showPercent?: boolean;
  color?: string;
}> = (props) => {
  const percent = () => Math.round((props.current / props.total) * 100);
  const colorClass = () => {
    if (props.color) return props.color;
    const p = percent();
    if (p >= 80) return "bg-green-500";
    if (p >= 50) return "bg-primary-500";
    if (p >= 25) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div class="stat-card">
      <div class="flex items-center justify-between mb-2">
        <p class="text-sm font-medium text-gray-500">{props.title}</p>
        <span class="text-sm font-medium text-gray-900">
          {props.current}/{props.total}
          {props.unit && <span class="text-gray-500"> {props.unit}</span>}
          {props.showPercent && <span class="text-gray-500"> ({percent()}%)</span>}
        </span>
      </div>
      <div class="progress-bar">
        <div class={`progress-fill ${colorClass()}`} style={{ width: `${percent()}%` }} />
      </div>
    </div>
  );
};

export const StatGrid: Component<{ children: JSX.Element; className?: string }> = (props) => (
  <div class={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${props.className || ""}`}>
    {props.children}
  </div>
);
