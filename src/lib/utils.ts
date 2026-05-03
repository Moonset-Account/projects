export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function parseTags(tagsString: string): string[] {
  if (!tagsString) return [];
  return tagsString.split(",").map((tag) => tag.trim()).filter(Boolean);
}

export function serializeTags(tags: string[]): string {
  return tags.join(",");
}

export function getEnrollmentStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    ACTIVE: "在读中",
    COMPLETED: "已完成",
    DROPPED: "已退学",
    RENEWAL_PENDING: "待续班",
  };
  return statusMap[status] || status;
}

export function getEnrollmentStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    ACTIVE: "tag-success",
    COMPLETED: "tag-primary",
    DROPPED: "tag-gray",
    RENEWAL_PENDING: "tag-warning",
  };
  return colorMap[status] || "tag-gray";
}

export function getSkillLabel(skill: string): string {
  const labelMap: Record<string, string> = {
    creativity: "创造力",
    technique: "技法",
    expression: "表现力",
    colorSense: "色彩感",
    composition: "构图",
    attention: "专注力",
  };
  return labelMap[skill] || skill;
}

export function getAverageScore(scores: {
  creativity: number;
  technique: number;
  expression: number;
  colorSense: number;
  composition: number;
  attention: number;
}): number {
  const values = Object.values(scores);
  const sum = values.reduce((acc, val) => acc + val, 0);
  return Math.round(sum / values.length);
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
