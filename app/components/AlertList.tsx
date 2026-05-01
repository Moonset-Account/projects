import { Alert } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { cn, getAlertTypeLabel, getSeverityBg, getSeverityColor, getSeverityLabel } from "~/lib/utils";

interface AlertListProps {
  alerts: Alert[];
  maxItems?: number;
  className?: string;
}

export function AlertList({ alerts, maxItems = 10, className }: AlertListProps) {
  const displayAlerts = alerts.slice(0, maxItems);

  if (displayAlerts.length === 0) {
    return (
      <div className={cn("industrial-card p-6", className)}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-medium text-lg">预警列表</h3>
          <span className="text-xs text-industrial-textMuted">0 条预警</span>
        </div>
        <div className="flex flex-col items-center justify-center py-8">
          <div className="w-16 h-16 rounded-full bg-industrial-success/20 flex items-center justify-center mb-3">
            <svg className="w-8 h-8 text-industrial-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-industrial-textMuted text-sm">所有设备运行正常</p>
        </div>
      </div>
    );
  }

  const criticalCount = alerts.filter(a => a.severity === "CRITICAL").length;
  const highCount = alerts.filter(a => a.severity === "HIGH").length;

  return (
    <div className={cn("industrial-card overflow-hidden", className)}>
      <div className="px-5 py-4 border-b border-industrial-border">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium text-lg flex items-center gap-2">
            预警列表
            {(criticalCount > 0 || highCount > 0) && (
              <span className="flex items-center gap-2">
                {criticalCount > 0 && (
                  <span className="px-2 py-0.5 bg-red-500/30 text-red-400 rounded text-xs font-medium animate-pulse">
                    {criticalCount} 紧急
                  </span>
                )}
                {highCount > 0 && (
                  <span className="px-2 py-0.5 bg-industrial-danger/30 text-industrial-danger rounded text-xs font-medium">
                    {highCount} 高
                  </span>
                )}
              </span>
            )}
          </h3>
          <span className="text-xs text-industrial-textMuted">
            {alerts.length} 条待处理
          </span>
        </div>
      </div>

      <div className="divide-y divide-industrial-border max-h-96 overflow-y-auto">
        {displayAlerts.map((alert) => (
          <AlertItem key={alert.id} alert={alert} />
        ))}
      </div>

      {alerts.length > maxItems && (
        <div className="px-5 py-3 border-t border-industrial-border bg-industrial-darker/50">
          <p className="text-industrial-textMuted text-xs text-center">
            还有 {alerts.length - maxItems} 条预警...
          </p>
        </div>
      )}
    </div>
  );
}

interface AlertItemProps {
  alert: Alert;
}

function AlertItem({ alert }: AlertItemProps) {
  const isCritical = alert.severity === "CRITICAL";

  return (
    <div className={cn(
      "px-5 py-4 hover:bg-industrial-cardHover/50 transition-colors",
      isCritical && "bg-red-500/5"
    )}>
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
          getSeverityBg(alert.severity),
          isCritical && "animate-pulse"
        )}>
          <AlertIcon type={alert.type} severity={alert.severity} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={cn("text-xs font-medium", getSeverityColor(alert.severity))}>
                {getSeverityLabel(alert.severity)}
              </span>
              <span className="text-industrial-textMuted text-xs">
                {getAlertTypeLabel(alert.type)}
              </span>
            </div>
            <span className="text-industrial-textMuted text-xs whitespace-nowrap">
              {formatDistanceToNow(new Date(alert.createdAt), {
                addSuffix: true,
                locale: zhCN,
              })}
            </span>
          </div>

          <p className={cn(
            "text-sm mt-1",
            isCritical ? "text-white font-medium" : "text-industrial-text"
          )}>
            {alert.message}
          </p>
        </div>
      </div>
    </div>
  );
}

function AlertIcon({ type, severity }: { type: string; severity: string }) {
  const colorClass = getSeverityColor(severity as any);

  if (type.includes("TOOL")) {
    return (
      <svg className={cn("w-4 h-4", colorClass)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    );
  }

  if (type.includes("MACHINE")) {
    return (
      <svg className={cn("w-4 h-4", colorClass)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }

  return (
    <svg className={cn("w-4 h-4", colorClass)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}
