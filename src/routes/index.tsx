import { Component, createSignal, createEffect, onMount } from 'solid-js';
import { Layout, PageContainer } from '../components/layout/Layout';
import { SummaryCard, MetricCard } from '../components/dashboard/SummaryCard';
import { TimeSeriesChart, getParameterColor, getParameterLabel, getParameterUnit } from '../components/charts/TimeSeriesChart';
import { Loading } from '../components/ui/Loading';
import { getDashboardStats, getLatestReadings, mockSensors, generateWaterReadings, mockAlerts, mockFilters } from '../lib/mockData';
import { formatRelativeTime, formatDateTime, getStatusColor, getStatusText } from '../lib/utils';
import { AlertSeverity, AlertStatus, ParameterType } from '../generated/prisma';

const Dashboard: Component = () => {
  const [loading, setLoading] = createSignal(true);
  const [stats, setStats] = createSignal<ReturnType<typeof getDashboardStats> | null>(null);
  const [latestReadings, setLatestReadings] = createSignal<ReturnType<typeof getLatestReadings> | null>(null);
  const [recentAlerts, setRecentAlerts] = createSignal<typeof mockAlerts>([]);
  const [activeFilters, setActiveFilters] = createSignal<typeof mockFilters>([]);
  const [chartData, setChartData] = createSignal<any[]>([]);

  onMount(() => {
    setTimeout(() => {
      const dashboardStats = getDashboardStats();
      const readings = getLatestReadings();
      
      setStats(dashboardStats);
      setLatestReadings(readings);
      setRecentAlerts(mockAlerts.filter(a => a.status !== AlertStatus.RESOLVED));
      setActiveFilters(mockFilters.filter(f => f.isActive));
      
      const tempSensor = mockSensors.find(s => s.parameterType === ParameterType.TEMPERATURE);
      const phSensor = mockSensors.find(s => s.parameterType === ParameterType.PH);
      const chlorineSensor = mockSensors.find(s => s.parameterType === ParameterType.CHLORINE);
      
      if (tempSensor && phSensor && chlorineSensor) {
        const tempReadings = generateWaterReadings(tempSensor.id, tempSensor.parameterType, 1);
        const phReadings = generateWaterReadings(phSensor.id, phSensor.parameterType, 1);
        const chlorineReadings = generateWaterReadings(chlorineSensor.id, chlorineSensor.parameterType, 1);
        
        setChartData([
          {
            label: getParameterLabel(ParameterType.TEMPERATURE),
            data: tempReadings.slice(0, 24).map(r => ({ x: r.recordedAt, y: r.value })),
            borderColor: getParameterColor(ParameterType.TEMPERATURE),
            tension: 0.4,
            pointRadius: 2,
          },
          {
            label: getParameterLabel(ParameterType.PH),
            data: phReadings.slice(0, 24).map(r => ({ x: r.recordedAt, y: r.value })),
            borderColor: getParameterColor(ParameterType.PH),
            tension: 0.4,
            pointRadius: 2,
          },
          {
            label: getParameterLabel(ParameterType.CHLORINE),
            data: chlorineReadings.slice(0, 24).map(r => ({ x: r.recordedAt, y: r.value })),
            borderColor: getParameterColor(ParameterType.CHLORINE),
            tension: 0.4,
            pointRadius: 2,
          },
        ]);
      }
      
      setLoading(false);
    }, 800);
  });

  const getAlertSeverityBadge = (severity: AlertSeverity) => {
    switch (severity) {
      case AlertSeverity.INFO:
        return 'alert-badge info';
      case AlertSeverity.WARNING:
        return 'alert-badge warning';
      case AlertSeverity.CRITICAL:
        return 'alert-badge critical';
      default:
        return 'alert-badge info';
    }
  };

  const getAlertStatusBadge = (status: AlertStatus) => {
    switch (status) {
      case AlertStatus.OPEN:
        return 'alert-badge open';
      case AlertStatus.ACKNOWLEDGED:
        return 'alert-badge acknowledged';
      case AlertStatus.RESOLVED:
        return 'alert-badge resolved';
      default:
        return 'alert-badge open';
    }
  };

  if (loading()) {
    return (
      <Layout title="仪表盘">
        <Loading text="加载仪表盘数据..." />
      </Layout>
    );
  }

  return (
    <Layout title="仪表盘">
      <PageContainer
        title="系统概览"
        subtitle="实时监控泳池水质状态和滤芯寿命"
      >
        <div class="dashboard-grid">
          <SummaryCard
            label="异常告警"
            value={stats()?.anomalyCount || 0}
            icon="🚨"
            variant={(stats()?.anomalyCount || 0) > 0 ? 'danger' : 'success'}
            change={{
              value: '2 个新告警',
              type: 'negative',
              label: '过去24小时',
            }}
          />
          
          <SummaryCard
            label="活跃滤芯"
            value={stats()?.activeFilters || 0}
            icon="🧰"
            variant="info"
            subValue={`${mockFilters.filter(f => f.healthPercentage <= 30).length} 个需要关注`}
          />
          
          <SummaryCard
            label="待处理计划"
            value={stats()?.upcomingPlans || 0}
            icon="📅"
            variant="primary"
            change={{
              value: '1 个即将到期',
              type: 'warning' as any,
              label: '未来7天',
            }}
          />
          
          <SummaryCard
            label="传感器状态"
            value={`${stats()?.normalSensors || 0}/${mockSensors.length}`}
            icon="📡"
            variant="success"
            subValue="全部在线运行"
          />
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          {latestReadings()?.map(sensor => (
            <MetricCard
              key={sensor.id}
              title={sensor.name}
              value={sensor.latestValue}
              unit={sensor.unit}
              threshold={{
                min: sensor.thresholdMin,
                max: sensor.thresholdMax,
              }}
              icon={sensor.parameterType === ParameterType.PH ? '💧' :
                    sensor.parameterType === ParameterType.CHLORINE ? '🧪' :
                    sensor.parameterType === ParameterType.TEMPERATURE ? '🌡️' :
                    sensor.parameterType === ParameterType.TURBIDITY ? '💨' :
                    sensor.parameterType === ParameterType.TDS ? '⚗️' : '⚡'}
              lastUpdated={formatRelativeTime(sensor.lastUpdated)}
            />
          ))}
        </div>

        <div style="display: grid; grid-template-columns: 1fr; gap: 1.5rem;">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">24小时水质趋势</h3>
              <p class="card-subtitle">实时监测温度、pH值和余氯变化</p>
            </div>
            <div class="card-body">
              <TimeSeriesChart
                datasets={chartData()}
                title="水质指标趋势图"
                xAxisLabel="时间"
                height={300}
                showLegend={true}
              />
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem; margin-top: 2rem;">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">近期告警</h3>
              <p class="card-subtitle">未解决的系统告警</p>
            </div>
            <div class="card-body" style="padding: 0; max-height: 400px; overflow-y: auto;">
              {recentAlerts().length === 0 ? (
                <div style="padding: 2rem; text-align: center;">
                  <span style="font-size: 2rem;">✅</span>
                  <p style="margin-top: 0.5rem; color: var(--text-muted);">暂无未解决告警</p>
                </div>
              ) : (
                <table style="width: 100%; border-collapse: collapse;">
                  <thead style="position: sticky; top: 0; z-index: 10;">
                    <tr>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">告警</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">状态</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAlerts().map(alert => (
                      <tr key={alert.id} style="border-bottom: 1px solid var(--border-color);">
                        <td style="padding: 1rem;">
                          <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                              <span class={`alert-badge ${getAlertSeverityBadge(alert.severity)}`}>{alert.severity}</span>
                              <span style="font-size: 0.875rem; font-weight: 500;">{alert.title}</span>
                            </div>
                            {alert.description && (
                              <span style="font-size: 0.75rem; color: var(--text-muted);">{alert.description}</span>
                            )}
                          </div>
                        </td>
                        <td style="padding: 1rem;">
                          <span class={`alert-badge ${getAlertStatusBadge(alert.status)}`}>{alert.status}</span>
                        </td>
                        <td style="padding: 1rem;">
                          <span style="font-size: 0.75rem; color: var(--text-muted);">
                            {formatRelativeTime(alert.createdAt)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">滤芯状态</h3>
              <p class="card-subtitle">各滤芯剩余寿命进度</p>
            </div>
            <div class="card-body">
              <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                {activeFilters().map(filter => {
                  const healthPercent = filter.healthPercentage;
                  const statusColor = getStatusColor(healthPercent);
                  
                  return (
                    <div key={filter.id} style="display: flex; flex-direction: column; gap: 0.75rem;">
                      <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                          <div style="font-size: 0.875rem; font-weight: 500;">{filter.name}</div>
                          <div style="font-size: 0.75rem; color: var(--text-muted);">{filter.type}</div>
                        </div>
                        <div style="text-align: right;">
                          <div style="font-size: 1rem; font-weight: 600; color: var(--text-primary);">
                            {healthPercent.toFixed(1)}%
                          </div>
                          <span class={`badge badge-${statusColor}`}>{getStatusText(healthPercent)}</span>
                        </div>
                      </div>
                      <div class="progress-container">
                        <div 
                          class={`progress-bar ${statusColor}`}
                          style={{ width: `${healthPercent}%` }}
                        ></div>
                      </div>
                      <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted);">
                        <span>上次更换: {formatDateTime(filter.lastReplacementDate)}</span>
                        <span>预计更换: {formatDateTime(filter.estimatedReplaceDate)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </Layout>
  );
};

export default Dashboard;
