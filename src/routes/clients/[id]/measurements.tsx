import { Component, createResource, createSignal, Suspense, createEffect, Show } from "solid-js";
import { useParams, A } from "@solidjs/router";
import { Layout, PageHeader } from "~/components/Layout";
import { LoadingSpinner } from "~/components/ui/Loading";
import { EmptyMeasurements } from "~/components/ui/Empty";
import { StatCard, StatGrid, ProgressCard } from "~/components/StatCard";
import {
  formatDate,
  formatNumber,
  getBMIAssessment,
  calculateMeasurementComparison,
  getChangeColor,
  getChangeIcon,
} from "~/lib/utils";
import type { Client, BodyMeasurement, Course, BMIAssessment, MeasurementComparison } from "~/lib/types";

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

const ComparisonCard: Component<{
  title: string;
  latest: number | null | undefined;
  previous: number | null | undefined;
  unit: string;
  isPositiveGood?: boolean;
}> = (props) => {
  const change = () => {
    if (props.latest === null || props.latest === undefined || props.previous === null || props.previous === undefined) {
      return 0;
    }
    return props.latest - props.previous;
  };

  return (
    <div class="bg-gray-50 rounded-lg p-4">
      <p class="text-xs text-gray-500 mb-1">{props.title}</p>
      <div class="flex items-baseline gap-2">
        <span class="text-xl font-bold text-gray-900">
          {props.latest !== null && props.latest !== undefined ? formatNumber(props.latest) : "-"}
        </span>
        <span class="text-sm text-gray-500">{props.unit}</span>
      </div>
      {props.previous !== null && props.previous !== undefined && (
        <div class={`text-sm mt-1 ${getChangeColor(change(), props.isPositiveGood)}`}>
          {getChangeIcon(change(), props.isPositiveGood)}
          {Math.abs(change()).toFixed(1)} {props.unit}
        </div>
      )}
    </div>
  );
};

