import { Component, createResource, createSignal, Suspense, Show, createMemo } from "solid-js";
import { useParams, A } from "@solidjs/router";
import { Layout, PageHeader } from "~/components/Layout";
import { LoadingSpinner } from "~/components/ui/Loading";
import { StatCard, StatGrid, ProgressCard } from "~/components/StatCard";
import { LineChart, BarChart, DoughnutChart } from "~/components/Chart";
import {
  formatDate,
  formatDateShort,
  formatDateMonth,
  prepareChartData,
  getTimeRangeDates,
  filterByDateRange,
  shouldRemind,
  calculateAge,
} from "~/lib/utils";
import type { Client, BodyMeasurement, Course, TimeRange } from "~/lib/types";

interface ClientWithDetails extends Client {
  measurements: BodyMeasurement[];
  courses: Course[];
}

async function fetchClient(id: string): Promise<ClientWithDetails> {
  const response = await fetch(`/api/clients/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch client");
  }
  return response.json();
}

const timeRanges: TimeRange[] = [
  { label: "本周", value: "week" },
  { label: "本月", value: "month" },
  { label: "本季度", value: "quarter" },
  { label: "本年", value: "year" },
  { label: "全部", value: "all" },
];

interface ChartType {
  label: string;
  value: string;
  keys: (keyof BodyMeasurement)[];
  labels: string[];
}

const chartTypes: ChartType[] = [
  { label: "体重变化", value: "weight", keys: ["weight"], labels: ["体重"] },
  { label: "体脂率变化", value: "bodyFat", keys: ["bodyFat"], labels: ["体脂率"] },
  { label: "肌肉量变化", value: "muscleMass", keys: ["muscleMass"], labels: ["肌肉量"] },
  { label: "身体维度", value: "dimensions", keys: ["waist", "chest", "hip"], labels: ["腰围", "胸围", "臀围"] },
  { label: "综合对比", value: "comprehensive", keys: ["weight", "bodyFat", "muscleMass"], labels: ["体重", "体脂率", "肌肉量"] },
];

const chartColors = [
  "rgb(14, 165, 233)",
  "rgb(245, 158, 11)",
  "rgb(16, 185, 129)",
  "rgb(239, 68, 68)",
  "rgb(168, 85, 247)",
];

const TimeRangeSelector: Component<{
  selected: string;
  onChange: (value: string) => void;
}> = (props) => {
  return (
    <div class="flex flex-wrap gap-2">
      {timeRanges.map((range) => (
        <button
          key={range.value}
          onClick={() => props.onChange(range.value)}
          class={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
            props.selected === range.value
              ? "bg-primary-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
};

const ChartTypeSelector: Component<{
  selected: string;
  onChange: (value: string) => void;
}> = (props) => {
  return (
    <div class="flex flex-wrap gap-2">
      {chartTypes.map((type) => (
        <button
          key={type.value}
          onClick={() => props.onChange(type.value)}
          class={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
            props.selected === type.value
              ? "bg-accent-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
};

const ChartSection: Component<{
  measurements: BodyMeasurement[];
  timeRange: string;
  chartType: string;
}> = (props) => {
  const filteredMeasurements = createMemo(() => {
    const { start, end } = getTimeRangeDates(props.timeRange);
    return filterByDateRange(props.measurements, start, end);
  });

  const chartConfig = createMemo(() => {
    const config = chartTypes.find((t) => t.value === props.chartType);
    if (!config) return chartTypes[0];
    return config;
  });

  const chartData = createMemo(() => {
    const config = chartConfig();
    const data = filteredMeasurements()
      .slice()
      .sort((a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime());

    if (data.length === 0) return null;

    const labels = data.map((m) => formatDateShort(m.measuredAt));
    const datasets = config.keys.map((key, index) => {
      const values = data.map((m) => m[key] as number);
      const color = chartColors[index % chartColors.length];
      const colorRgb = color.replace("rgb(", "").replace(")", "");

      return {
        label: config.labels[index],
        data: values,
        borderColor: color,
        backgroundColor: `rgba(${colorRgb}, 0.1)`,
        borderWidth: 2,
        fill: config.keys.length === 1,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      };
    });

    return { labels, datasets };
  });

  return (
    <Show when={chartData()} fallback={<div class="text-center py-12 text-gray-500">所选时间范围内无数据</div>}>
      <LineChart data={chartData()!} height={350} />
    </Show>
  );
};

const CourseCard: Component<{ course: Course }> = (props) => {
  const remainingSessions = () => props.course.totalSessions - props.course.usedSessions;
  const progressPercent = () => Math.round((props.course.usedSessions / props.course.totalSessions) * 100);
  const needsRemind = () => shouldRemind(remainingSessions(), props.course.totalSessions);

  return (
    <div class={`card ${needsRemind() ? "border-yellow-300 bg-yellow-50/50" : ""}`}>
      <div class="card-header flex items-start justify-between">
        <div>
          <h3 class="card-title">{props.course.name}</h3>
          <p class="text-sm text-gray-500 mt-1">
            {formatDate(props.course.startDate)}
            {props.course.endDate && ` - ${formatDate(props.course.endDate)}`}
          </p>
        </div>
        {props.course.isActive ? (
          <span class="badge badge-success">进行中</span>
        ) : (
          <span class="badge badge-warning">已结束</span>
        )}
      </div>
      <div class="card-content">
        <div class="grid grid-cols-3 gap-4 mb-4">
          <div class="text-center">
            <p class="text-2xl font-bold text-gray-900">{props.course.totalSessions}</p>
            <p class="text-xs text-gray-500">总课时</p>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-primary-600">{props.course.usedSessions}</p>
            <p class="text-xs text-gray-500">已使用</p>
          </div>
          <div class="text-center">
            <p class={`text-2xl font-bold ${remainingSessions() <= 10 ? "text-yellow-600" : "text-green-600"}`}>
              {remainingSessions()}
            </p>
            <p class="text-xs text-gray-500">剩余</p>
          </div>
        </div>

        <div class="mb-4">
          <div class="flex justify-between text-sm mb-1">
            <span class="text-gray-500">课程进度</span>
            <span class="font-medium text-gray-900">{progressPercent()}%</span>
          </div>
          <div class="progress-bar">
            <div
              class={`progress-fill ${
                progressPercent() >= 80
                  ? "bg-green-500"
                  : progressPercent() >= 50
                  ? "bg-primary-500"
                  : "bg-yellow-500"
              }`}
              style={{ width: `${progressPercent()}%` }}
            />
          </div>
        </div>

        {needsRemind() && (
          <div class="bg-yellow-100 border border-yellow-300 rounded-lg p-3 flex items-start gap-3">
            <svg class="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p class="text-sm font-medium text-yellow-800">续费提醒</p>
              <p class="text-xs text-yellow-700 mt-1">
                课程即将结束，剩余 {remainingSessions()} 节课，请及时提醒学员续费。
              </p>
            </div>
          </div>
        )}
      </div>
      <div class="card-footer flex items-center justify-between">
        <div class="text-sm text-gray-500">
          课程金额: <span class="font-medium text-gray-900">¥{props.course.price.toLocaleString()}</span>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-secondary btn-sm">查看详情</button>
          {props.course.isActive && <button class="btn btn-primary btn-sm">记录上课</button>}
        </div>
      </div>
    </div>
  );
};

const ProgressContent: Component<{ client: ClientWithDetails }> = (props) => {
  const [timeRange, setTimeRange] = createSignal<string>("all");
  const [chartType, setChartType] = createSignal<string>("weight");

  const sortedMeasurements = () =>
    [...props.client.measurements].sort(
      (a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
    );

  const activeCourses = () => props.client.courses.filter((c) => c.isActive);
  const totalUsedSessions = () =>
    props.client.courses.reduce((sum, c) => sum + c.usedSessions, 0);
  const totalRemainingSessions = () =>
    props.client.courses.reduce((sum, c) => sum + (c.totalSessions - c.usedSessions), 0);

  const statsData = createMemo(() => {
    const data = sortedMeasurements();
    if (data.length < 2) return null;

    const latest = data[0];
    const first = data[data.length - 1];

    return {
      weightChange: latest.weight - first.weight,
      bodyFatChange: latest.bodyFat ? first.bodyFat ? latest.bodyFat - first.bodyFat : 0 : 0,
      muscleMassChange: latest.muscleMass ? first.muscleMass ? latest.muscleMass - first.muscleMass : 0 : 0,
      measurementCount: data.length,
    };
  });

  return (
    <div class="space-y-6">
      <StatGrid>
        <StatCard
          title="累计上课"
          value={totalUsedSessions()}
          unit="节"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          iconBg="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="剩余课时"
          value={totalRemainingSessions()}
          unit="节"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          iconBg="bg-green-100 text-green-600"
        />
        <StatCard
          title="累计减重"
          value={statsData() ? Math.abs(statsData()!.weightChange).toFixed(1) : "0"}
          unit="kg"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
          iconBg="bg-orange-100 text-orange-600"
        />
        <StatCard
          title="体测次数"
          value={sortedMeasurements().length}
          unit="次"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          iconBg="bg-purple-100 text-purple-600"
        />
      </StatGrid>

      <div class="card">
        <div class="card-header">
          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <h3 class="card-title">身体机能变化曲线</h3>
            <div class="flex flex-col sm:flex-row gap-3">
              <div>
                <p class="text-xs text-gray-500 mb-1">图表类型</p>
                <ChartTypeSelector selected={chartType()} onChange={setChartType} />
              </div>
              <div>
                <p class="text-xs text-gray-500 mb-1">时间范围</p>
                <TimeRangeSelector selected={timeRange()} onChange={setTimeRange} />
              </div>
            </div>
          </div>
        </div>
        <div class="card-content">
          <Show when={sortedMeasurements().length > 0} fallback={<div class="text-center py-12 text-gray-500">暂无体测数据</div>}>
            <ChartSection
              measurements={sortedMeasurements()}
              timeRange={timeRange()}
              chartType={chartType()}
            />
          </Show>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">身体成分分析</h3>
          </div>
          <div class="card-content">
            <Show when={sortedMeasurements().length > 0}>
              <div class="grid grid-cols-2 gap-4">
                <div class="bg-blue-50 rounded-lg p-4 text-center">
                  <p class="text-3xl font-bold text-blue-600">{sortedMeasurements()[0].weight}</p>
                  <p class="text-sm text-gray-500 mt-1">当前体重 (kg)</p>
                  {statsData() && (
                    <p class={`text-sm mt-2 ${statsData()!.weightChange < 0 ? "text-green-600" : "text-red-600"}`}>
                      {statsData()!.weightChange < 0 ? "↓" : "↑"}
                      {Math.abs(statsData()!.weightChange).toFixed(1)} kg
                    </p>
                  )}
                </div>
                <div class="bg-orange-50 rounded-lg p-4 text-center">
                  <p class="text-3xl font-bold text-orange-600">{sortedMeasurements()[0].bodyFat || "-"}</p>
                  <p class="text-sm text-gray-500 mt-1">体脂率 (%)</p>
                  {statsData() && (
                    <p class={`text-sm mt-2 ${statsData()!.bodyFatChange < 0 ? "text-green-600" : "text-red-600"}`}>
                      {statsData()!.bodyFatChange < 0 ? "↓" : "↑"}
                      {Math.abs(statsData()!.bodyFatChange).toFixed(1)}%
                    </p>
                  )}
                </div>
                <div class="bg-green-50 rounded-lg p-4 text-center">
                  <p class="text-3xl font-bold text-green-600">{sortedMeasurements()[0].muscleMass || "-"}</p>
                  <p class="text-sm text-gray-500 mt-1">肌肉量 (kg)</p>
                  {statsData() && (
                    <p class={`text-sm mt-2 ${statsData()!.muscleMassChange > 0 ? "text-green-600" : "text-red-600"}`}>
                      {statsData()!.muscleMassChange > 0 ? "↑" : "↓"}
                      {Math.abs(statsData()!.muscleMassChange).toFixed(1)} kg
                    </p>
                  )}
                </div>
                <div class="bg-purple-50 rounded-lg p-4 text-center">
                  <p class="text-3xl font-bold text-purple-600">{sortedMeasurements()[0].bmi || "-"}</p>
                  <p class="text-sm text-gray-500 mt-1">BMI 指数</p>
                </div>
              </div>
            </Show>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">近期上课记录</h3>
          </div>
          <div class="card-content">
            <Show
              when={props.client.courses.length > 0}
              fallback={<div class="text-center py-8 text-gray-500">暂无课程数据</div>}
            >
              <div class="space-y-3">
                {props.client.courses.slice(0, 3).map((course) => (
                  <div key={course.id} class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex items-center gap-3">
                      <div class={`w-2 h-2 rounded-full ${course.isActive ? "bg-green-500" : "bg-gray-400"}`} />
                      <div>
                        <p class="font-medium text-gray-900">{course.name}</p>
                        <p class="text-xs text-gray-500">
                          已上 {course.usedSessions}/{course.totalSessions} 节
                        </p>
                      </div>
                    </div>
                    <div class="text-right">
                      <p class="text-sm font-medium text-gray-900">
                        剩余 {course.totalSessions - course.usedSessions} 节
                      </p>
                      {shouldRemind(course.totalSessions - course.usedSessions, course.totalSessions) && (
                        <span class="badge badge-warning text-xs">需续费</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Show>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header flex items-center justify-between">
          <h3 class="card-title">课程管理</h3>
          <span class="text-sm text-gray-500">{props.client.courses.length} 门课程</span>
        </div>
        <div class="card-content">
          <Show
            when={props.client.courses.length > 0}
            fallback={<div class="text-center py-12 text-gray-500">暂无课程，请为学员添加课程</div>}
          >
            <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {props.client.courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
};

export default function ProgressPage() {
  const params = useParams();

  const [client] = createResource(() => params.id, fetchClient);

  return (
    <Layout clientId={params.id}>
      <Suspense fallback={<LoadingSpinner />}>
        <Show when={client()}>
          <PageHeader
            title={`${client()!.name} - 进度跟踪`}
            subtitle="查看身体机能变化曲线和课程余额"
            actions={
              <div class="flex items-center gap-3">
                <A href={`/clients/${params.id}/measurements`} class="btn btn-secondary btn-sm">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  体测数据
                </A>
                <button class="btn btn-primary btn-sm">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  记录上课
                </button>
              </div>
            }
          />

          <ProgressContent client={client()!} />
        </Show>
      </Suspense>
    </Layout>
  );
}
