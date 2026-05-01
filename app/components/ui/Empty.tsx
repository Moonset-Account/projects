import { cn } from "~/lib/utils";

interface EmptyProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function Empty({ icon, title, description, action, className }: EmptyProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-12 px-6 text-center",
      className
    )}>
      <div className="mb-4 text-industrial-textMuted">
        {icon || (
          <svg className="w-16 h-16 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h3 className="text-lg font-medium text-white mb-2">{title}</h3>
      {description && (
        <p className="text-industrial-textMuted text-sm mb-4 max-w-sm">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function EmptyMachines() {
  return (
    <Empty
      title="暂无机床数据"
      description="系统中尚未配置任何机床设备，请联系管理员添加设备。"
    />
  );
}

export function EmptyTools() {
  return (
    <Empty
      title="暂无刀具数据"
      description="当前没有已安装的刀具记录。"
    />
  );
}

export function EmptyOperations() {
  return (
    <Empty
      title="暂无加工记录"
      description="当前没有正在进行或已完成的加工任务。"
    />
  );
}

export function EmptyAlerts() {
  return (
    <Empty
      title="暂无预警"
      description="所有设备运行正常，没有待处理的预警信息。"
      icon={
        <div className="w-16 h-16 rounded-full bg-industrial-success/20 flex items-center justify-center">
          <svg className="w-8 h-8 text-industrial-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      }
    />
  );
}

export function EmptyChangeRecords() {
  return (
    <Empty
      title="暂无更换记录"
      description="尚未记录任何刀具更换操作。"
    />
  );
}