const BMIAssessmentCard: Component<{ assessment: BMIAssessment }> = (props) => {
  const weightToGoal = () => {
    if (props.assessment.currentWeight > props.assessment.idealWeightRange.max) {
      return props.assessment.currentWeight - props.assessment.idealWeightRange.max;
    }
    if (props.assessment.currentWeight < props.assessment.idealWeightRange.min) {
      return props.assessment.idealWeightRange.min - props.assessment.currentWeight;
    }
    return 0;
  };

  return (
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">BMI 体脂评估</h3>
      </div>
      <div class="card-content">
        <div class="flex flex-col md:flex-row items-center gap-6">
          <div class="text-center">
            <div class="w-24 h-24 rounded-full bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center mx-auto mb-2">
              <span class="text-3xl font-bold text-gray-900">{props.assessment.bmi}</span>
            </div>
            <span class={`text-lg font-semibold ${props.assessment.categoryColor}`}>
              {props.assessment.category}
            </span>
          </div>

          <div class="flex-1 w-full">
            <div class="space-y-4">
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="text-gray-500">偏瘦</span>
                  <span class="text-gray-500">正常</span>
                  <span class="text-gray-500">偏重</span>
                  <span class="text-gray-500">肥胖</span>
                </div>
                <div class="h-3 bg-gray-200 rounded-full overflow-hidden flex">
                  <div class="h-full bg-blue-400" style={{ width: "20%" }} />
                  <div class="h-full bg-green-400" style={{ width: "30%" }} />
                  <div class="h-full bg-yellow-400" style={{ width: "25%" }} />
                  <div class="h-full bg-red-400" style={{ width: "25%" }} />
                </div>
                <div class="flex justify-between text-xs text-gray-400 mt-1">
                  <span>18.5</span>
                  <span>24</span>
                  <span>28</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span class="text-gray-500">理想体重范围</span>
                  <p class="font-medium text-gray-900">
                    {props.assessment.idealWeightRange.min} - {props.assessment.idealWeightRange.max} kg
                  </p>
                </div>
                <div>
                  <span class="text-gray-500">当前体重</span>
                  <p class="font-medium text-gray-900">{props.assessment.currentWeight} kg</p>
                </div>
              </div>

              {weightToGoal() > 0 && (
                <div class="bg-primary-50 rounded-lg p-3">
                  <p class="text-sm text-primary-700">
                    距离理想体重还需{" "}
                    <span class="font-semibold">{weightToGoal().toFixed(1)} kg</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MeasurementRecord: Component<{
  measurement: BodyMeasurement;
  isLatest?: boolean;
}> = (props) => {
  const [expanded, setExpanded] = createSignal(false);
  const assessment = () => getBMIAssessment(props.measurement.weight, props.measurement.height);

  return (
    <div class={`border rounded-xl ${props.isLatest ? "border-primary-200 bg-primary-50/30" : "border-gray-200 bg-white"}`}>
      <button
        onClick={() => setExpanded(!expanded())}
        class="w-full p-4 text-left"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            {props.isLatest && (
              <span class="badge badge-primary bg-primary-100 text-primary-700">最新</span>
            )}
            <div>
              <p class="font-medium text-gray-900">{formatDate(props.measurement.measuredAt)}</p>
              <p class="text-sm text-gray-500">
                体重 {props.measurement.weight}kg · BMI {props.measurement.bmi}
              </p>
            </div>
          </div>
          <svg
            class={`w-5 h-5 text-gray-400 transition-transform ${expanded() ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      <Show when={expanded()}>
        <div class="px-4 pb-4 pt-0 border-t border-gray-100">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">体重</p>
              <p class="text-lg font-semibold text-gray-900">{props.measurement.weight} kg</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">体脂率</p>
              <p class="text-lg font-semibold text-gray-900">
                {props.measurement.bodyFat ? `${props.measurement.bodyFat}%` : "-"}
              </p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">肌肉量</p>
              <p class="text-lg font-semibold text-gray-900">
                {props.measurement.muscleMass ? `${props.measurement.muscleMass} kg` : "-"}
              </p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">腰围</p>
              <p class="text-lg font-semibold text-gray-900">
                {props.measurement.waist ? `${props.measurement.waist} cm` : "-"}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">胸围</p>
              <p class="text-lg font-semibold text-gray-900">
                {props.measurement.chest ? `${props.measurement.chest} cm` : "-"}
              </p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">臀围</p>
              <p class="text-lg font-semibold text-gray-900">
                {props.measurement.hip ? `${props.measurement.hip} cm` : "-"}
              </p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">肩宽</p>
              <p class="text-lg font-semibold text-gray-900">
                {props.measurement.shoulder ? `${props.measurement.shoulder} cm` : "-"}
              </p>
            </div>
          </div>

          {props.measurement.notes && (
            <div class="mt-3 p-3 bg-yellow-50 rounded-lg">
              <p class="text-xs text-yellow-600 mb-1">备注</p>
              <p class="text-sm text-gray-700">{props.measurement.notes}</p>
            </div>
          )}
        </div>
      </Show>
    </div>
  );
};

const MeasurementsContent: Component<{ client: ClientWithDetails }> = (props) => {
  const sortedMeasurements = () =>
    [...props.client.measurements].sort(
      (a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
    );

  const latestMeasurement = () => sortedMeasurements()[0];
  const previousMeasurement = () => sortedMeasurements()[1];
  const comparison = () => calculateMeasurementComparison(props.client.measurements);
  const bmiAssessment = () =>
    latestMeasurement() ? getBMIAssessment(latestMeasurement()!.weight, latestMeasurement()!.height) : null;

  return (
    <div class="space-y-6">
      <StatGrid>
        <StatCard
          title="当前体重"
          value={latestMeasurement()?.weight || 0}
          unit="kg"
          change={comparison()?.weightChange}
          changePercent={comparison()?.weightChangePercent}
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
            </svg>
          }
          iconBg="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="体脂率"
          value={latestMeasurement()?.bodyFat || 0}
          unit="%"
          change={comparison()?.bodyFatChange}
          isPositiveGood={false}
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          iconBg="bg-orange-100 text-orange-600"
        />
        <StatCard
          title="肌肉量"
          value={latestMeasurement()?.muscleMass || 0}
          unit="kg"
          change={comparison()?.muscleMassChange}
          isPositiveGood={true}
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
          iconBg="bg-green-100 text-green-600"
        />
        <StatCard
          title="BMI"
          value={latestMeasurement()?.bmi || 0}
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          iconBg="bg-purple-100 text-purple-600"
        />
      </StatGrid>

      {previousMeasurement() && latestMeasurement() && (
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">阶段对比</h3>
            <p class="text-sm text-gray-500">
              {formatDate(previousMeasurement()!.measuredAt)} → {formatDate(latestMeasurement()!.measuredAt)}
            </p>
          </div>
          <div class="card-content">
            <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              <ComparisonCard
                title="体重"
                latest={latestMeasurement()!.weight}
                previous={previousMeasurement()!.weight}
                unit="kg"
              />
              <ComparisonCard
                title="体脂率"
                latest={latestMeasurement()!.bodyFat}
                previous={previousMeasurement()!.bodyFat}
                unit="%"
              />
              <ComparisonCard
                title="肌肉量"
                latest={latestMeasurement()!.muscleMass}
                previous={previousMeasurement()!.muscleMass}
                unit="kg"
                isPositiveGood={true}
              />
              <ComparisonCard
                title="腰围"
                latest={latestMeasurement()!.waist}
                previous={previousMeasurement()!.waist}
                unit="cm"
              />
              <ComparisonCard
                title="胸围"
                latest={latestMeasurement()!.chest}
                previous={previousMeasurement()!.chest}
                unit="cm"
                isPositiveGood={true}
              />
              <ComparisonCard
                title="臀围"
                latest={latestMeasurement()!.hip}
                previous={previousMeasurement()!.hip}
                unit="cm"
              />
            </div>
          </div>
        </div>
      )}

      {bmiAssessment() && <BMIAssessmentCard assessment={bmiAssessment()!} />}

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">身体维度对比</h3>
          </div>
          <div class="card-content">
            <div class="space-y-4">
              <ProgressCard
                title="腰围变化"
                current={latestMeasurement()?.waist || 0}
                total={previousMeasurement()?.waist || 100}
                unit="cm"
              />
              <ProgressCard
                title="体脂率变化"
                current={latestMeasurement()?.bodyFat || 0}
                total={previousMeasurement()?.bodyFat || 30}
                unit="%"
              />
              <ProgressCard
                title="肌肉量增长"
                current={latestMeasurement()?.muscleMass || 0}
                total={40}
                unit="kg"
              />
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header flex items-center justify-between">
            <h3 class="card-title">照片对比</h3>
            <span class="text-sm text-gray-500">即将上线</span>
          </div>
          <div class="card-content">
            <div class="grid grid-cols-3 gap-4">
              {["正面", "侧面", "背面"].map((angle) => (
                <div key={angle} class="text-center">
                  <div class="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center mb-2">
                    <svg
                      class="w-12 h-12 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <p class="text-sm text-gray-600">{angle}</p>
                </div>
              ))}
            </div>
            <p class="text-xs text-gray-400 text-center mt-4">
              上传体测照片，直观对比体型变化
            </p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header flex items-center justify-between">
          <h3 class="card-title">历史记录</h3>
          <span class="text-sm text-gray-500">{sortedMeasurements().length} 条记录</span>
        </div>
        <div class="card-content">
          <Show
            when={sortedMeasurements().length > 0}
            fallback={<EmptyMeasurements />}
          >
            <div class="space-y-3">
              {sortedMeasurements().map((m, index) => (
                <MeasurementRecord measurement={m} isLatest={index === 0} />
              ))}
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
};

export default function MeasurementsPage() {
  const params = useParams();

  const [client] = createResource(() => params.id, fetchClient);

  return (
    <Layout clientId={params.id}>
      <Suspense fallback={<LoadingSpinner />}>
        <Show when={client()}>
          <PageHeader
            title={`${client()!.name} - 体测数据`}
            subtitle="查看和对比体测变化趋势"
            actions={
              <div class="flex items-center gap-3">
                <A href={`/clients/${params.id}/progress`} class="btn btn-secondary btn-sm">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                  进度跟踪
                </A>
                <button class="btn btn-primary btn-sm">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  新增体测
                </button>
              </div>
            }
          />

          <MeasurementsContent client={client()!} />
        </Show>
      </Suspense>
    </Layout>
  );
}
