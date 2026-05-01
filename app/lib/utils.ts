import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ToolStatus, MachineStatus, AlertSeverity, AlertType, ToolType, OperationStatus, ChangeReason } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours > 0) {
    return `${hours}小时${mins > 0 ? ` ${mins}分钟` : ""}`;
  }
  return `${mins}分钟`;
}

export function formatLifePercentage(used: number, total: number): number {
  return Math.round((used / total) * 100);
}

export function getRemainingLife(used: number, total: number): number {
  return Math.max(0, total - used);
}

export function getToolStatusColor(status: ToolStatus): string {
  switch (status) {
    case ToolStatus.NORMAL:
      return "text-industrial-success";
    case ToolStatus.WARNING:
      return "text-industrial-warning";
    case ToolStatus.CRITICAL:
      return "text-industrial-danger";
    case ToolStatus.CHANGED:
      return "text-industrial-textMuted";
    default:
      return "text-industrial-text";
  }
}

export function getToolStatusBg(status: ToolStatus): string {
  switch (status) {
    case ToolStatus.NORMAL:
      return "bg-industrial-success/20 border-industrial-success/50";
    case ToolStatus.WARNING:
      return "bg-industrial-warning/20 border-industrial-warning/50";
    case ToolStatus.CRITICAL:
      return "bg-industrial-danger/20 border-industrial-danger/50";
    case ToolStatus.CHANGED:
      return "bg-industrial-textMuted/10 border-industrial-textMuted/30";
    default:
      return "bg-industrial-card border-industrial-border";
  }
}

export function getProgressColor(percentage: number): string {
  if (percentage >= 90) return "bg-industrial-danger";
  if (percentage >= 70) return "bg-industrial-warning";
  return "bg-industrial-success";
}

export function getProgressGlow(percentage: number): string {
  if (percentage >= 90) return "glow-danger";
  if (percentage >= 70) return "glow-warning";
  return "glow-success";
}

export function getMachineStatusColor(status: MachineStatus): string {
  switch (status) {
    case MachineStatus.RUNNING:
      return "text-industrial-success";
    case MachineStatus.STANDBY:
      return "text-industrial-warning";
    case MachineStatus.MAINTENANCE:
      return "text-industrial-accent";
    case MachineStatus.OFFLINE:
      return "text-industrial-textMuted";
    default:
      return "text-industrial-text";
  }
}

export function getMachineStatusBg(status: MachineStatus): string {
  switch (status) {
    case MachineStatus.RUNNING:
      return "bg-industrial-success/20";
    case MachineStatus.STANDBY:
      return "bg-industrial-warning/20";
    case MachineStatus.MAINTENANCE:
      return "bg-industrial-accent/20";
    case MachineStatus.OFFLINE:
      return "bg-industrial-textMuted/10";
    default:
      return "bg-industrial-card";
  }
}

export function getMachineStatusLabel(status: MachineStatus): string {
  switch (status) {
    case MachineStatus.RUNNING:
      return "运行中";
    case MachineStatus.STANDBY:
      return "待机";
    case MachineStatus.MAINTENANCE:
      return "维护中";
    case MachineStatus.OFFLINE:
      return "离线";
    default:
      return status;
  }
}

export function getSeverityColor(severity: AlertSeverity): string {
  switch (severity) {
    case AlertSeverity.LOW:
      return "text-industrial-textMuted";
    case AlertSeverity.MEDIUM:
      return "text-industrial-warning";
    case AlertSeverity.HIGH:
      return "text-industrial-danger";
    case AlertSeverity.CRITICAL:
      return "text-red-500";
    default:
      return "text-industrial-text";
  }
}

export function getSeverityBg(severity: AlertSeverity): string {
  switch (severity) {
    case AlertSeverity.LOW:
      return "bg-industrial-textMuted/10";
    case AlertSeverity.MEDIUM:
      return "bg-industrial-warning/20";
    case AlertSeverity.HIGH:
      return "bg-industrial-danger/20";
    case AlertSeverity.CRITICAL:
      return "bg-red-500/30";
    default:
      return "bg-industrial-card";
  }
}

export function getSeverityLabel(severity: AlertSeverity): string {
  switch (severity) {
    case AlertSeverity.LOW:
      return "低";
    case AlertSeverity.MEDIUM:
      return "中";
    case AlertSeverity.HIGH:
      return "高";
    case AlertSeverity.CRITICAL:
      return "紧急";
    default:
      return severity;
  }
}

export function getAlertTypeLabel(type: AlertType): string {
  switch (type) {
    case AlertType.TOOL_LIFE_WARNING:
      return "寿命预警";
    case AlertType.TOOL_LIFE_CRITICAL:
      return "寿命临界";
    case AlertType.MACHINE_DOWNTIME:
      return "设备停机";
    case AlertType.SPARE_PART_LOW:
      return "库存不足";
    default:
      return type;
  }
}

export function getToolTypeLabel(type: ToolType): string {
  switch (type) {
    case ToolType.MILLING:
      return "铣刀";
    case ToolType.TURNING:
      return "车刀";
    case ToolType.DRILLING:
      return "钻头";
    case ToolType.GRINDING:
      return "砂轮";
    default:
      return type;
  }
}

export function getOperationStatusLabel(status: OperationStatus): string {
  switch (status) {
    case OperationStatus.RUNNING:
      return "进行中";
    case OperationStatus.COMPLETED:
      return "已完成";
    case OperationStatus.PAUSED:
      return "暂停";
    case OperationStatus.CANCELLED:
      return "已取消";
    default:
      return status;
  }
}

export function getChangeReasonLabel(reason: ChangeReason): string {
  switch (reason) {
    case ChangeReason.NORMAL_WEAR:
      return "正常磨损";
    case ChangeReason.PREMATURE_FAILURE:
      return "过早失效";
    case ChangeReason.SCHEDULED_MAINTENANCE:
      return "计划维护";
    case ChangeReason.QUALITY_ISSUE:
      return "质量问题";
    default:
      return reason;
  }
}
