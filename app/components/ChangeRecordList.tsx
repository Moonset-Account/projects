import { ToolChangeRecord, Tool, Machine } from "@prisma/client";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { cn, getChangeReasonLabel } from "~/lib/utils";

interface ChangeRecordListProps {
  records: (ToolChangeRecord & {
    tool: Tool & { machine: Machine };
  })[];
  maxItems?: number;
  className?: string;
}

export function ChangeRecordList({ records, maxItems = 10, className }: ChangeRecordListProps) {
  const displayRecords = records.slice(0, maxItems);

  if (displayRecords.length === 0) {
    return (
      <div className={cn("industrial-card p-6", className)}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-medium text-lg">刀具更换记录</h3>
          <span className="text-xs text-industrial-textMuted">0 条记录</span>
        </div>
        <div className="flex flex-col items-center justify-center py-8">
          <div className="w-16 h-16 rounded-full bg-industrial-textMuted/10 flex items-center justify-center mb-3">
            <svg className="w-8 h-8 text-industrial-textMuted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <p className="text-industrial-textMuted text-sm">暂无更换记录</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("industrial-card overflow-hidden", className)}>
      <div className="px-5 py-4 border-b border-industrial-border">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium text-lg">刀具更换记录</h3>
          <span className="text-xs text-industrial-textMuted">
            共 {records.length} 条记录
          </span>
        </div>
      </div>

      <div className="divide-y divide-industrial-border max-h-96 overflow-y-auto">
        {displayRecords.map((record) => (
          <ChangeRecordItem key={record.id} record={record} />
        ))}
      </div>

      {records.length > maxItems && (
        <div className="px-5 py-3 border-t border-industrial-border bg-industrial-darker/50">
          <p className="text-industrial-textMuted text-xs text-center">
            还有 {records.length - maxItems} 条记录...
          </p>
        </div>
      )}
    </div>
  );
}

interface ChangeRecordItemProps {
  record: ToolChangeRecord & {
    tool: Tool & { machine: Machine };
  };
}

function ChangeRecordItem({ record }: ChangeRecordItemProps) {
  const reasonConfig = {
    NORMAL_WEAR: { color: "text-industrial-success", bg: "bg-industrial-success/10" },
    PREMATURE_FAILURE: { color: "text-industrial-danger", bg: "bg-industrial-danger/10" },
    SCHEDULED_MAINTENANCE: { color: "text-industrial-accent", bg: "bg-industrial-accent/10" },
    QUALITY_ISSUE: { color: "text-industrial-warning", bg: "bg-industrial-warning/10" },
  };

  const config = reasonConfig[record.reason as keyof typeof reasonConfig] || {
    color: "text-industrial-text",
    bg: "bg-industrial-card",
  };

  return (
    <div className="px-5 py-4 hover:bg-industrial-cardHover/50 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-industrial-darker flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-industrial-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-white font-medium text-sm">{record.tool.machine.name}</h4>
              <span className={cn(
                "px-2 py-0.5 rounded text-xs font-medium",
                config.bg,
                config.color
              )}>
                {getChangeReasonLabel(record.reason)}
              </span>
            </div>
            
            <p className="text-industrial-textMuted text-sm">
              <span className="text-industrial-danger">{record.oldToolCode}</span>
              <span className="mx-1">→</span>
              <span className="text-industrial-success">{record.newToolCode}</span>
            </p>
            
            <p className="text-industrial-textMuted text-xs mt-1">
              操作员: <span className="text-white">{record.operator}</span>
              {record.notes && (
                <span className="ml-2">· {record.notes}</span>
              )}
            </p>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <p className="text-white text-sm font-mono">
            {format(new Date(record.createdAt), "MM-dd HH:mm", { locale: zhCN })}
          </p>
          <p className="text-industrial-textMuted text-xs">
            {format(new Date(record.createdAt), "yyyy年", { locale: zhCN })}
          </p>
        </div>
      </div>
    </div>
  );
}
