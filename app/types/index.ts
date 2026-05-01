import type { Platform, RiskLevel, CommentStatus } from "@prisma/client";

export type { Platform, RiskLevel, CommentStatus };

export interface CommentWithAccount {
  id: string;
  platform: Platform;
  commentId: string;
  content: string;
  authorName: string;
  authorAvatar: string | null;
  likeCount: number;
  replyCount: number;
  riskLevel: RiskLevel;
  status: CommentStatus;
  accountId: string;
  parentId: string | null;
  hitWords: string[];
  createdAt: Date;
  updatedAt: Date;
  account: {
    id: string;
    platform: Platform;
    username: string;
    avatar: string | null;
    followerCount: number;
  };
}

export interface RiskWordWithGroup {
  id: string;
  word: string;
  platform: Platform | null;
  riskLevel: RiskLevel;
  matchType: string;
  isActive: boolean;
  hitCount: number;
  groupId: string | null;
  group: {
    id: string;
    name: string;
    description: string | null;
    color: string;
  } | null;
}

export interface RiskGroupWithWords {
  id: string;
  name: string;
  description: string | null;
  color: string;
  order: number;
  isActive: boolean;
  riskWords: RiskWordWithGroup[];
}

export interface AlertRecordWithComment {
  id: string;
  commentId: string;
  riskLevel: RiskLevel;
  platform: Platform;
  alertType: string;
  message: string;
  isRead: boolean;
  isResolved: boolean;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  createdAt: Date;
  comment: {
    id: string;
    content: string;
    authorName: string;
    accountId: string;
  } | null;
}

export interface DashboardStats {
  totalComments: number;
  highRiskCount: number;
  criticalRiskCount: number;
  pendingCount: number;
  todayStats: {
    total: number;
    highRisk: number;
    criticalRisk: number;
  };
  platformStats: {
    platform: Platform;
    count: number;
    highRisk: number;
  }[];
}
