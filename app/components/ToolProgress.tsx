import { Tool, ToolStatus } from "@prisma/client";
import { cn, formatLifePercentage, getProgressColor, getProgressGlow, getToolStatusBg, getToolStatusColor, getToolTypeLabel } from "~/lib/utils";

interface ToolProgressProps {
  tool: Tool & { machine?: { name: string; code: string } };
  isRunning?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ToolProgress({ tool, isRunning, onClick, className }: ToolProgressProps) {
  const percentage = formatLifePercentage(
    Number(tool.usedLifeHours),
    Number(tool.totalLifeHours)
  );
  const remainingHours = Number(tool.totalLifeHours) - Number(tool.usedLifeHours);
  const isCritical = percentage >= 90;
  const isWarning = percentage >= 70 && percentage < 90;

  return (
    <div
      onClick={onClick}
      className={cn(
        "industrial-card p-4 transition-all duration-300",
        onClick && "cursor-pointer hover:border-industrial-accent/50",
        isCritical && "border-industrial-danger/50 glow-danger",
        isWarning && !isCritical && "border-industrial-warning/50 glow-warning",
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-white font-medium">{tool.name}</h4>
            {isRunning && (
              <span className="flex items-center gap-1 text-xs bg-industrial-success/20 text-industrial-success px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-industrial-success animate-pulse"></span>
                运行中
              </span>
            )}
          </div>
          <p className="text-industrial-textMuted text-xs mt-0.5">
            {tool.code} · {getToolTypeLabel(tool.type)}
            {tool.machine && ` · ${tool.machine.name}`}
          </p>
        </div>
        <span className={cn(
          "px-2 py-1 rounded text-xs font-medium border",
          getToolStatusBg(tool.status),
          getToolStatusColor(tool.status)
        )}>
          {getStatusLabel(tool.status)}
        </span>
      </div>

      <div className="mb-2">
        <div className="flex items-center justify-between text-sm mb-1.5">
          <span className="text-industrial-textMuted">已使用</span>
          <span className={cn("font-mono font-bold", getToolStatusColor(tool.status))}>
            {percentage}%
          </span>
        </div>
        <div className="progress-bar">
          <div
            className={cn(
              "h-full transition-all duration-500 rounded-full",
              getProgressColor(percentage),
              isRunning && "animate-pulse"
            )}
            style={{ width: `${Math.min(100, percentage)}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-industrial-textMuted">
        <div>
          已用: <span className="text-white font-mono">{Number(tool.usedLifeHours).toFixed(1)}h</span>
          {" / "}
          <span className="text-white font-mono">{Number(tool.totalLifeHours).toFixed(1)}h</span>
        </div>
        <div className={cn(
          remainingHours < 20 ? "text-industrial-danger" : 
          remainingHours < 50 ? "text-industrial-warning" : "text-industrial-success"
        )}>
          剩余: <span className="font-mono font-medium">{Math.max(0, remainingHours).toFixed(1)}h</span>
        </div>
      </div>
    </div>
  );
}

function getStatusLabel(status: ToolStatus): string {
  switch (status) {
    case ToolStatus.NORMAL:
      return "正常";
    case ToolStatus.WARNING:
      return "预警";
    case ToolStatus.CRITICAL:
      return "临界";
    case ToolStatus.CHANGED:
      return "已更换";
    default:
      return status;
  }
}
