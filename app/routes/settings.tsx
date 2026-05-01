import { useState } from "react";
import {
  useLoaderData,
  useActionData,
  useNavigation,
  useRevalidator,
} from "@remix-run/react";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { prisma } from "~/utils/prisma.server";
import type { RiskLevel, Platform } from "@prisma/client";
import {
  RISK_LEVEL_LABELS,
  RISK_LEVEL_VARIANTS,
  PLATFORM_LABELS,
} from "~/utils";
import { Navigation } from "~/components/Navigation";
import { LoadingSpinner } from "~/components/Loading";
import { EmptyRiskWords, EmptyAlerts } from "~/components/Empty";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") || "words";

  const [riskGroups, riskWords, blacklist, alerts] = await Promise.all([
    prisma.riskGroup.findMany({
      orderBy: { order: "asc" },
      include: {
        _count: {
          select: { riskWords: true },
        },
      },
    }),
    prisma.riskWord.findMany({
      include: { group: true },
      orderBy: [
        { hitCount: "desc" },
        { createdAt: "desc" },
      ],
    }),
    prisma.blacklist.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.alertRecord.findMany({
      include: { comment: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const hitStats = riskWords.reduce(
    (acc, word) => {
      acc.total += word.hitCount;
      if (word.riskLevel === "CRITICAL") acc.critical += word.hitCount;
      if (word.riskLevel === "HIGH") acc.high += word.hitCount;
      return acc;
    },
    { total: 0, critical: 0, high: 0 }
  );

  return json({
    tab,
    riskGroups,
    riskWords,
    blacklist,
    alerts,
    hitStats,
  });
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const actionType = formData.get("actionType") as string;

  try {
    switch (actionType) {
      case "addWord": {
        const word = formData.get("word") as string;
        const riskLevel = formData.get("riskLevel") as RiskLevel;
        const groupId = formData.get("groupId") as string | null;
        const platform = formData.get("platform") as Platform | null;
        const matchType = formData.get("matchType") as string;

        if (!word) {
          return json({ error: "请输入关键词" }, { status: 400 });
        }

        await prisma.riskWord.create({
          data: {
            word,
            riskLevel,
            groupId: groupId || null,
            platform: platform || null,
            matchType: matchType || "contains",
          },
        });
        break;
      }

      case "toggleWord": {
        const id = formData.get("id") as string;
        const word = await prisma.riskWord.findUnique({ where: { id } });
        if (word) {
          await prisma.riskWord.update({
            where: { id },
            data: { isActive: !word.isActive },
          });
        }
        break;
      }

      case "deleteWord": {
        const id = formData.get("id") as string;
        await prisma.riskWord.delete({ where: { id } });
        break;
      }

      case "addGroup": {
        const name = formData.get("name") as string;
        const color = formData.get("color") as string;
        const description = formData.get("description") as string;

        if (!name) {
          return json({ error: "请输入分组名称" }, { status: 400 });
        }

        await prisma.riskGroup.create({
          data: { name, color: color || "#dc2626", description },
        });
        break;
      }

      case "toggleAlertRead": {
        const id = formData.get("id") as string;
        const alert = await prisma.alertRecord.findUnique({ where: { id } });
        if (alert) {
          await prisma.alertRecord.update({
            where: { id },
            data: { isRead: !alert.isRead },
          });
        }
        break;
      }

      case "resolveAlert": {
        const id = formData.get("id") as string;
        await prisma.alertRecord.update({
          where: { id },
          data: { isResolved: true, resolvedAt: new Date() },
        });
        break;
      }

      case "addBlacklist": {
        const type = formData.get("type") as string;
        const value = formData.get("value") as string;
        const reason = formData.get("reason") as string;

        if (!value) {
          return json({ error: "请输入黑名单值" }, { status: 400 });
        }

        await prisma.blacklist.create({
          data: { type, value, reason },
        });
        break;
      }

      case "removeBlacklist": {
        const id = formData.get("id") as string;
        await prisma.blacklist.delete({ where: { id } });
        break;
      }
    }

    return json({ success: true });
  } catch (error) {
    console.error("操作失败:", error);
    return json({ error: "操作失败" }, { status: 500 });
  }
}

export default function SettingsPage() {
  const { tab, riskGroups, riskWords, blacklist, alerts, hitStats } =
    useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const actionData = useActionData<typeof action>();

  const [activeTab, setActiveTab] = useState(tab);
  const [showAddWordModal, setShowAddWordModal] = useState(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showAddBlacklistModal, setShowAddBlacklistModal] = useState(false);

  const isLoading = navigation.state === "submitting";

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", newTab);
    window.history.pushState({}, "", url.toString());
  };

  const tabs = [
    { id: "words", label: "风险词库", icon: "shield" },
    { id: "groups", label: "分组管理", icon: "folder" },
    { id: "alerts", label: "告警记录", icon: "bell" },
    { id: "blacklist", label: "黑名单", icon: "ban" },
  ];

  const getTabIcon = (icon: string) => {
    switch (icon) {
      case "shield":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        );
      case "folder":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        );
      case "bell":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        );
      case "ban":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        );
      default:
        return null;
    }
  };

  const unreadAlerts = alerts.filter((a) => !a.isRead && !a.isResolved).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">词库配置</h1>
            <p className="text-sm text-gray-500 mt-1">
              管理风险词库、分组、告警记录和黑名单
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总命中次数</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {hitStats.total}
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
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-red-100 p-5 ring-1 ring-red-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">危急命中</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {hitStats.critical}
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

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">未读告警</p>
                <p className="text-2xl font-bold text-orange-600 mt-1">
                  {unreadAlerts}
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
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="border-b border-gray-100">
            <nav className="flex space-x-1 px-4 py-2">
              {tabs.map((tabItem) => (
                <button
                  key={tabItem.id}
                  onClick={() => handleTabChange(tabItem.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${activeTab === tabItem.id ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}
                >
                  {getTabIcon(tabItem.icon)}
                  <span>{tabItem.label}</span>
                  {tabItem.id === "alerts" && unreadAlerts > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadAlerts}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "words" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      风险词列表
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      共 {riskWords.length} 个风险词
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddWordModal(true)}
                    className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    添加风险词
                  </button>
                </div>

                {riskWords.length === 0 ? (
                  <EmptyRiskWords />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            关键词
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            风险等级
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            分组
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            命中次数
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            状态
                          </th>
                          <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                            操作
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {riskWords.map((word) => (
                          <tr
                            key={word.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <span className="font-medium text-gray-900">
                                {word.word}
                              </span>
                              {word.platform && (
                                <span className="ml-2 text-xs text-gray-400">
                                  ({PLATFORM_LABELS[word.platform]})
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`risk-badge risk-badge-${RISK_LEVEL_VARIANTS[word.riskLevel]}`}
                              >
                                {RISK_LEVEL_LABELS[word.riskLevel]}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {word.group ? (
                                <span
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                                  style={{
                                    backgroundColor: word.group.color + "20",
                                    color: word.group.color,
                                  }}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full mr-1.5"
                                    style={{ backgroundColor: word.group.color }}
                                  />
                                  {word.group.name}
                                </span>
                              ) : (
                                <span className="text-gray-400 text-sm">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-medium text-gray-900">
                                {word.hitCount}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${word.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                              >
                                {word.isActive ? "启用" : "禁用"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <form method="post">
                                  <input type="hidden" name="actionType" value="toggleWord" />
                                  <input type="hidden" name="id" value={word.id} />
                                  <button
                                    type="submit"
                                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                                    title={word.isActive ? "禁用" : "启用"}
                                  >
                                    {word.isActive ? (
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                      </svg>
                                    ) : (
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                      </svg>
                                    )}
                                  </button>
                                </form>
                                <form method="post">
                                  <input type="hidden" name="actionType" value="deleteWord" />
                                  <input type="hidden" name="id" value={word.id} />
                                  <button
                                    type="submit"
                                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                    title="删除"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </form>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "groups" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      分组管理
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      按业务场景管理风险词分组
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddGroupModal(true)}
                    className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    添加分组
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {riskGroups.map((group) => (
                    <div
                      key={group.id}
                      className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: group.color + "20" }}
                          >
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: group.color }}
                            />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">
                              {group.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {group._count.riskWords} 个风险词
                            </p>
                          </div>
                        </div>
                      </div>
                      {group.description && (
                        <p className="mt-3 text-sm text-gray-500">
                          {group.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "alerts" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      告警记录
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      系统检测到的风险内容告警
                    </p>
                  </div>
                </div>

                {alerts.length === 0 ? (
                  <EmptyAlerts />
                ) : (
                  <div className="space-y-3">
                    {alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`rounded-xl border p-4 transition-colors ${!alert.isRead && !alert.isResolved ? "bg-orange-50 border-orange-200" : "bg-white border-gray-100 hover:border-gray-200"}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span
                                className={`risk-badge risk-badge-${RISK_LEVEL_VARIANTS[alert.riskLevel]}`}
                              >
                                {RISK_LEVEL_LABELS[alert.riskLevel]}
                              </span>
                              <span className="text-xs text-gray-500">
                                {PLATFORM_LABELS[alert.platform]}
                              </span>
                              {!alert.isRead && (
                                <span className="w-2 h-2 bg-orange-500 rounded-full" />
                              )}
                              {alert.isResolved && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                  已处理
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-900 mb-1">
                              {alert.message}
                            </p>
                            {alert.comment && (
                              <p className="text-sm text-gray-500 bg-gray-50 rounded px-3 py-2 mt-2">
                                "{alert.comment.content}"
                              </p>
                            )}
                            <p className="text-xs text-gray-400 mt-2">
                              {new Date(alert.createdAt).toLocaleString("zh-CN")}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2 ml-4">
                            {!alert.isRead && (
                              <form method="post">
                                <input type="hidden" name="actionType" value="toggleAlertRead" />
                                <input type="hidden" name="id" value={alert.id} />
                                <button
                                  type="submit"
                                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                  title="标记已读"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                </button>
                              </form>
                            )}
                            {!alert.isResolved && (
                              <form method="post">
                                <input type="hidden" name="actionType" value="resolveAlert" />
                                <input type="hidden" name="id" value={alert.id} />
                                <button
                                  type="submit"
                                  className="p-2 text-green-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="标记已处理"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "blacklist" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      黑名单管理
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      管理被屏蔽的关键词和用户
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddBlacklistModal(true)}
                    className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    添加黑名单
                  </button>
                </div>

                {blacklist.length === 0 ? (
                  <EmptyState
                    title="暂无黑名单"
                    description="添加关键词或用户到黑名单，系统将自动过滤相关内容"
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            类型
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            值
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            原因
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                            添加时间
                          </th>
                          <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                            操作
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {blacklist.map((item) => (
                          <tr
                            key={item.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.type === "keyword" ? "bg-red-100 text-red-800" : "bg-purple-100 text-purple-800"}`}
                              >
                                {item.type === "keyword" ? "关键词" : "用户"}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-medium text-gray-900">
                                {item.value}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-500">
                                {item.reason || "-"}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-500">
                                {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <form method="post">
                                <input type="hidden" name="actionType" value="removeBlacklist" />
                                <input type="hidden" name="id" value={item.id} />
                                <button
                                  type="submit"
                                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                  title="移除"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </form>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {showAddWordModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowAddWordModal(false)}
            />
            <div className="relative bg-white rounded-2xl shadow-xl transform transition-all sm:max-w-lg sm:w-full">
              <div className="px-6 py-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    添加风险词
                  </h3>
                  <button
                    onClick={() => setShowAddWordModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <form method="post" className="p-6">
                <input type="hidden" name="actionType" value="addWord" />
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      关键词 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="word"
                      required
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="请输入要监控的关键词"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        风险等级
                      </label>
                      <select
                        name="riskLevel"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {Object.entries(RISK_LEVEL_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        分组
                      </label>
                      <select
                        name="groupId"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">无分组</option>
                        {riskGroups.map((group) => (
                          <option key={group.id} value={group.id}>
                            {group.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      匹配方式
                    </label>
                    <select
                      name="matchType"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="contains">包含匹配</option>
                      <option value="exact">精确匹配</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddWordModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {isLoading && <LoadingSpinner size="sm" />}
                    添加
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddGroupModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowAddGroupModal(false)}
            />
            <div className="relative bg-white rounded-2xl shadow-xl transform transition-all sm:max-w-lg sm:w-full">
              <div className="px-6 py-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    添加分组
                  </h3>
                  <button
                    onClick={() => setShowAddGroupModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <form method="post" className="p-6">
                <input type="hidden" name="actionType" value="addGroup" />
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      分组名称 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="请输入分组名称"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      分组颜色
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        name="color"
                        defaultValue="#dc2626"
                        className="w-12 h-12 rounded-lg border border-gray-200 cursor-pointer"
                      />
                      <p className="text-sm text-gray-500">
                        选择一个颜色来标识这个分组
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      描述
                    </label>
                    <textarea
                      name="description"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="请输入分组描述（可选）"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddGroupModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {isLoading && <LoadingSpinner size="sm" />}
                    添加
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddBlacklistModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowAddBlacklistModal(false)}
            />
            <div className="relative bg-white rounded-2xl shadow-xl transform transition-all sm:max-w-lg sm:w-full">
              <div className="px-6 py-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    添加黑名单
                  </h3>
                  <button
                    onClick={() => setShowAddBlacklistModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <form method="post" className="p-6">
                <input type="hidden" name="actionType" value="addBlacklist" />
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      类型
                    </label>
                    <select
                      name="type"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="keyword">关键词</option>
                      <option value="user">用户</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      值 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="value"
                      required
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="请输入关键词或用户名"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      原因
                    </label>
                    <textarea
                      name="reason"
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="请输入添加原因（可选）"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddBlacklistModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {isLoading && <LoadingSpinner size="sm" />}
                    添加
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <svg
          className="w-12 h-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-center max-w-sm">{description}</p>
    </div>
  );
}
