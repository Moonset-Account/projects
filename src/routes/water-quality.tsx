import { Component, createSignal, createEffect, onMount, createMemo } from 'solid-js';
import { Layout, PageContainer } from '../components/layout/Layout';
import { TimeSeriesChart, getParameterColor, getParameterLabel, getParameterUnit } from '../components/charts/TimeSeriesChart';
import { Loading } from '../components/ui/Loading';
import { Empty } from '../components/ui/Empty';
import { Error } from '../components/ui/Error';
import { mockSensors, generateWaterReadings, WaterReading, Sensor } from '../lib/mockData';
import { formatDateTime, formatRelativeTime, getTimeRange, isValueInRange } from '../lib/utils';
import { ParameterType } from '../generated/prisma';

type TimeRange = '1h' | '6h' | '12h' | '24h' | '7d' | '30d';

interface SelectedParameter {
  id: string;
  parameterType: ParameterType;
  name: string;
  enabled: boolean;
}

const WaterQualityPage: Component = () => {
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [timeRange, setTimeRange] = createSignal<TimeRange>('24h');
  const [readings, setReadings] = createSignal<WaterReading[]>([]);
  const [sensors, setSensors] = createSignal<Sensor[]>([]);
  const [selectedParameters, setSelectedParameters] = createSignal<SelectedParameter[]>([]);
  const [selectedReading, setSelectedReading] = createSignal<WaterReading | null>(null);
  const [showModal, setShowModal] = createSignal(false);

  const timeRangeOptions: { value: TimeRange; label: string }[] = [
    { value: '1h', label: '1小时' },
    { value: '6h', label: '6小时' },
    { value: '12h', label: '12小时' },
    { value: '24h', label: '24小时' },
    { value: '7d', label: '7天' },
    { value: '30d', label: '30天' },
  ];

  const getDaysFromTimeRange = (range: TimeRange): number => {
    switch (range) {
      case '1h':
      case '6h':
      case '12h':
      case '24h':
        return 1;
      case '7d':
        return 7;
      case '30d':
        return 30;
      default:
        return 1;
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 600));

      setSensors(mockSensors);
      
      const selectedParams = mockSensors.map(sensor => ({
        id: sensor.id,
        parameterType: sensor.parameterType,
        name: sensor.name,
        enabled: sensor.parameterType === ParameterType.PH || 
                 sensor.parameterType === ParameterType.CHLORINE ||
                 sensor.parameterType === ParameterType.TEMPERATURE,
      }));
      setSelectedParameters(selectedParams);

      const allReadings: WaterReading[] = [];
      const days = getDaysFromTimeRange(timeRange());
      
      for (const sensor of mockSensors) {
        const sensorReadings = generateWaterReadings(sensor.id, sensor.parameterType, days);
        allReadings.push(...sensorReadings);
      }
      
      setReadings(allReadings);
      setLoading(false);
    } catch (err) {
      setError('加载数据时发生错误');
      setLoading(false);
    }
  };

  onMount(() => {
    loadData();
  });

  createEffect(() => {
    loadData();
  });

  const toggleParameter = (sensorId: string) => {
    setSelectedParameters(prev => 
      prev.map(p => 
        p.id === sensorId ? { ...p, enabled: !p.enabled } : p
      )
    );
  };

  const chartDatasets = createMemo(() => {
    const enabledParameters = selectedParameters().filter(p => p.enabled);
    if (enabledParameters.length === 0) return [];

    return enabledParameters.map(param => {
      const paramReadings = readings().filter(r => r.sensorId === param.id);
      const sensor = sensors().find(s => s.id === param.id);
      
      return {
        label: getParameterLabel(param.parameterType),
        data: paramReadings
          .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
          .map(r => ({ x: r.recordedAt, y: r.value })),
        borderColor: getParameterColor(param.parameterType),
        backgroundColor: `${getParameterColor(param.parameterType)}15`,
        fill: false,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 5,
        borderWidth: 2,
      };
    });
  });

  const thresholds = createMemo(() => {
    const enabledParameters = selectedParameters().filter(p => p.enabled);
    if (enabledParameters.length === 0) return [];

    const thresholdsList: { value: number; label: string; color: string; type: 'min' | 'max' }[] = [];
    
    enabledParameters.forEach(param => {
      const sensor = sensors().find(s => s.id === param.id);
      if (sensor) {
        thresholdsList.push({
          value: sensor.thresholdMin,
          label: `${getParameterLabel(param.parameterType)} 下限`,
          color: getParameterColor(param.parameterType),
          type: 'min',
        });
        thresholdsList.push({
          value: sensor.thresholdMax,
          label: `${getParameterLabel(param.parameterType)} 上限`,
          color: getParameterColor(param.parameterType),
          type: 'max',
        });
      }
    });

    return thresholdsList;
  });

  const latestReadings = createMemo(() => {
    const latest: { sensor: Sensor; reading: WaterReading; isNormal: boolean }[] = [];
    
    sensors().forEach(sensor => {
      const sensorReadings = readings()
        .filter(r => r.sensorId === sensor.id)
        .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
      
      if (sensorReadings.length > 0) {
        const latestReading = sensorReadings[0];
        latest.push({
          sensor,
          reading: latestReading,
          isNormal: isValueInRange(latestReading.value, sensor.thresholdMin, sensor.thresholdMax),
        });
      }
    });

    return latest;
  });

  const anomalyReadings = createMemo(() => {
    return readings()
      .filter(r => r.isAnomaly)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
      .slice(0, 20);
  });

  const handleReadingClick = (reading: WaterReading) => {
    setSelectedReading(reading);
    setShowModal(true);
  };

  const getParameterIcon = (parameterType: ParameterType) => {
    switch (parameterType) {
      case ParameterType.PH: return '💧';
      case ParameterType.CHLORINE: return '🧪';
      case ParameterType.TEMPERATURE: return '🌡️';
      case ParameterType.TURBIDITY: return '💨';
      case ParameterType.TDS: return '⚗️';
      case ParameterType.ORP: return '⚡';
      default: return '📊';
    }
  };

  if (loading()) {
    return (
      <Layout title="水质监测">
        <Loading text="加载水质监测数据..." />
      </Layout>
    );
  }

  if (error()) {
    return (
      <Layout title="水质监测">
        <Error 
          title="加载失败" 
          message={error()!}
          onRetry={loadData}
        />
      </Layout>
    );
  }

  return (
    <Layout title="水质监测">
      <PageContainer
        title="水质参数监测"
        subtitle="实时监控泳池水质各项指标，支持多维度数据分析"
        actions={
          <button 
            class="btn btn-primary"
            onClick={loadData}
          >
            🔄 刷新数据
          </button>
        }
      >
        <div class="filters-bar">
          <div class="filter-group">
            <label class="filter-label">时间范围:</label>
            <div style="display: flex; gap: 0.25rem;">
              {timeRangeOptions.map(option => (
                <button
                  key={option.value}
                  class={`btn ${timeRange() === option.value ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => setTimeRange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          
          <div class="filter-group">
            <label class="filter-label">显示参数:</label>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              {selectedParameters().map(param => (
                <button
                  key={param.id}
                  class={`btn ${param.enabled ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => toggleParameter(param.id)}
                  style={{
                    '--btn-color': getParameterColor(param.parameterType),
                  }}
                >
                  <span style="margin-right: 0.25rem;">{getParameterIcon(param.parameterType)}</span>
                  {getParameterLabel(param.parameterType)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          {latestReadings().map(item => (
            <div 
              key={item.sensor.id}
              class="card"
              style={{
                borderLeft: `4px solid ${item.isNormal ? 'var(--success-color)' : 'var(--danger-color)'}`,
              }}
            >
              <div class="card-body" style="padding: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                      <span style="font-size: 1.25rem;">{getParameterIcon(item.sensor.parameterType)}</span>
                      <span style="font-size: 0.875rem; font-weight: 500;">{item.sensor.name}</span>
                    </div>
                    <span 
                      class={`badge badge-${item.isNormal ? 'success' : 'danger'}`}
                    >
                      {item.isNormal ? '正常' : '异常'}
                    </span>
                  </div>
                  <div style="text-align: right;">
                    <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">
                      {item.reading.value.toFixed(2)}
                    </div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">
                      {item.sensor.unit}
                    </div>
                  </div>
                </div>
                <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem;">
                  <div style="display: flex; justify-content: space-between;">
                    <span>阈值范围: {item.sensor.thresholdMin} - {item.sensor.thresholdMax} {item.sensor.unit}</span>
                    <span>{formatRelativeTime(item.reading.recordedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div class="card" style="margin-bottom: 2rem;">
          <div class="card-header">
            <h3 class="card-title">水质指标趋势图</h3>
            <p class="card-subtitle">
              {timeRangeOptions.find(o => o.value === timeRange())?.label}内各参数变化趋势
              {selectedParameters().filter(p => p.enabled).length === 0 && ' - 请选择要显示的参数'}
            </p>
          </div>
          <div class="card-body">
            {chartDatasets().length === 0 ? (
              <Empty
                icon="📊"
                title="暂无图表数据"
                message="请选择至少一个参数以显示趋势图"
                action={
                  <button 
                    class="btn btn-primary"
                    onClick={() => {
                      setSelectedParameters(prev => 
                        prev.map(p => ({ ...p, enabled: true }))
                      );
                    }}
                  >
                    显示所有参数
                  </button>
                }
              />
            ) : (
              <TimeSeriesChart
                datasets={chartDatasets()}
                title={`${timeRangeOptions.find(o => o.value === timeRange())?.label}水质趋势`}
                xAxisLabel="时间"
                yAxisLabel="数值"
                height={400}
                showLegend={true}
                showGrid={true}
              />
            )}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem;">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">异常读数记录</h3>
              <p class="card-subtitle">超出阈值范围的异常读数</p>
            </div>
            <div class="card-body" style="padding: 0; max-height: 450px; overflow-y: auto;">
              {anomalyReadings().length === 0 ? (
                <div style="padding: 3rem; text-align: center;">
                  <span style="font-size: 3rem;">✅</span>
                  <p style="margin-top: 1rem; color: var(--text-muted);">当前时间范围内无异常读数</p>
                </div>
              ) : (
                <table style="width: 100%; border-collapse: collapse;">
                  <thead style="position: sticky; top: 0; z-index: 10;">
                    <tr>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">参数</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">数值</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">阈值</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anomalyReadings().map(reading => {
                      const sensor = sensors().find(s => s.id === reading.sensorId);
                      return (
                        <tr 
                          key={reading.id} 
                          style={{ 
                            borderBottom: '1px solid var(--border-color)', 
                            cursor: 'pointer',
                            backgroundColor: 'var(--danger-light)',
                          }}
                          onClick={() => handleReadingClick(reading)}
                        >
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                              <span>{getParameterIcon(reading.parameterType)}</span>
                              <span style="font-size: 0.875rem; font-weight: 500;">
                                {getParameterLabel(reading.parameterType)}
                              </span>
                            </div>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span style="font-weight: 600; color: var(--danger-color);">
                              {reading.value.toFixed(2)} {reading.unit}
                            </span>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">
                              {sensor?.thresholdMin} - {sensor?.thresholdMax} {reading.unit}
                            </span>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">
                              {formatDateTime(reading.recordedAt)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">传感器详情</h3>
              <p class="card-subtitle">各传感器配置和状态</p>
            </div>
            <div class="card-body" style="padding: 0; max-height: 450px; overflow-y: auto;">
              <table style="width: 100%; border-collapse: collapse;">
                <thead style="position: sticky; top: 0; z-index: 10;">
                  <tr>
                    <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">传感器</th>
                    <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">单位</th>
                    <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">阈值范围</th>
                    <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {sensors().map(sensor => (
                    <tr key={sensor.id} style={{ borderBottom: '1px solid var(--border-color);' }}>
                      <td style="padding: 0.75rem 1rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                          <span style="font-size: 1.25rem;">{getParameterIcon(sensor.parameterType)}</span>
                          <div>
                            <div style="font-size: 0.875rem; font-weight: 500;">{sensor.name}</div>
                            {sensor.description && (
                              <div style="font-size: 0.75rem; color: var(--text-muted);">{sensor.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style="padding: 0.75rem 1rem;">
                        <span style="font-size: 0.875rem; font-weight: 500;">{sensor.unit}</span>
                      </td>
                      <td style="padding: 0.75rem 1rem;">
                        <span style="font-size: 0.875rem;">
                          {sensor.thresholdMin} - {sensor.thresholdMax}
                        </span>
                      </td>
                      <td style="padding: 0.75rem 1rem;">
                        <span 
                          class={`badge badge-${sensor.isActive ? 'success' : 'secondary'}`}
                        >
                          {sensor.isActive ? '在线' : '离线'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {showModal() && selectedReading() && (
          <div class="modal-backdrop" onClick={() => setShowModal(false)}>
            <div class="modal" onClick={(e) => e.stopPropagation()}>
              <div class="modal-header">
                <h3 class="modal-title">异常读数详情</h3>
                <button 
                  class="modal-close"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>
              <div class="modal-body">
                {(() => {
                  const reading = selectedReading()!;
                  const sensor = sensors().find(s => s.id === reading.sensorId);
                  
                  return (
                    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="card" style="background-color: var(--danger-light);">
                          <div class="card-body" style="padding: 1rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem;">异常数值</div>
                            <div style="font-size: 2rem; font-weight: 700; color: var(--danger-color);">
                              {reading.value.toFixed(2)} <span style="font-size: 1rem; font-weight: 400;">{reading.unit}</span>
                            </div>
                          </div>
                        </div>
                        <div class="card">
                          <div class="card-body" style="padding: 1rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem;">阈值范围</div>
                            <div style="font-size: 1.25rem; font-weight: 600; color: var(--text-primary);">
                              {sensor?.thresholdMin} - {sensor?.thresholdMax} {reading.unit}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem; background-color: var(--bg-tertiary); border-radius: var(--radius-md);">
                          <span style="font-size: 1.25rem;">{getParameterIcon(reading.parameterType)}</span>
                          <div>
                            <div style="font-weight: 500;">{getParameterLabel(reading.parameterType)}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">{sensor?.name}</div>
                          </div>
                        </div>

                        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                          <div style="display: flex; justify-content: space-between;">
                            <span style="font-size: 0.875rem; color: var(--text-muted);">记录时间:</span>
                            <span style="font-size: 0.875rem; font-weight: 500;">
                              {formatDateTime(reading.recordedAt)}
                            </span>
                          </div>
                          <div style="display: flex; justify-content: space-between;">
                            <span style="font-size: 0.875rem; color: var(--text-muted);">记录方式:</span>
                            <span style="font-size: 0.875rem; font-weight: 500;">
                              {reading.isManual ? '人工录入' : '传感器自动'}
                            </span>
                          </div>
                        </div>

                        {reading.notes && (
                          <div style="padding: 0.75rem; background-color: var(--warning-light); border-radius: var(--radius-md);">
                            <div style="font-size: 0.75rem; color: var(--warning-color); font-weight: 500; margin-bottom: 0.25rem;">
                              ⚠️ 异常说明
                            </div>
                            <div style="font-size: 0.875rem; color: var(--text-primary);">
                              {reading.notes}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div class="modal-footer">
                <button class="btn btn-secondary" onClick={() => setShowModal(false)}>
                  关闭
                </button>
                <button class="btn btn-primary">
                  添加备注
                </button>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </Layout>
  );
};

export default WaterQualityPage;
