import type { Platform, RiskLevel, CommentStatus } from "@prisma/client";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";

dayjs.extend(relativeTime);
dayjs.locale("zh-cn");

export { dayjs };

export const PLATFORM_LABELS: Record<Platform, string> = {
  DOUYIN: "抖音",
  KUAISHOU: "快手",
  XIAOHONGSHU: "小红书",
  WEIBO: "微博",
  BILIBILI: "B站",
  WECHAT: "微信",
};

export const PLATFORM_COLORS: Record<Platform, string> = {
  DOUYIN: "bg-gradient-to-r from-pink-500 to-purple-500",
  KUAISHOU: "bg-gradient-to-r from-orange-500 to-red-500",
  XIAOHONGSHU: "bg-gradient-to-r from-red-400 to-red-500",
  WEIBO: "bg-gradient-to-r from-red-500 to-orange-400",
  BILIBILI: "bg-gradient-to-r from-blue-500 to-cyan-400",
  WECHAT: "bg-gradient-to-r from-green-500 to-green-600",
};

export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  CRITICAL: "危急",
  HIGH: "高危",
  MEDIUM: "中危",
  LOW: "低危",
  INFO: "正常",
};

export const RISK_LEVEL_VARIANTS: Record<RiskLevel, string> = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
  INFO: "info",
};

export const RISK_LEVEL_COLORS: Record<RiskLevel, string> = {
  CRITICAL: "#dc2626",
  HIGH: "#ea580c",
  MEDIUM: "#d97706",
  LOW: "#16a34a",
  INFO: "#2563eb",
};

export const COMMENT_STATUS_LABELS: Record<CommentStatus, string> = {
  PENDING: "待处理",
  REVIEWED: "已审核",
  RESOLVED: "已处理",
  HIDDEN: "已隐藏",
};

export const COMMENT_STATUS_COLORS: Record<CommentStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  REVIEWED: "bg-blue-100 text-blue-800",
  RESOLVED: "bg-green-100 text-green-800",
  HIDDEN: "bg-gray-100 text-gray-800",
};

export function formatRelativeTime(date: Date): string {
  return dayjs(date).fromNow();
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

export function highlightHitWords(
  content: string,
  hitWords: string[]
): React.ReactNode {
  if (!hitWords.length) return content;

  const pattern = hitWords.map((word) => `(${escapeRegExp(word)})`).join("|");
  const regex = new RegExp(pattern, "gi");
  const parts = content.split(regex).filter(Boolean);

  return parts.map((part, index) => {
    const isHit = hitWords.some(
      (word) => part.toLowerCase() === word.toLowerCase()
    );
    if (isHit) {
      return (
        <span
          key={index}
          className="bg-red-100 text-red-800 font-semibold px-1 rounded"
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
