import { cn } from "~/lib/utils";

interface StatusCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "primary" | "success" | "warning" | "danger";
  className?: string;
}

export function StatusCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = "primary",
  className,
}: StatusCardProps) {
  const colorClasses = {
    primary: "text-industrial-accent",
    success: "text-industrial-success",
    warning: "text-industrial-warning",
    danger: "text-industrial-danger",
  };

  const bgColorClasses = {
    primary: "bg-industrial-accent/10",
    success: "bg-industrial-success/10",
    warning: "bg-industrial-warning/10",
    danger: "bg-industrial-danger/10",
  };

  return (
    <div className={cn("industrial-card p-5", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-industrial-textMuted text-sm mb-1">{title}</p>
          <p className={cn("text-3xl font-bold", colorClasses[color])}>
            {value}
          </p>
          {subtitle && (
            <p className="text-industrial-textMuted text-xs mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-xs",
              trend.isPositive ? "text-industrial-success" : "text-industrial-danger"
            )}>
              <svg
                className={cn("w-3 h-3", !trend.isPositive && "rotate-180")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              <span>{trend.value > 0 ? "+" : ""}{trend.value}%</span>
              <span className="text-industrial-textMuted">vs 上周</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn("p-3 rounded-lg", bgColorClasses[color])}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

interface MachineStatusCardProps {
  name: string;
  code: string;
  status: "running" | "standby" | "maintenance" | "offline";
  toolCount: number;
  activeTool?: string;
  uptime?: string;
}

export function MachineStatusCard({
  name,
  code,
  status,
  toolCount,
  activeTool,
  uptime,
}: MachineStatusCardProps) {
  const statusConfig = {
    running: {
      label: "运行中",
      color: "text-industrial-success",
      bg: "bg-industrial-success/20",
      dot: "bg-industrial-success",
    },
    standby: {
      label: "待机",
      color: "text-industrial-warning",
      bg: "bg-industrial-warning/20",
      dot: "bg-industrial-warning",
    },
    maintenance: {
      label: "维护中",
      color: "text-industrial-accent",
      bg: "bg-industrial-accent/20",
      dot: "bg-industrial-accent",
    },
    offline: {
      label: "离线",
      color: "text-industrial-textMuted",
      bg: "bg-industrial-textMuted/10",
      dot: "bg-industrial-textMuted",
    },
  };

  const config = statusConfig[status];

  return (
    <div className={cn(
      "industrial-card p-4 transition-all duration-200 hover:border-industrial-accent/50 cursor-pointer",
      status === "running" && "border-l-4 border-industrial-success",
      status === "maintenance" && "border-l-4 border-industrial-accent",
      status === "offline" && "opacity-70"
    )}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="text-white font-medium">{name}</h4>
          <p className="text-industrial-textMuted text-xs">{code}</p>
        </div>
        <span className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
          config.bg,
          config.color
        )}>
          <span className={cn("w-1.5 h-1.5 rounded-full", config.dot, status === "running" && "animate-pulse")}></span>
          {config.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-industrial-darker/50 rounded p-2">
          <div className="text-industrial-textMuted text-xs mb-0.5">刀具数量</div>
          <div className="text-white font-medium">{toolCount} 把</div>
        </div>
        {uptime && (
          <div className="bg-industrial-darker/50 rounded p-2">
            <div className="text-industrial-textMuted text-xs mb-0.5">今日运行</div>
            <div className="text-white font-medium">{uptime}</div>
          </div>
        )}
      </div>

      {activeTool && (
        <div className="mt-3 pt-3 border-t border-industrial-border">
          <div className="text-industrial-textMuted text-xs mb-1">当前使用</div>
          <div className="text-white text-sm truncate">{activeTool}</div>
        </div>
      )}
    </div>
  );
}
