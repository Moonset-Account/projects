import { useEffect, useState } from "react";
import { Operation, Machine, Tool } from "@prisma/client";
import { cn, formatDuration, getToolTypeLabel } from "~/lib/utils";

interface RealTimeTimerProps {
  operation: Operation & { machine: Machine; tool: Tool };
  className?: string;
}

export function RealTimeTimer({ operation, className }: RealTimeTimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const startTime = new Date(operation.startTime).getTime();
    
    const updateElapsed = () => {
      const now = Date.now();
      const elapsed = Math.floor((now - startTime) / 1000);
      setElapsedSeconds(elapsed);
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);

    return () => clearInterval(interval);
  }, [operation.startTime]);

  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  const formatNumber = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className={cn(
      "industrial-card p-5 border-l-4 border-industrial-success",
      className
    )}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-industrial-success animate-pulse"></div>
            <span className="text-industrial-success text-xs font-medium uppercase tracking-wider">
              正在加工
            </span>
          </div>
          <h4 className="text-white font-medium text-lg">{operation.machine.name}</h4>
          <p className="text-industrial-textMuted text-sm">{operation.machine.code}</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-industrial-textMuted mb-1">工件编号</div>
          <div className="text-white font-mono font-medium">
            {operation.workpieceId || "-"}
          </div>
        </div>
      </div>

      <div className="bg-industrial-darker rounded-lg p-4 mb-4">
        <div className="text-center">
          <div className="text-xs text-industrial-textMuted mb-2 uppercase tracking-wider">
            已运行时间
          </div>
          <div className="digital-clock text-industrial-success text-4xl font-bold">
            {formatNumber(hours)}<span className="text-industrial-textMuted">:</span>
            {formatNumber(minutes)}<span className="text-industrial-textMuted">:</span>
            {formatNumber(seconds)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-industrial-darker/50 rounded-lg p-3">
          <div className="text-xs text-industrial-textMuted mb-1">使用刀具</div>
          <div className="text-white text-sm font-medium">{operation.tool.name}</div>
          <div className="text-xs text-industrial-textMuted">
            {operation.tool.code} · {getToolTypeLabel(operation.tool.type)}
          </div>
        </div>
        <div className="bg-industrial-darker/50 rounded-lg p-3">
          <div className="text-xs text-industrial-textMuted mb-1">计划时长</div>
          <div className="text-white text-sm font-medium">
            {formatDuration(Number(operation.durationMinutes))}
          </div>
          {operation.notes && (
            <div className="text-xs text-industrial-textMuted mt-1 truncate">
              {operation.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface TimerOverviewProps {
  runningCount: number;
  totalMachines: number;
}

export function TimerOverview({ runningCount, totalMachines }: TimerOverviewProps) {
  return (
    <div className="industrial-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-medium text-lg mb-1">实时加工状态</h3>
          <p className="text-industrial-textMuted text-sm">
            {runningCount} 台设备正在运行
          </p>
        </div>
        <div className="text-right">
          <div className="text-4xl font-bold text-industrial-success">
            {runningCount}<span className="text-xl text-industrial-textMuted">/{totalMachines}</span>
          </div>
          <div className="text-xs text-industrial-textMuted mt-1">
            运行率 {((runningCount / Math.max(1, totalMachines)) * 100).toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
}
