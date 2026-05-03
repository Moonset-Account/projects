import { createSignal, createEffect, Show, For } from "solid-js";
import { Navbar } from "~/components/Navbar";
import { Loading } from "~/components/Loading";
import { Empty } from "~/components/Empty";
import { ErrorState } from "~/components/ErrorState";

interface Stats {
  totalMembers: number;
  activeMembers: number;
  newMembers: number;
  totalRevenue: number;
  careRecordsCount: number;
}

interface ConsultantStat {
  id: string;
  name: string;
  totalMembers: number;
  totalRevenue: number;
  careCount: number;
}

interface FunnelData {
  totalMembers: number;
  activeMembers: number;
  hasPackage: number;
  pendingFollowUps: number;
  completedFollowUps: number;
  atRisk: number;
}

interface FollowUp {
  id: string;
  title: string;
  notes?: string;
  status: string;
  priority: string;
  scheduledAt: string;
  member: {
    id: string;
    name: string;
  };
}

interface CareRecord {
  id: string;
  treatmentName: string;
  date: string;
  member: {
    id: string;
    name: string;
  };
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString()}`;
}

function getPriorityClass(priority: string): string {
  const classMap: Record<string, string> = {
    high: "tag-error",
    medium: "tag-warning",
    normal: "tag-info",
  };
  return classMap[priority] || "tag";
}

function getPriorityLabel(priority: string): string {
  const labelMap: Record<string, string> = {
    high: "高优先级",
    medium: "中优先级",
    normal: "普通",
  };
  return labelMap[priority] || priority;
}

function getCalendarDays(): Array<{ day: number; isToday: boolean; hasEvent: boolean }> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days: Array<{ day: number; isToday: boolean; hasEvent: boolean }> = [];

  for (let i = 0; i < firstDay; i++) {
    days.push({ day: 0, isToday: false, hasEvent: false });
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const isToday = i === today;
    const hasEvent = Math.random() > 0.7;
    days.push({ day: i, isToday, hasEvent });
  }

  return days;
}

export default function Dashboard() {
  const [stats, setStats] = createSignal<Stats | null>(null);
  const [consultantStats, setConsultantStats] = createSignal<ConsultantStat[]>([]);
  const [funnelData, setFunnelData] = createSignal<FunnelData | null>(null);
  const [followUps, setFollowUps] = createSignal<FollowUp[]>([]);
  const [careRecords, setCareRecords] = createSignal<CareRecord[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [calendarDays, setCalendarDays] = createSignal<Array<{ day: number; isToday: boolean; hasEvent: boolean }>>([]);
  const [selectedDate, setSelectedDate] = createSignal<number | null>(null);

  createEffect(() => {
    setLoading(true);
    setError(null);
    setCalendarDays(getCalendarDays());

    fetch("/api/stats")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch stats");
        const data = await res.json();
        setStats(data.stats);
        setConsultantStats(data.consultantStats);
        setFunnelData(data.funnelData);
        setFollowUps(data.followUps);
        setCareRecords(data.careRecords);
      })
      .catch((err) => {
        console.error("Error fetching stats:", err);
        setError("加载统计数据失败");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const getSortedConsultants = () => {
    return [...consultantStats()].sort((a, b) => b.totalRevenue - a.totalRevenue);
  };

  const getPendingFollowUps = () => {
    return followUps().filter((f) => f.status === "pending");
  };

  return (
    <div>
      <Navbar />
      <main class="container py-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold">复购转化看板</h1>
            <p class="text-gray-500 text-sm">数据分析、业绩追踪与流失预警</p>
          </div>
          <div class="text-sm text-gray-500">
            数据更新时间：{new Date().toLocaleString("zh-CN")}
          </div>
        </div>

        <Show when={loading()}>
          <Loading message="加载统计数据中..." />
        </Show>

        <Show when={error()}>
          <ErrorState message={error() || ""} onRetry={() => window.location.reload()} />
        </Show>

        <Show when={!loading() && !error() && stats()}>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="stat-card">
              <h3>总会员数</h3>
              <p>{stats()!.totalMembers}</p>
            </div>
            <div class="stat-card">
              <h3>活跃会员</h3>
              <p>{stats()!.activeMembers}</p>
            </div>
            <div class="stat-card">
              <h3>本月新增</h3>
              <p>{stats()!.newMembers}</p>
            </div>
            <div class="stat-card">
              <h3>本月业绩</h3>
              <p>{formatCurrency(stats()!.totalRevenue)}</p>
            </div>
          </div>

          <div class="grid md:grid-cols-3 gap-6 mb-6">
            <div class="card">
              <div class="card-header">
                <h3 class="font-semibold">转化漏斗</h3>
              </div>
              <div class="card-body">
                <Show when={funnelData()}>
                  {(data) => (
                    <div class="space-y-3">
                      <div class="funnel-item">
                        <div class="funnel-icon" style={{ background: "rgba(240, 147, 251, 0.2)" }}>
                          👥
                        </div>
                        <div class="funnel-content">
                          <div class="funnel-title">总会员</div>
                          <div class="funnel-count">{data().totalMembers} 人</div>
                        </div>
                        <div class="funnel-arrow">→</div>
                      </div>

                      <div class="funnel-item">
                        <div class="funnel-icon" style={{ background: "rgba(16, 185, 129, 0.2)" }}>
                          🔥
                        </div>
                        <div class="funnel-content">
                          <div class="funnel-title">活跃会员</div>
                          <div class="funnel-count">
                            {data().activeMembers} 人 ({Math.round((data().activeMembers / data().totalMembers) * 100)}%)
                          </div>
                        </div>
                        <div class="funnel-arrow">→</div>
                      </div>

                      <div class="funnel-item">
                        <div class="funnel-icon" style={{ background: "rgba(79, 172, 254, 0.2)" }}>
                          📦
                        </div>
                        <div class="funnel-content">
                          <div class="funnel-title">有效套餐</div>
                          <div class="funnel-count">
                            {data().hasPackage} 人 ({Math.round((data().hasPackage / data().activeMembers) * 100)}%)
                          </div>
                        </div>
                        <div class="funnel-arrow">→</div>
                      </div>

                      <div class="funnel-item">
                        <div class="funnel-icon" style={{ background: "rgba(245, 158, 11, 0.2)" }}>
                          📞
                        </div>
                        <div class="funnel-content">
                          <div class="funnel-title">待跟进</div>
                          <div class="funnel-count">{data().pendingFollowUps} 条</div>
                        </div>
                        <div class="funnel-arrow">→</div>
                      </div>

                      <div class="funnel-item">
                        <div class="funnel-icon" style={{ background: "rgba(16, 185, 129, 0.2)" }}>
                          ✅
                        </div>
                        <div class="funnel-content">
                          <div class="funnel-title">已完成跟进</div>
                          <div class="funnel-count">{data().completedFollowUps} 条</div>
                        </div>
                      </div>

                      <div class="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                        <div class="flex items-center gap-2">
                          <span class="text-red-500 text-lg">⚠️</span>
                          <div>
                            <div class="font-medium text-red-700">流失预警</div>
                            <div class="text-sm text-red-600">{data().atRisk} 位会员超过30天未到店</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Show>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="font-semibold">本月跟进日历</h3>
              </div>
              <div class="card-body">
                <div class="calendar-header">
                  <div class="calendar-weekday">日</div>
                  <div class="calendar-weekday">一</div>
                  <div class="calendar-weekday">二</div>
                  <div class="calendar-weekday">三</div>
                  <div class="calendar-weekday">四</div>
                  <div class="calendar-weekday">五</div>
                  <div class="calendar-weekday">六</div>
                </div>
                <div class="calendar-grid">
                  <For each={calendarDays()}>
                    {(day) => (
                      <div
                        class={`calendar-day ${day.isToday ? "today" : ""} ${day.hasEvent ? "has-event" : ""} ${day.day === 0 ? "invisible" : ""}`}
                        onClick={() => day.day > 0 && setSelectedDate(day.day)}
                      >
                        {day.day}
                      </div>
                    )}
                  </For>
                </div>

                <div class="mt-4 flex items-center gap-4 text-xs text-gray-500">
                  <div class="flex items-center gap-1">
                    <div class="w-3 h-3 rounded-full bg-gradient-to-r from-pink-400 to-rose-500"></div>
                    <span>今天</span>
                  </div>
                  <div class="flex items-center gap-1">
                    <div class="w-3 h-3 rounded-full bg-green-500"></div>
                    <span>有事件</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header flex items-center justify-between">
                <h3 class="font-semibold">待跟进事项</h3>
                <span class="badge badge-warning">{getPendingFollowUps().length} 条</span>
              </div>
              <div class="card-body">
                <Show
                  when={getPendingFollowUps().length > 0}
                  fallback={<Empty message="暂无待跟进事项" icon="📞" />}
                >
                  <div class="space-y-3">
                    <For each={getPendingFollowUps().slice(0, 5)}>
                      {(followup) => (
                        <div class="border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-shadow">
                          <div class="flex items-start justify-between gap-2">
                            <div class="flex-1 min-w-0">
                              <div class="flex items-center gap-2 mb-1">
                                <h4 class="font-medium text-sm truncate">{followup.title}</h4>
                                <span class={getPriorityClass(followup.priority)}>{getPriorityLabel(followup.priority)}</span>
                              </div>
                              <p class="text-xs text-gray-500">
                                {followup.member.name} · {formatDate(followup.scheduledAt)}
                              </p>
                            </div>
                            <button class="btn btn-secondary text-xs py-1 px-2 whitespace-nowrap">
                              跟进
                            </button>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-6">
            <div class="card">
              <div class="card-header">
                <h3 class="font-semibold">顾问业绩排行</h3>
              </div>
              <div class="card-body">
                <Show
                  when={getSortedConsultants().length > 0}
                  fallback={<Empty message="暂无顾问数据" icon="👩‍💼" />}
                >
                  <div class="space-y-3">
                    <For each={getSortedConsultants()}>
                      {(consultant, index) => (
                        <div class="flex items-center gap-4 p-3 border border-gray-200 rounded-lg">
                          <div
                            class={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${index() === 0 ? "bg-yellow-100 text-yellow-700" : index() === 1 ? "bg-gray-100 text-gray-600" : index() === 2 ? "bg-orange-100 text-orange-700" : "bg-gray-50 text-gray-500"}`}
                          >
                            {index() + 1}
                          </div>
                          <div class="flex-1 min-w-0">
                            <div class="font-medium">{consultant.name}</div>
                            <div class="text-xs text-gray-500">
                              {consultant.totalMembers} 位会员 · {consultant.careCount} 次护理
                            </div>
                          </div>
                          <div class="text-right">
                            <div class="font-bold text-pink-600">{formatCurrency(consultant.totalRevenue)}</div>
                            <div class="text-xs text-gray-500">总业绩</div>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="font-semibold">最近护理记录</h3>
              </div>
              <div class="card-body">
                <Show
                  when={careRecords().length > 0}
                  fallback={<Empty message="暂无护理记录" icon="📝" />}
                >
                  <div class="timeline">
                    <For each={careRecords().slice(0, 5)}>
                      {(record) => (
                        <div class="timeline-item">
                          <div class="flex items-center justify-between">
                            <div>
                              <div class="font-medium">{record.treatmentName}</div>
                              <div class="text-sm text-gray-500">{record.member.name}</div>
                            </div>
                            <span class="tag tag-primary">{formatDate(record.date)}</span>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </div>
          </div>
        </Show>
      </main>
    </div>
  );
}
