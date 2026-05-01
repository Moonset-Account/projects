import type { ShipmentStatus, CustomerStage, IntentLevel } from "@prisma/client";
import { SHIPMENT_STATUS_CONFIG, CUSTOMER_STAGE_CONFIG, INTENT_LEVEL_CONFIG } from "~/utils";

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus;
  showIcon?: boolean;
}

export function ShipmentStatusBadge({ status, showIcon = true }: ShipmentStatusBadgeProps) {
  const config = SHIPMENT_STATUS_CONFIG[status];
  return (
    <span className={`${config.color} gap-1.5`}>
      {showIcon && <span>{config.icon}</span>}
      {config.label}
    </span>
  );
}

interface CustomerStageBadgeProps {
  stage: CustomerStage;
}

export function CustomerStageBadge({ stage }: CustomerStageBadgeProps) {
  const config = CUSTOMER_STAGE_CONFIG[stage];
  return <span className={config.color}>{config.label}</span>;
}

interface IntentLevelBadgeProps {
  level: IntentLevel;
}

export function IntentLevelBadge({ level }: IntentLevelBadgeProps) {
  const config = INTENT_LEVEL_CONFIG[level];
  return <span className={config.color}>{config.label}</span>;
}

interface PriorityBadgeProps {
  priority: string;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config: Record<string, { label: string; color: string }> = {
    HIGH: { label: "高优先级", color: "badge-danger" },
    MEDIUM: { label: "中优先级", color: "badge-warning" },
    LOW: { label: "低优先级", color: "badge-gray" },
  };
  const c = config[priority] || config.MEDIUM;
  return <span className={c.color}>{c.label}</span>;
}
