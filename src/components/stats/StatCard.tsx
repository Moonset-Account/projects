"use client";

import { ReactNode } from "react";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Image,
  CheckCircle,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
  color?: "primary" | "accent" | "success" | "warning" | "danger";
}

export default function StatCard({
  title,
  value,
  icon,
  trend,
  description,
  color = "primary",
}: StatCardProps) {
  const colorClasses = {
    primary: "bg-primary-50 text-primary-600",
    accent: "bg-accent-50 text-accent-600",
    success: "bg-success-50 text-success-600",
    warning: "bg-warning-50 text-warning-600",
    danger: "bg-danger-50 text-danger-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {description && (
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-1">
          {trend.isPositive ? (
            <TrendingUp className="w-4 h-4 text-success-500" />
          ) : (
            <TrendingDown className="w-4 h-4 text-danger-500" />
          )}
          <span
            className={`text-sm font-medium ${
              trend.isPositive ? "text-success-600" : "text-danger-600"
            }`}
          >
            {trend.isPositive ? "+" : ""}
            {trend.value}%
          </span>
          <span className="text-xs text-gray-400">vs 上月</span>
        </div>
      )}
    </div>
  );
}

export function TotalStudentsCard({
  count,
  trend,
}: {
  count: number;
  trend?: { value: number; isPositive: boolean };
}) {
  return (
    <StatCard
      title="总学员数"
      value={count}
      icon={<Users className="w-5 h-5" />}
      color="primary"
      trend={trend}
      description="当前在读学员"
    />
  );
}

export function TotalArtworksCard({
  count,
  trend,
}: {
  count: number;
  trend?: { value: number; isPositive: boolean };
}) {
  return (
    <StatCard
      title="作品总数"
      value={count}
      icon={<Image className="w-5 h-5" />}
      color="accent"
      trend={trend}
      description="累计上传作品"
    />
  );
}

export function CompletedReviewsCard({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <StatCard
      title="点评完成率"
      value={`${percentage}%`}
      icon={<CheckCircle className="w-5 h-5" />}
      color="success"
      description={`已完成 ${completed}/${total}`}
    />
  );
}

export function PendingReviewsCard({
  count,
}: {
  count: number;
}) {
  return (
    <StatCard
      title="待点评作品"
      value={count}
      icon={<Clock className="w-5 h-5" />}
      color="warning"
      description="需要老师点评"
    />
  );
}

export function RenewalPendingCard({
  count,
}: {
  count: number;
}) {
  return (
    <StatCard
      title="待续班学员"
      value={count}
      icon={<Clock className="w-5 h-5" />}
      color="danger"
      description="需要关注续费"
    />
  );
}
