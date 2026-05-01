import { useState, useEffect } from "react";
import {
  useLoaderData,
  useNavigation,
  useRevalidator,
} from "@remix-run/react";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { prisma } from "~/utils/prisma.server";
import type { CommentWithAccount, Platform, RiskLevel, DashboardStats } from "~/types";
import {
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  RISK_LEVEL_LABELS,
  formatNumber,
} from "~/utils";
import { Navigation } from "~/components/Navigation";
import { CommentCard } from "~/components/CommentCard";
import { LoadingSpinner, LoadingCard } from "~/components/Loading";
import { EmptyComments } from "~/components/Empty";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const platform = url.searchParams.get("platform") as Platform | null;
  const riskLevel = url.searchParams.get("riskLevel") as RiskLevel | null;
  const viewMode = url.searchParams.get("viewMode") || "list";

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const where: any = {
    createdAt: {
      gte: twentyFourHoursAgo,
    },
  };

  if (platform) {
    where.platform = platform;
  }
  if (riskLevel) {
    where.riskLevel = riskLevel;
  }

  const [comments, stats] = await Promise.all([
    prisma.comment.findMany({
      where,
      include: {
        account: true,
      },
      orderBy: [
        { riskLevel: "asc" },
        { createdAt: "desc" },
      ],
      take: 50,
    }),
    prisma.$transaction([
      prisma.comment.count({
        where: {
          createdAt: {
            gte: twentyFourHoursAgo,
          },
        },
      }),
      prisma.comment.count({
        where: {
          createdAt: {
            gte: twentyFourHoursAgo,
          },
          riskLevel: "HIGH",
        },
      }),
      prisma.comment.count({
        where: {
          createdAt: {
            gte: twentyFourHoursAgo,
          },
          riskLevel: "CRITICAL",
        },
      }),
      prisma.comment.count({
        where: {
          createdAt: {
            gte: twentyFourHoursAgo,
          },
          status: "PENDING",
        },
      }),
    ]),
  ]);

  const dashboardStats: DashboardStats = {
    totalComments: stats[0],
    highRiskCount: stats[1],
    criticalRiskCount: stats[2],
    pendingCount: stats[3],
    todayStats: {
      total: stats[0],
      highRisk: stats[1],
      criticalRisk: stats[2],
    },
    platformStats: [],
  };

  return json({
    comments: comments as CommentWithAccount[],
    stats: dashboardStats,
    viewMode,
    selectedPlatform: platform,
    selectedRiskLevel: riskLevel,
  });
}

export default function CommentStreamPage() {
  const { comments, stats, viewMode, selectedPlatform, selectedRiskLevel } =
    useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const [currentViewMode, setCurrentViewMode] = useState(viewMode);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isLoading = navigation.state === "loading";

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await revalidator.revalidate();
    setIsRefreshing(false);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      revalidator.revalidate();
    }, 30000);

    return () => clearInterval(interval);
  }, [revalidator]);

  const handleViewModeChange = (mode: "list" | "masonry") => {
    setCurrentViewMode(mode);
    const url = new URL(window.location.href);
    url.searchParams.set("viewMode", mode);
    window.history.pushState({}, "", url.toString());
  };

  const handleFilterChange = (key: string, value: string | null) => {
    const url = new URL(window.location.href);
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
    window.location.href = url.toString();
  };

  const criticalCount = comments.filter((c) => c.riskLevel === "CRITICAL").length;
  const highCount = comments.filter((c) => c.riskLevel === "HIGH").length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">评论监控流</h1>
            <p className="text-sm text-gray-500 mt-1">
              近 24 小时内来自所有平台的评论聚合
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors disabled:opacity-50"
          >
            <svg
              className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            刷新数据
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日评论</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatNumber(stats.todayStats.total)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-red-100 p-5 ring-1 ring-red-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">危急风险</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {stats.criticalRiskCount}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-5 ring-1 ring-orange-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">高危风险</p>
                <p className="text-2xl font-bold text-orange-600 mt-1">
                  {stats.highRiskCount}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-orange-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-yellow-100 p-5 ring-1 ring-yellow-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">待处理</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {stats.pendingCount}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-yellow-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">平台:</span>
                <select
                  value={selectedPlatform || ""}
                  onChange={(e) =>
                    handleFilterChange("platform", e.target.value || null)
                  }
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">全部</option>
                  {Object.entries(PLATFORM_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">风险:</span>
                <select
                  value={selectedRiskLevel || ""}
                  onChange={(e) =>
                    handleFilterChange("riskLevel", e.target.value || null)
                  }
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">全部</option>
                  {Object.entries(RISK_LEVEL_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">视图:</span>
              <button
                onClick={() => handleViewModeChange("list")}
                className={`p-2 rounded-lg transition-colors ${currentViewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-50"}`}
                title="列表视图"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <button
                onClick={() => handleViewModeChange("masonry")}
                className={`p-2 rounded-lg transition-colors ${currentViewMode === "masonry" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-50"}`}
                title="瀑布流视图"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500">快捷筛选:</span>
            <button
              onClick={() => {
                handleFilterChange("riskLevel", null);
                handleFilterChange("riskLevel", "CRITICAL");
              }}
              className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedRiskLevel === "CRITICAL" ? "bg-red-100 text-red-800 border border-red-200" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
            >
              危急 ({criticalCount})
            </button>
            <button
              onClick={() => {
                handleFilterChange("riskLevel", null);
                handleFilterChange("riskLevel", "HIGH");
              }}
              className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedRiskLevel === "HIGH" ? "bg-orange-100 text-orange-800 border border-orange-200" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
            >
              高危 ({highCount})
            </button>
            {(selectedPlatform || selectedRiskLevel) && (
              <button
                onClick={() => {
                  handleFilterChange("platform", null);
                  handleFilterChange("riskLevel", null);
                }}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                清除筛选
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <EmptyComments />
          </div>
        ) : currentViewMode === "masonry" ? (
          <div className="masonry-grid">
            {comments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                viewMode="masonry"
                onUpdate={handleRefresh}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                viewMode="list"
                onUpdate={handleRefresh}
              />
            ))}
          </div>
        )}

        {comments.length > 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              显示 {comments.length} 条评论 · 每 30 秒自动刷新
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
