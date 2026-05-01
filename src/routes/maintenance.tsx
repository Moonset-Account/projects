import { Component, createSignal, createMemo, onMount, createEffect } from 'solid-js';
import { Layout, PageContainer } from '../components/layout/Layout';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { Loading } from '../components/ui/Loading';
import { Empty } from '../components/ui/Empty';
import { Error } from '../components/ui/Error';
import { 
  mockFilters, 
  mockMaintenancePlans, 
  mockMaintenanceRecords, 
  mockAlerts,
  Filter,
  MaintenancePlan,
  MaintenanceRecord,
  Alert
} from '../lib/mockData';
import { 
  formatDate, 
  formatDateTime, 
  formatRelativeTime,
  formatCurrency,
  getStatusColor,
  getStatusText,
  isToday,
  isPast,
  isFuture,
  addDays,
  subDays
} from '../lib/utils';
import { MaintenanceType, AlertSeverity, AlertStatus } from '../generated/prisma';

type TabType = 'plans' | 'records' | 'filters' | 'alerts';
type CalendarView = 'month' | 'week';

const MaintenancePage: Component = () => {
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [activeTab, setActiveTab] = createSignal<TabType>('plans');
  const [calendarView, setCalendarView] = createSignal<CalendarView>('month');
  const [currentDate, setCurrentDate] = createSignal(new Date());
  const [filters, setFilters] = createSignal<Filter[]>([]);
  const [plans, setPlans] = createSignal<MaintenancePlan[]>([]);
  const [records, setRecords] = createSignal<MaintenanceRecord[]>([]);
  const [alerts, setAlerts] = createSignal<Alert[]>([]);
  const [selectedPlan, setSelectedPlan] = createSignal<MaintenancePlan | null>(null);
  const [showModal, setShowModal] = createSignal(false);

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'plans', label: '维保计划', icon: '📅' },
    { id: 'records', label: '维保记录', icon: '📋' },
    { id: 'filters', label: '滤芯寿命', icon: '🧰' },
    { id: 'alerts', label: '告警列表', icon: '🚨' },
  ];

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      setFilters(mockFilters);
      setPlans(mockMaintenancePlans);
      setRecords(mockMaintenanceRecords);
      setAlerts(mockAlerts);
      setLoading(false);
    } catch (err) {
      setError('加载数据时发生错误');
      setLoading(false);
    }
  };

  onMount(() => {
    loadData();
  });

  const stats = createMemo(() => {
    const activeFilters = filters().filter(f => f.isActive);
    const upcomingPlans = plans().filter(p => !p.isCompleted && isFuture(p.scheduledDate));
    const criticalFilters = activeFilters.filter(f => f.healthPercentage <= 20);
    const openAlerts = alerts().filter(a => a.status !== AlertStatus.RESOLVED);

    return {
      activeFilters: activeFilters.length,
      upcomingPlans: upcomingPlans.length,
      criticalFilters: criticalFilters.length,
      openAlerts: openAlerts.length,
    };
  });

  const calendarDays = createMemo(() => {
    const date = currentDate();
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const startOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const days: { date: Date; isCurrentMonth: boolean; plans: MaintenancePlan[] }[] = [];
    
    for (let i = startOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push({
        date: d,
        isCurrentMonth: false,
        plans: plans().filter(p => {
          const planDate = new Date(p.scheduledDate);
          return planDate.getDate() === d.getDate() &&
                 planDate.getMonth() === d.getMonth() &&
                 planDate.getFullYear() === d.getFullYear();
        }),
      });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      days.push({
        date: d,
        isCurrentMonth: true,
        plans: plans().filter(p => {
          const planDate = new Date(p.scheduledDate);
          return planDate.getDate() === d.getDate() &&
                 planDate.getMonth() === d.getMonth() &&
                 planDate.getFullYear() === d.getFullYear();
        }),
      });
    }
    
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: d,
        isCurrentMonth: false,
        plans: plans().filter(p => {
          const planDate = new Date(p.scheduledDate);
          return planDate.getDate() === d.getDate() &&
                 planDate.getMonth() === d.getMonth() &&
                 planDate.getFullYear() === d.getFullYear();
        }),
      });
    }
    
    return days;
  });

  const getMaintenanceTypeLabel = (type: MaintenanceType): string => {
    const labels: Record<MaintenanceType, string> = {
      [MaintenanceType.FILTER_REPLACEMENT]: '滤芯更换',
      [MaintenanceType.FILTER_CLEANING]: '滤芯清洗',
      [MaintenanceType.WATER_TEST]: '水质检测',
      [MaintenanceType.CHEMICAL_ADDITION]: '药剂添加',
      [MaintenanceType.EQUIPMENT_INSPECTION]: '设备巡检',
    };
    return labels[type] || type;
  };

  const getMaintenanceTypeIcon = (type: MaintenanceType): string => {
    const icons: Record<MaintenanceType, string> = {
      [MaintenanceType.FILTER_REPLACEMENT]: '🔄',
      [MaintenanceType.FILTER_CLEANING]: '🧼',
      [MaintenanceType.WATER_TEST]: '🔬',
      [MaintenanceType.CHEMICAL_ADDITION]: '💊',
      [MaintenanceType.EQUIPMENT_INSPECTION]: '🔍',
    };
    return icons[type] || '📋';
  };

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

  const navigateMonth = (direction: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  const handlePlanClick = (plan: MaintenancePlan) => {
    setSelectedPlan(plan);
    setShowModal(true);
  };

  if (loading()) {
    return (
      <Layout title="维保计划">
        <Loading text="加载维保数据..." />
      </Layout>
    );
  }

  if (error()) {
    return (
      <Layout title="维保计划">
        <Error 
          title="加载失败" 
          message={error()!}
          onRetry={loadData}
        />
      </Layout>
    );
  }

  return (
    <Layout title="维保计划">
      <PageContainer
        title="维保计划管理"
        subtitle="管理泳池维保计划、滤芯寿命预测和告警处理"
        actions={
          <button class="btn btn-primary">
            ➕ 新建维保计划
          </button>
        }
      >
        <div class="dashboard-grid">
          <SummaryCard
            label="活跃滤芯"
            value={stats().activeFilters}
            icon="🧰"
            variant="info"
            subValue={`${stats().criticalFilters} 个即将到期`}
          />
          
          <SummaryCard
            label="待执行计划"
            value={stats().upcomingPlans}
            icon="📅"
            variant="primary"
            change={{
              value: '2 个即将到期',
              type: 'warning' as any,
              label: '未来7天',
            }}
          />
          
          <SummaryCard
            label="待处理告警"
            value={stats().openAlerts}
            icon="🚨"
            variant={stats().openAlerts > 0 ? 'warning' : 'success'}
            change={{
              value: '1 个严重告警',
              type: 'negative',
              label: '需要关注',
            }}
          />
          
          <SummaryCard
            label="本月维保记录"
            value={records().length}
            icon="📋"
            variant="success"
            subValue="共记录4次维护"
          />
        </div>

        <div class="card" style="margin-bottom: 1.5rem;">
          <div class="card-body" style="padding: 0.5rem 1rem;">
            <div class="tabs">
              {tabs.map(tab => (
                <div
                  key={tab.id}
                  class={`tab-item ${activeTab() === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span style="margin-right: 0.25rem;">{tab.icon}</span>
                  {tab.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {activeTab() === 'plans' && (
          <div>
            <div class="card" style="margin-bottom: 1.5rem;">
              <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <h3 class="card-title">维保计划日历</h3>
                  <p class="card-subtitle">查看和管理所有维保计划</p>
                </div>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                  <button 
                    class="btn btn-secondary btn-sm"
                    onClick={() => navigateMonth(-1)}
                  >
                    ◀
                  </button>
                  <span style="font-weight: 600; min-width: 120px; text-align: center;">
                    {formatDate(currentDate(), 'yyyy年MM月')}
                  </span>
                  <button 
                    class="btn btn-secondary btn-sm"
                    onClick={() => navigateMonth(1)}
                  >
                    ▶
                  </button>
                  <button 
                    class="btn btn-secondary btn-sm"
                    onClick={() => setCurrentDate(new Date())}
                  >
                    今天
                  </button>
                </div>
              </div>
              <div class="card-body">
                <div class="calendar-header">
                  {['日', '一', '二', '三', '四', '五', '六'].map(day => (
                    <div key={day} class="calendar-day-header">
                      {day}
                    </div>
                  ))}
                </div>
                <div class="calendar-grid">
                  {calendarDays().map((day, idx) => (
                    <div
                      key={idx}
                      class={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${isToday(day.date) ? 'today' : ''}`}
                      onClick={() => {
                        const dayPlans = plans().filter(p => {
                          const planDate = new Date(p.scheduledDate);
                          return planDate.getDate() === day.date.getDate() &&
                                 planDate.getMonth() === day.date.getMonth() &&
                                 planDate.getFullYear() === day.date.getFullYear();
                        });
                        if (dayPlans.length > 0) {
                          setSelectedPlan(dayPlans[0]);
                          setShowModal(true);
                        }
                      }}
                    >
                      <div class="calendar-day-number">
                        {day.date.getDate()}
                      </div>
                      <div class="calendar-day-events">
                        {day.plans.slice(0, 3).map((plan, planIdx) => (
                          <div 
                            key={planIdx}
                            class={`calendar-event-dot ${
                              plan.type === MaintenanceType.FILTER_REPLACEMENT ? 'danger' :
                              plan.type === MaintenanceType.WATER_TEST ? 'warning' : 'primary'
                            }`}
                          ></div>
                        ))}
                        {day.plans.length > 3 && (
                          <span style="font-size: 0.625rem; color: var(--text-muted);">
                            +{day.plans.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="card-title">即将执行的计划</h3>
                <p class="card-subtitle">按时间排序的维保计划列表</p>
              </div>
              <div class="card-body" style="padding: 0; max-height: 400px; overflow-y: auto;">
                {plans().length === 0 ? (
                  <Empty
                    icon="📅"
                    title="暂无维保计划"
                    message="点击新建按钮创建第一个维保计划"
                  />
                ) : (
                  <table style="width: 100%; border-collapse: collapse;">
                    <thead style="position: sticky; top: 0; z-index: 10;">
                      <tr>
                        <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">计划名称</th>
                        <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">类型</th>
                        <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">计划时间</th>
                        <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">状态</th>
                        <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plans()
                        .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
                        .map(plan => (
                          <tr key={plan.id} style={{ borderBottom: '1px solid var(--border-color);' }}>
                            <td style="padding: 0.75rem 1rem;">
                              <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                                <div style="font-weight: 500;">{plan.title}</div>
                                {plan.description && (
                                  <div style="font-size: 0.75rem; color: var(--text-muted);">{plan.description}</div>
                                )}
                                {plan.isRecurring && (
                                  <span class="badge badge-info">重复: {plan.recurrencePattern}</span>
                                )}
                              </div>
                            </td>
                            <td style="padding: 0.75rem 1rem;">
                              <div style="display: flex; align-items: center; gap: 0.5rem;">
                                <span>{getMaintenanceTypeIcon(plan.type)}</span>
                                <span>{getMaintenanceTypeLabel(plan.type)}</span>
                              </div>
                            </td>
                            <td style="padding: 0.75rem 1rem;">
                              <div style="display: flex; flex-direction: column; gap: 0.125rem;">
                                <span style="font-size: 0.875rem;">{formatDate(plan.scheduledDate, 'yyyy-MM-dd')}</span>
                                <span style="font-size: 0.75rem; color: var(--text-muted);">
                                  {formatRelativeTime(plan.scheduledDate)}
                                </span>
                              </div>
                            </td>
                            <td style="padding: 0.75rem 1rem;">
                              <span 
                                class={`badge badge-${
                                  plan.isCompleted ? 'success' :
                                  isPast(plan.scheduledDate) ? 'danger' : 'primary'
                                }`}
                              >
                                {plan.isCompleted ? '已完成' : 
                                 isPast(plan.scheduledDate) ? '已逾期' : '待执行'}
                              </span>
                            </td>
                            <td style="padding: 0.75rem 1rem;">
                              <div style="display: flex; gap: 0.25rem;">
                                <button 
                                  class="btn btn-secondary btn-sm"
                                  onClick={() => handlePlanClick(plan)}
                                >
                                  查看
                                </button>
                                {!plan.isCompleted && (
                                  <button class="btn btn-primary btn-sm">
                                    执行
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab() === 'records' && (
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">维保记录</h3>
              <p class="card-subtitle">历史维保操作记录</p>
            </div>
            <div class="card-body" style="padding: 0; max-height: 500px; overflow-y: auto;">
              {records().length === 0 ? (
                <Empty
                  icon="📋"
                  title="暂无维保记录"
                  message="完成维保操作后将自动生成记录"
                />
              ) : (
                <table style="width: 100%; border-collapse: collapse;">
                  <thead style="position: sticky; top: 0; z-index: 10;">
                    <tr>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">操作名称</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">类型</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">执行人员</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">执行时间</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">费用</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records()
                      .sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime())
                      .map(record => (
                        <tr key={record.id} style={{ borderBottom: '1px solid var(--border-color);' }}>
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                              <div style="font-weight: 500;">{record.title}</div>
                              {record.description && (
                                <div style="font-size: 0.75rem; color: var(--text-muted);">{record.description}</div>
                              )}
                              {record.notes && (
                                <div style="font-size: 0.75rem; color: var(--text-secondary);">
                                  📝 {record.notes}
                                </div>
                              )}
                            </div>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                              <span>{getMaintenanceTypeIcon(record.type)}</span>
                              <span>{getMaintenanceTypeLabel(record.type)}</span>
                            </div>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span style="font-size: 0.875rem;">{record.performedBy || '-'}</span>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; flex-direction: column; gap: 0.125rem;">
                              <span style="font-size: 0.875rem;">{formatDateTime(record.performedAt)}</span>
                              <span style="font-size: 0.75rem; color: var(--text-muted);">
                                {formatRelativeTime(record.performedAt)}
                              </span>
                            </div>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span style="font-weight: 500;">
                              {record.cost !== null && record.cost > 0 ? formatCurrency(record.cost) : '-'}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab() === 'filters' && (
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">滤芯寿命监控</h3>
              <p class="card-subtitle">实时监控各滤芯剩余寿命</p>
            </div>
            <div class="card-body">
              {filters().length === 0 ? (
                <Empty
                  icon="🧰"
                  title="暂无滤芯数据"
                  message="请先添加滤芯信息"
                />
              ) : (
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 1.5rem;">
                  {filters()
                    .filter(f => f.isActive)
                    .map(filter => {
                      const healthPercent = filter.healthPercentage;
                      const statusColor = getStatusColor(healthPercent);
                      
                      return (
                        <div 
                          key={filter.id} 
                          class="card"
                          style={{
                            borderLeft: `4px solid var(--${statusColor}-color)`,
                          }}
                        >
                          <div class="card-body">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                              <div>
                                <div style="font-size: 1rem; font-weight: 600; margin-bottom: 0.25rem;">
                                  {filter.name}
                                </div>
                                <div style="font-size: 0.875rem; color: var(--text-muted);">
                                  {filter.type}
                                </div>
                              </div>
                              <div style="text-align: right;">
                                <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">
                                  {healthPercent.toFixed(1)}%
                                </div>
                                <span class={`badge badge-${statusColor}`}>
                                  {getStatusText(healthPercent)}
                                </span>
                              </div>
                            </div>

                            <div style="margin-bottom: 1rem;">
                              <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-size: 0.75rem;">
                                <span style="color: var(--text-muted);">剩余寿命进度</span>
                                <span style="color: var(--text-secondary);">
                                  {filter.currentLifeDays} / {filter.expectedLifeDays} 天
                                </span>
                              </div>
                              <div class="progress-container">
                                <div 
                                  class={`progress-bar ${statusColor}`}
                                  style={{ width: `${healthPercent}%` }}
                                ></div>
                              </div>
                            </div>

                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                              <div>
                                <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.125rem;">
                                  上次更换
                                </div>
                                <div style="font-size: 0.875rem; font-weight: 500;">
                                  {formatDate(filter.lastReplacementDate)}
                                </div>
                              </div>
                              <div>
                                <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.125rem;">
                                  预计更换
                                </div>
                                <div style="font-size: 0.875rem; font-weight: 500;">
                                  {formatDate(filter.estimatedReplaceDate)}
                                </div>
                              </div>
                            </div>

                            <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                              <button class="btn btn-secondary btn-sm" style="flex: 1;">
                                📋 查看记录
                              </button>
                              {healthPercent <= 20 && (
                                <button class="btn btn-primary btn-sm" style="flex: 1;">
                                  🔄 安排更换
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab() === 'alerts' && (
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">告警列表</h3>
              <p class="card-subtitle">系统告警和异常通知</p>
            </div>
            <div class="card-body" style="padding: 0; max-height: 500px; overflow-y: auto;">
              {alerts().length === 0 ? (
                <Empty
                  icon="✅"
                  title="系统运行正常"
                  message="当前没有任何告警"
                />
              ) : (
                <table style="width: 100%; border-collapse: collapse;">
                  <thead style="position: sticky; top: 0; z-index: 10;">
                    <tr>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">告警</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">严重程度</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">状态</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">创建时间</th>
                      <th style="padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); background: var(--bg-tertiary);">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alerts()
                      .sort((a, b) => {
                        const severityOrder = { [AlertSeverity.CRITICAL]: 0, [AlertSeverity.WARNING]: 1, [AlertSeverity.INFO]: 2 };
                        return severityOrder[a.severity] - severityOrder[b.severity];
                      })
                      .map(alert => (
                        <tr key={alert.id} style={{ 
                          borderBottom: '1px solid var(--border-color);',
                          backgroundColor: alert.severity === AlertSeverity.CRITICAL ? 'var(--danger-light)' : 'transparent',
                        }}>
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                              <div style="font-weight: 500;">{alert.title}</div>
                              {alert.description && (
                                <div style="font-size: 0.75rem; color: var(--text-muted);">{alert.description}</div>
                              )}
                              {alert.acknowledgedBy && (
                                <div style="font-size: 0.75rem; color: var(--text-secondary);">
                                  👤 已由 {alert.acknowledgedBy} 确认
                                </div>
                              )}
                              {alert.resolutionNotes && (
                                <div style="font-size: 0.75rem; color: var(--success-color);">
                                  ✅ {alert.resolutionNotes}
                                </div>
                              )}
                            </div>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span class={getAlertSeverityBadge(alert.severity)}>
                              {alert.severity}
                            </span>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <span class={getAlertStatusBadge(alert.status)}>
                              {alert.status}
                            </span>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; flex-direction: column; gap: 0.125rem;">
                              <span style="font-size: 0.875rem;">{formatDateTime(alert.createdAt)}</span>
                              <span style="font-size: 0.75rem; color: var(--text-muted);">
                                {formatRelativeTime(alert.createdAt)}
                              </span>
                            </div>
                          </td>
                          <td style="padding: 0.75rem 1rem;">
                            <div style="display: flex; gap: 0.25rem;">
                              {alert.status === AlertStatus.OPEN && (
                                <button class="btn btn-primary btn-sm">
                                  确认
                                </button>
                              )}
                              {alert.status === AlertStatus.ACKNOWLEDGED && (
                                <button class="btn btn-success btn-sm">
                                  解决
                                </button>
                              )}
                              <button class="btn btn-secondary btn-sm">
                                详情
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {showModal() && selectedPlan() && (
          <div class="modal-backdrop" onClick={() => setShowModal(false)}>
            <div class="modal" onClick={(e) => e.stopPropagation()}>
              <div class="modal-header">
                <h3 class="modal-title">维保计划详情</h3>
                <button 
                  class="modal-close"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>
              <div class="modal-body">
                {(() => {
                  const plan = selectedPlan()!;
                  return (
                    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                      <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem; background-color: var(--bg-tertiary); border-radius: var(--radius-md);">
                        <div style="font-size: 2rem;">{getMaintenanceTypeIcon(plan.type)}</div>
                        <div>
                          <div style="font-size: 1.125rem; font-weight: 600;">{plan.title}</div>
                          <div style="font-size: 0.875rem; color: var(--text-muted);">
                            {getMaintenanceTypeLabel(plan.type)}
                          </div>
                        </div>
                      </div>

                      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="card">
                          <div class="card-body" style="padding: 1rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem;">
                              计划时间
                            </div>
                            <div style="font-size: 1rem; font-weight: 600;">
                              {formatDateTime(plan.scheduledDate)}
                            </div>
                            <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">
                              {formatRelativeTime(plan.scheduledDate)}
                            </div>
                          </div>
                        </div>
                        <div class="card">
                          <div class="card-body" style="padding: 1rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.25rem;">
                              状态
                            </div>
                            <div style="margin-top: 0.5rem;">
                              <span 
                                class={`badge badge-${
                                  plan.isCompleted ? 'success' :
                                  isPast(plan.scheduledDate) ? 'danger' : 'primary'
                                }`}
                                style={{ fontSize: '0.875rem', padding: '0.5rem 1rem;' }}
                              >
                                {plan.isCompleted ? '已完成' : 
                                 isPast(plan.scheduledDate) ? '已逾期' : '待执行'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {plan.description && (
                        <div>
                          <div style="font-size: 0.875rem; font-weight: 500; margin-bottom: 0.5rem;">
                            描述
                          </div>
                          <div style="padding: 1rem; background-color: var(--bg-tertiary); border-radius: var(--radius-md); font-size: 0.875rem;">
                            {plan.description}
                          </div>
                        </div>
                      )}

                      {plan.isRecurring && (
                        <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem; background-color: var(--info-light); border-radius: var(--radius-md);">
                          <span style="font-size: 1.25rem;">🔄</span>
                          <span style="font-size: 0.875rem;">
                            重复计划: 每{plan.recurrencePattern}执行一次
                          </span>
                        </div>
                      )}

                      {plan.notes && (
                        <div>
                          <div style="font-size: 0.875rem; font-weight: 500; margin-bottom: 0.5rem;">
                            备注
                          </div>
                          <div style="padding: 1rem; background-color: var(--warning-light); border-radius: var(--radius-md); font-size: 0.875rem;">
                            📝 {plan.notes}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              <div class="modal-footer">
                <button class="btn btn-secondary" onClick={() => setShowModal(false)}>
                  关闭
                </button>
                {!selectedPlan()?.isCompleted && (
                  <button class="btn btn-primary">
                    执行计划
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </Layout>
  );
};

export default MaintenancePage;
