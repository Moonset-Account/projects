import { Component, createResource, createSignal, Suspense } from "solid-js";
import { A } from "@solidjs/router";
import { Layout, PageHeader } from "~/components/Layout";
import { LoadingSpinner } from "~/components/ui/Loading";
import { EmptyClients } from "~/components/ui/Empty";
import { StatCard, StatGrid } from "~/components/StatCard";
import { formatDate, calculateAge } from "~/lib/utils";
import type { Client, BodyMeasurement, Course } from "~/lib/types";

interface ClientWithDetails extends Client {
  measurements: BodyMeasurement[];
  courses: Course[];
}

async function fetchClients(): Promise<ClientWithDetails[]> {
  const response = await fetch("/api/clients");
  if (!response.ok) {
    throw new Error("Failed to fetch clients");
  }
  return response.json();
}

const ClientCard: Component<{ client: ClientWithDetails }> = (props) => {
  const latestMeasurement = () => props.client.measurements[0];
  const activeCourse = () => props.client.courses.find((c) => c.isActive);
  const age = () => calculateAge(props.client.birthDate);

  return (
    <A href={`/clients/${props.client.id}/measurements`} class="block group">
      <div class="stat-card hover:shadow-lg transition-shadow cursor-pointer">
        <div class="flex items-start gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {props.client.name.charAt(0)}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <h3 class="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                {props.client.name}
              </h3>
              <span class="badge badge-info">
                {props.client.gender === "男" ? "男" : "女"}
              </span>
              <span class="text-sm text-gray-500">{age()}岁</span>
            </div>
            <div class="flex flex-wrap gap-3 text-sm text-gray-500">
              {latestMeasurement() && (
                <>
                  <span>
                    体重: <span class="font-medium text-gray-700">{latestMeasurement()!.weight}kg</span>
                  </span>
                  <span>
                    BMI: <span class="font-medium text-gray-700">{latestMeasurement()!.bmi}</span>
                  </span>
                </>
              )}
              {activeCourse() && (
                <span>
                  课时: <span class="font-medium text-gray-700">
                    {activeCourse()!.usedSessions}/{activeCourse()!.totalSessions}
                  </span>
                </span>
              )}
            </div>
          </div>
          <svg
            class="w-5 h-5 text-gray-400 group-hover:text-primary-500 transition-colors flex-shrink-0 mt-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
        {latestMeasurement() && (
          <div class="mt-4 pt-4 border-t border-gray-100">
            <p class="text-xs text-gray-500">
              上次体测: {formatDate(latestMeasurement()!.measuredAt)}
            </p>
          </div>
        )}
      </div>
    </A>
  );
};

const ClientsContent: Component = () => {
  const [clients] = createResource(fetchClients);

  return (
    <Suspense fallback={<LoadingSpinner />}>
      {clients.loading && <LoadingSpinner />}
      {clients.error && (
        <div class="text-center py-12">
          <p class="text-red-500">加载失败，请刷新页面重试</p>
        </div>
      )}
      {clients() && clients()!.length === 0 && (
        <EmptyClients
          action={
            <button class="btn btn-primary btn-md">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              添加学员
            </button>
          }
        />
      )}
      {clients() && clients()!.length > 0 && (
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clients()!.map((client) => (
            <ClientCard client={client} />
          ))}
        </div>
      )}
    </Suspense>
  );
};

export default function Index() {
  return (
    <Layout>
      <PageHeader
        title="学员管理"
        subtitle="管理所有学员的体测数据和课程信息"
        actions={
          <button class="btn btn-primary btn-md">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            添加学员
          </button>
        }
      />

      <StatGrid class="mb-8">
        <StatCard
          title="总学员数"
          value="1"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          iconBg="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="活跃课程"
          value="1"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
          iconBg="bg-green-100 text-green-600"
        />
        <StatCard
          title="本月课时"
          value="32"
          unit="节"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          iconBg="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          title="本月收入"
          value="¥0"
          icon={
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          iconBg="bg-purple-100 text-purple-600"
        />
      </StatGrid>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">学员列表</h2>
        </div>
        <div class="card-content">
          <ClientsContent />
        </div>
      </div>
    </Layout>
  );
}
