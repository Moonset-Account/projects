import type { ShipmentStatus, CustomerStage, IntentLevel } from "@prisma/client";

export function formatCurrency(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return "-";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return `$${num.toFixed(2)}`;
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const SHIPMENT_STATUS_CONFIG: Record<ShipmentStatus, { label: string; color: string; icon: string }> = {
  PREPARING: { label: "准备中", color: "badge-gray", icon: "📦" },
  SHIPPED: { label: "已发货", color: "badge-primary", icon: "🚚" },
  IN_TRANSIT: { label: "运输中", color: "badge-warning", icon: "✈️" },
  CUSTOMS: { label: "清关中", color: "badge-primary", icon: "🛃" },
  DELIVERED: { label: "已签收", color: "badge-success", icon: "✅" },
  RETURNED: { label: "已退回", color: "badge-danger", icon: "↩️" },
};

export const CUSTOMER_STAGE_CONFIG: Record<CustomerStage, { label: string; color: string; order: number }> = {
  LEAD: { label: "潜在客户", color: "badge-gray", order: 0 },
  CONTACTED: { label: "已联系", color: "badge-primary", order: 1 },
  NEGOTIATION: { label: "洽谈中", color: "badge-warning", order: 2 },
  SAMPLE_SENT: { label: "样品已寄", color: "badge-primary", order: 3 },
  FOLLOWUP: { label: "跟进中", color: "badge-warning", order: 4 },
  CLOSED_WON: { label: "已成交", color: "badge-success", order: 5 },
  CLOSED_LOST: { label: "已流失", color: "badge-danger", order: 6 },
};

export const INTENT_LEVEL_CONFIG: Record<IntentLevel, { label: string; color: string }> = {
  LOW: { label: "低意向", color: "badge-gray" },
  MEDIUM: { label: "中意向", color: "badge-primary" },
  HIGH: { label: "高意向", color: "badge-warning" },
  VERY_HIGH: { label: "极高意向", color: "badge-success" },
};

export const STAGE_FUNNEL_ORDER: CustomerStage[] = [
  "LEAD",
  "CONTACTED",
  "NEGOTIATION",
  "SAMPLE_SENT",
  "FOLLOWUP",
  "CLOSED_WON",
];

export const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  HIGH: { label: "高", color: "badge-danger" },
  MEDIUM: { label: "中", color: "badge-warning" },
  LOW: { label: "低", color: "badge-gray" },
};

export function getDaysAhead(date: Date | string): number {
  const now = new Date();
  const target = new Date(date);
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
