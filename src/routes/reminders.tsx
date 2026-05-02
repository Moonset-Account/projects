import { Component, createSignal, createEffect, Show, For, Match, Switch, createMemo } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Chart, registerables } from "chart.js";
import { defuChart, Line } from "solid-chartjs";
import { Layout } from "~/components/Layout";
import { Loading } from "~/components/Loading";
import { EmptyReminders } from "~/components/EmptyState";
import { ErrorState } from "~/components/ErrorState";
import {
  formatDate,
  formatRelativeDate,
  getReminderStatusColor,
  getReminderStatusText,
  getReminderTypeText,
  getUrgencyLevel,
  generateAvatar,
} from "~/lib/utils";
import type { ReminderWithDetails, DashboardStats, MonthlyTrend, SilentCustomer } from "~/types";

Chart.register(...registerables);

const chartColors = {
  line: "#f472b6",
  line2: "#a78bfa",
  background: "rgba(244, 114, 182, 0.1)",
};

const chartOptions = defuChart.options({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: "top" as const,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
});

type TabType = "reminders" | "stats" | "silent";

export default function RemindersPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = createSignal<TabType>("reminders");
  const [reminders, setReminders] = createSignal<ReminderWithDetails[]>([]);
  const [stats, setStats] = createSignal<DashboardStats | null>(null);
  const [monthlyTrend, setMonthlyTrend] = createSignal<MonthlyTrend[]>([]);
  const [silentCustomers, setSilentCustomers] = createSignal<SilentCustomer[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [statusFilter, setStatusFilter] = createSignal<string>("all");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [remindersRes, statsRes, trendRes, silentRes] = await Promise.all([
        fetch("/api/reminders?range=month"),
        fetch("/api/stats"),
        fetch("/api/stats?type=monthly-trend"),
        fetch("/api/stats?type=silent-customers"),
      ]);

      if (!remindersRes.ok || !statsRes.ok) {
        throw new Error("获取数据失败");
      }

      setReminders(await remindersRes.json());
      setStats(await statsRes.json());
      setMonthlyTrend(await trendRes.json());
      setSilentCustomers(await silentRes.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误");
    } finally {
      setLoading(false);
    }
  };

  createEffect(() => {
    fetchData();
  });

  const filteredReminders = createMemo(() => {
    const filter = statusFilter();
    if (filter === "all") return reminders();
    return reminders().filter((r) => r.status === filter);
  });

  const overdueReminders = createMemo(() =>
    reminders().filter((r) => getUrgencyLevel(r.scheduledDate) === "overdue")
  );

  const todayReminders = createMemo(() =>
    reminders().filter((r) => getUrgencyLevel(r.scheduledDate) === "today")
  );

  const chartData = createMemo(() => {
    const trend = monthlyTrend();
    return {
      labels: trend.map((t) => t.month),
      datasets: [
        {
          label: "服务次数",
          data: trend.map((t) => t.totalServices),
          borderColor: chartColors.line,
          backgroundColor: chartColors.background,
          tension: 0.4,
          fill: true,
        },
        {
          label: "复购率(%)",
          data: trend.map((t) => t.repurchaseRate),
          borderColor: chartColors.line2,
          backgroundColor: "rgba(167, 139, 250, 0.1)",
          tension: 0.4,
          fill: true,
          yAxisID: "y1",
        },
      ],
    };
  });

  const updateReminderStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/reminders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        setReminders((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status } : r))
        );
      }
    } catch (err) {
      console.error("更新状态失败:", err);
    }
  };

  return (
    <Layout>
      <div class="space-y-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-800">回访提醒</h2>
          <p class="text-gray-500 text-sm mt-1">管理顾客回访和复购提醒</p>
        </div>

        <Switch>
          <Match when={loading()}>
            <Loading text="加载数据中..." />
          </Match>
          <Match when={error()}>
            <ErrorState title="加载失败" message={error() || ""} onRetry={fetchData} />
          </Match>
          <Match when={true}>
            <Show when={stats()}>
              {(s) => (
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    icon="👥"
                    title="总顾客数"
                    value={s().totalCustomers}
                    color="pink"
                  />
                  <StatCard
                    icon="💅"
                    title="本月服务"
                    value={s().totalServices}
                    color="purple"
                  />
                  <StatCard
                    icon="📅"
                    title="待处理提醒"
                    value={s().pendingReminders}
                    color="yellow"
                    highlight={s().pendingReminders > 0}
                  />
                  <StatCard
                    icon="💰"
                    title="本月收入"
                    value={`¥${s().revenue.toLocaleString()}`}
                    color="green"
                  />
                </div>
              )}
            </Show>

            <Show when={todayReminders().length > 0 || overdueReminders().length > 0}>
              <div class="flex flex-wrap gap-3">
                <Show when={overdueReminders().length > 0}>
                  <div class="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
                    <span class="text-red-600">⚠️</span>
                    <span class="text-red-600 text-sm font-medium">
                      {overdueReminders().length} 个提醒已逾期
                    </span>
                  </div>
                </Show>
                <Show when={todayReminders().length > 0}>
                  <div class="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <span>📍</span>
                    <span class="text-yellow-800 text-sm font-medium">
                      今日 {todayReminders().length} 个提醒
                    </span>
                  </div>
                </Show>
              </div>
            </Show>

            <div class="flex bg-gray-100 p-1 rounded-xl">
              <TabButton
                active={activeTab() === "reminders"}
                onClick={() => setActiveTab("reminders")}
                label="提醒列表"
                icon="📋"
              />
              <TabButton
                active={activeTab() === "stats"}
                onClick={() => setActiveTab("stats")}
                label="复购统计"
                icon="📊"
              />
              <TabButton
                active={activeTab() === "silent"}
                onClick={() => setActiveTab("silent")}
                label="沉默客户"
                icon="💤"
                badge={silentCustomers().length}
              />
            </div>

            <Show when={activeTab() === "reminders"}>
              <div class="space-y-4">
                <div class="flex flex-wrap gap-2">
                  <FilterButton
                    active={statusFilter() === "all"}
                    onClick={() => setStatusFilter("all")}
                    label="全部"
                  />
                  <FilterButton
                    active={statusFilter() === "PENDING"}
                    onClick={() => setStatusFilter("PENDING")}
                    label="待处理"
                  />
                  <FilterButton
                    active={statusFilter() === "IN_PROGRESS"}
                    onClick={() => setStatusFilter("IN_PROGRESS")}
                    label="进行中"
                  />
                  <FilterButton
                    active={statusFilter() === "COMPLETED"}
                    onClick={() => setStatusFilter("COMPLETED")}
                    label="已完成"
                  />
                </div>

                <Show when={filteredReminders().length === 0}>
                  <EmptyReminders />
                </Show>

                <Show when={filteredReminders().length > 0}>
                  <div class="space-y-3">
                    <For each={filteredReminders()}>
                      {(reminder) => (
                        <ReminderCard
                          reminder={reminder}
                          onStatusUpdate={(status) => updateReminderStatus(reminder.id, status)}
                          onViewCustomer={() => navigate(`/customers/${reminder.customerId}`)}
                        />
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </Show>

            <Show when={activeTab() === "stats"}>
              <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 class="text-lg font-bold text-gray-800 mb-4">月度复购趋势</h3>
                <div class="h-80">
                  <Line data={chartData} options={chartOptions} />
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-6 pt-6 border-t border-gray-100">
                  <For each={monthlyTrend()}>
                    {(month) => (
                      <div class="text-center">
                        <p class="text-sm text-gray-500 mb-1">{month.month}</p>
                        <p class="text-lg font-bold text-gray-800">
                          {month.totalServices} 次
                        </p>
                        <p class="text-sm text-pink-600 font-medium">
                          {month.repurchaseRate}%
                        </p>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </Show>

            <Show when={activeTab() === "silent"}>
              <div class="space-y-4">
                <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <p class="text-yellow-800 text-sm">
                    <span class="font-medium">💤 沉默客户</span>：超过 60 天未到店的顾客，
                    共 <span class="font-bold">{silentCustomers().length}</span> 位
                  </p>
                </div>

                <Show when={silentCustomers().length === 0}>
                  <div class="bg-white rounded-2xl p-8 text-center">
                    <span class="text-4xl mb-4 block">🎉</span>
                    <p class="text-gray-600">暂无沉默客户，继续保持！</p>
                  </div>
                </Show>

                <Show when={silentCustomers().length > 0}>
                  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <For each={silentCustomers()}>
                      {(customer) => (
                        <SilentCustomerCard
                          customer={customer}
                          onView={() => navigate(`/customers/${customer.id}`)}
                        />
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </Show>
          </Match>
        </Switch>
      </div>
    </Layout>
  );
}

const StatCard: Component<{
  icon: string;
  title: string;
  value: string | number;
  color: string;
  highlight?: boolean;
}> = (props) => {
  let baseClasses = "p-4 rounded-2xl border ";
  if (props.color === "pink") baseClasses += "bg-pink-50 border-pink-200";
  else if (props.color === "purple") baseClasses += "bg-purple-50 border-purple-200";
  else if (props.color === "yellow") baseClasses += "bg-yellow-50 border-yellow-200";
  else if (props.color === "green") baseClasses += "bg-green-50 border-green-200";
  
  if (props.highlight) baseClasses += " ring-2 ring-yellow-400";

  return (
    <div class={baseClasses}>
      <div class="flex items-center gap-3">
        <span class="text-2xl">{props.icon}</span>
        <div>
          <p class="text-gray-600 text-sm">{props.title}</p>
          <p class="text-xl font-bold text-gray-800">{props.value}</p>
        </div>
      </div>
    </div>
  );
};

const TabButton: Component<{
  active: boolean;
  onClick: () => void;
  label: string;
  icon: string;
  badge?: number;
}> = (props) => {
  let btnClasses = "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ";
  if (props.active) btnClasses += "bg-white text-pink-600 shadow-sm";
  else btnClasses += "text-gray-500 hover:text-gray-700";

  return (
    <button onClick={props.onClick} class={btnClasses}>
      <span>{props.icon}</span>
      <span class="hidden sm:inline">{props.label}</span>
      <Show when={props.badge && props.badge > 0}>
        <span class="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
          {props.badge}
        </span>
      </Show>
    </button>
  );
};

const FilterButton: Component<{
  active: boolean;
  onClick: () => void;
  label: string;
}> = (props) => {
  let btnClasses = "px-4 py-2 rounded-lg text-sm font-medium transition-colors ";
  if (props.active) btnClasses += "bg-pink-500 text-white";
  else btnClasses += "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200";

  return (
    <button onClick={props.onClick} class={btnClasses}>
      {props.label}
    </button>
  );
};

const ReminderCard: Component<{
  reminder: ReminderWithDetails;
  onStatusUpdate: (status: string) => void;
  onViewCustomer: () => void;
}> = (props) => {
  const urgency = getUrgencyLevel(props.reminder.scheduledDate);
  const avatar = generateAvatar(props.reminder.customer.name);

  let cardClasses = "p-5 border-l-4 ";
  if (urgency === "overdue") cardClasses += "border-red-500 bg-red-50/50";
  else if (urgency === "today") cardClasses += "border-yellow-500 bg-yellow-50/50";
  else if (urgency === "soon") cardClasses += "border-orange-400";
  else cardClasses += "border-gray-200";

  let statusClasses = "px-2.5 py-0.5 text-xs rounded-full font-medium ";
  statusClasses += getReminderStatusColor(props.reminder.status);

  return (
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class={cardClasses}>
        <div class="flex items-start gap-4">
          <button
            onClick={props.onViewCustomer}
            class="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0 hover:opacity-80 transition-opacity"
            style={{ background: avatar.color }}
          >
            {avatar.initial}
          </button>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <button
                onClick={props.onViewCustomer}
                class="font-semibold text-gray-800 hover:text-pink-600 transition-colors"
              >
                {props.reminder.customer.name}
              </button>
              <span class={statusClasses}>
                {getReminderStatusText(props.reminder.status)}
              </span>
              <Show when={urgency === "overdue"}>
                <span class="px-2.5 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-medium">
                  已逾期
                </span>
              </Show>
            </div>
            <p class="text-gray-500 text-sm">{props.reminder.customer.phone}</p>
            <div class="flex flex-wrap items-center gap-4 mt-2 text-sm">
              <span class="flex items-center gap-1 text-gray-500">
                <span>📅</span>
                <span>{formatDate(props.reminder.scheduledDate, "yyyy年MM月dd日")}</span>
                <span class="text-gray-400">({formatRelativeDate(props.reminder.scheduledDate)})</span>
              </span>
              <span class="flex items-center gap-1 text-gray-500">
                <span>🏷️</span>
                <span>{getReminderTypeText(props.reminder.type)}</span>
              </span>
            </div>
            <Show when={props.reminder.notes}>
              <p class="text-gray-600 text-sm mt-2 bg-gray-50 rounded-lg p-2">
                {props.reminder.notes}
              </p>
            </Show>
          </div>
        </div>

        <Show when={props.reminder.status !== "COMPLETED" && props.reminder.status !== "CANCELLED"}>
          <div class="flex gap-2 mt-4 pt-4 border-t border-gray-100">
            <Show when={props.reminder.status === "PENDING"}>
              <button
                onClick={() => props.onStatusUpdate("IN_PROGRESS")}
                class="flex-1 py-2 px-4 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
              >
                开始联系
              </button>
            </Show>
            <button
              onClick={() => props.onStatusUpdate("COMPLETED")}
              class="flex-1 py-2 px-4 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium"
            >
              标记完成
            </button>
            <button
              onClick={() => props.onStatusUpdate("CANCELLED")}
              class="py-2 px-4 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              取消
            </button>
          </div>
        </Show>
      </div>
    </div>
  );
};

const SilentCustomerCard: Component<{
  customer: SilentCustomer;
  onView: () => void;
}> = (props) => {
  const avatar = generateAvatar(props.customer.name);
  const urgencyLevel =
    props.customer.daysSinceLastService > 90 ? "high" : props.customer.daysSinceLastService > 75 ? "medium" : "low";

  let cardClasses = "w-full text-left p-5 rounded-2xl border hover:shadow-md transition-shadow ";
  if (urgencyLevel === "high") cardClasses += "border-red-300 bg-red-50";
  else if (urgencyLevel === "medium") cardClasses += "border-orange-300 bg-orange-50";
  else cardClasses += "border-yellow-300 bg-yellow-50";

  let textColorClasses = "font-medium ";
  if (urgencyLevel === "high") textColorClasses += "text-red-600";
  else if (urgencyLevel === "medium") textColorClasses += "text-orange-600";
  else textColorClasses += "text-yellow-600";

  return (
    <button onClick={props.onView} class={cardClasses}>
      <div class="flex items-start gap-4">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0"
          style={{ background: avatar.color }}
        >
          {avatar.initial}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <h4 class="font-semibold text-gray-800 truncate">{props.customer.name}</h4>
            <Show when={props.customer.allergyNote}>
              <span class="flex-shrink-0 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                ⚠️
              </span>
            </Show>
          </div>
          <p class="text-gray-500 text-sm mt-1">{props.customer.phone}</p>
          <div class="flex flex-wrap items-center gap-3 mt-2 text-sm">
            <span class="flex items-center gap-1 text-gray-500">
              <span>💅</span>
              <span>{props.customer.totalServices} 次服务</span>
            </span>
          </div>
        </div>
      </div>
      <div class="mt-3 pt-3 border-t border-gray-200/50">
        <div class="flex items-center justify-between text-sm">
          <span class="text-gray-500">上次服务：{props.customer.lastServiceName}</span>
          <span class={textColorClasses}>
            {props.customer.daysSinceLastService} 天前
          </span>
        </div>
      </div>
    </button>
  );
};
