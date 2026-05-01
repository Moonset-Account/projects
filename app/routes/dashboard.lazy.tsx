import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
import { zhCN } from "date-fns/locale";
import { StatusCard } from "~/components/StatusCard";
import { AlertList } from "~/components/AlertList";
import { UptimeChart, ToolUsageChart, StatsPieChart, WeeklyTrendChart, CHART_COLORS } from "~/components/Charts";
import { Loading, CardSkeleton, StatCardSkeleton } from "~/components/ui/Loading";
import { cn } from "~/lib/utils";

export const Route = createLazyFileRoute("/dashboard")({
  component: DashboardPage,
});

// 模拟数据
const mockAlerts = [
  { id: "1", machineId: "1", toolId: "1", type: "TOOL_LIFE_WARNING", severity: "MEDIUM", message: "Φ10 立铣刀寿命剩余 18%，建议近期更换", isResolved: false, createdAt: new Date(Date.now() - 3600000) },
  { id: "2", machineId: "1", toolId: "3", type: "TOOL_LIFE_CRITICAL", severity: "CRITICAL", message: "Φ8 钻头寿命剩余 4%，请立即更换！", isResolved: false, createdAt: new Date(Date.now() - 1800000) },
  { id: "3", machineId: "2", toolId: "4", type: "TOOL_LIFE_WARNING", severity: "MEDIUM", message: "外圆车刀寿命剩余 20%，请准备更换", isResolved: false, createdAt: new Date(Date.now() - 7200000) },
  { id: "4", machineId: "2", toolId: "6", type: "TOOL_LIFE_CRITICAL", severity: "HIGH", message: "切断刀寿命剩余 3%，存在崩刀风险", isResolved: false, createdAt: new Date(Date.now() - 900000) },
  { id: "5", machineId: "5", toolId: "8", type: "TOOL_LIFE_WARNING", severity: "MEDIUM", message: "Φ6 高速铣刀寿命剩余 13%", isResolved: false, createdAt: new Date(Date.now() - 5400000) },
  { id: "6", machineId: "1", toolId: null, type: "SPARE_PART_LOW", severity: "HIGH", message: "Φ8 钻头库存不足（剩余2把），需紧急采购", isResolved: false, createdAt: new Date(Date.now() - 86400000) },
  { id: "7", machineId: "2", toolId: null, type: "SPARE_PART_LOW", severity: "CRITICAL", message: "切断刀库存不足（剩余1把），存在停产风险", isResolved: false, createdAt: new Date(Date.now() - 43200000) },
  { id: "8", machineId: "4", toolId: null, type: "MACHINE_DOWNTIME", severity: "HIGH", message: "CL-004 数控机床进入维护状态", isResolved: false, createdAt: new Date(Date.now() - 172800000) },
];

const mockUptimeData = Array.from({ length: 14 }, (_, i) => {
  const date = subDays(new Date(), 13 - i);
  return [
    { date: format(date, "MM-dd", { locale: zhCN }), machine: "VMC-001", uptime: 14 + Math.random() * 6, total: 24 },
    { date: format(date, "MM-dd", { locale: zhCN }), machine: "CL-002", uptime: 12 + Math.random() * 8, total: 24 },
    { date: format(date, "MM-dd", { locale: zhCN }), machine: "VMC-003", uptime: 8 + Math.random() * 10, total: 24 },
    { date: format(date, "MM-dd", { locale: zhCN }), machine: "CL-004", uptime: i < 10 ? 10 : 0, total: 24 },
    { date: format(date, "MM-dd", { locale: zhCN }), machine: "HM-005", uptime: 16 + Math.random() * 6, total: 24 },
  ];
}).flat();

const mockToolUsageData = [
  { name: "Φ10立铣刀", used: 98.5, total: 120, status: "WARNING" },
  { name: "Φ20面铣刀", used: 45.2, total: 200, status: "NORMAL" },
  { name: "Φ8钻头", used: 76.8, total: 80, status: "CRITICAL" },
  { name: "外圆车刀", used: 120.3, total: 150, status: "WARNING" },
  { name: "内孔车刀", used: 25.6, total: 100, status: "NORMAL" },
  { name: "切断刀", used: 58.2, total: 60, status: "CRITICAL" },
  { name: "Φ6高速铣刀", used: 52.1, total: 60, status: "WARNING" },
  { name: "金刚石砂轮", used: 180.5, total: 300, status: "NORMAL" },
];

const mockWeeklyTrendData = [
  { day: "周一", operations: 12, toolChanges: 2, alerts: 1 },
  { day: "周二", operations: 15, toolChanges: 1, alerts: 0 },
  { day: "周三", operations: 18, toolChanges: 3, alerts: 2 },
  { day: "周四", operations: 14, toolChanges: 1, alerts: 1 },
  { day: "周五", operations: 16, toolChanges: 2, alerts: 1 },
  { day: "周六", operations: 6, toolChanges: 0, alerts: 0 },
  { day: "周日", operations: 4, toolChanges: 0, alerts: 0 },
];

const mockMachineStatusData = [
  { name: "运行中", value: 3, color: CHART_COLORS.success },
  { name: "待机", value: 1, color: CHART_COLORS.warning },
  { name: "维护中", value: 1, color: CHART_COLORS.primary },
  { name: "离线", value: 0, color: CHART_COLORS.secondary },
];

const mockToolStatusData = [
  { name: "正常", value: 5, color: CHART_COLORS.success },
  { name: "预警", value: 3, color: CHART_COLORS.warning },
  { name: "临界", value: 2, color: CHART_COLORS.danger },
  { name: "已更换", value: 1, color: CHART_COLORS.secondary },
];

const mockSpareParts = [
  { id: "1", name: "Φ10 立铣刀", code: "SPARE-001", category: "铣刀", stock: 8, minStock: 5, unit: "把" },
  { id: "2", name: "Φ20 面铣刀", code: "SPARE-002", category: "铣刀", stock: 3, minStock: 3, unit: "把" },
  { id: "3", name: "Φ8 钻头", code: "SPARE-003", category: "钻头", stock: 2, minStock: 5, unit: "把" },
  { id: "4", name: "外圆车刀", code: "SPARE-004", category: "车刀", stock: 12, minStock: 5, unit: "把" },
  { id: "5", name: "切断刀", code: "SPARE-005", category: "车刀", stock: 1, minStock: 5, unit: "把" },
  { id: "6", name: "Φ6 高速铣刀", code: "SPARE-006", category: "铣刀", stock: 4, minStock: 5, unit: "把" },
];

const timeRangeOptions = [
  { value: "7", label: "最近7天" },
  { value: "14", label: "最近14天" },
  { value: "30", label: "最近30天" },
  { value: "90", label: "最近90天" },
];

function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("14");
  const [selectedMachine, setSelectedMachine] = useState<string>("all");

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const lowStockParts = mockSpareParts.filter(p => p.stock <= p.minStock);
  const criticalParts = mockSpareParts.filter(p => p.stock < p.minStock);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton rows={6} />
          <CardSkeleton rows={6} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CardSkeleton rows={8} />
          </div>
          <CardSkeleton rows={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和筛选 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">机床开机率与损耗统计看板</h1>
          <p className="text-industrial-textMuted text-sm mt-1">
            综合分析设备运行状态、刀具损耗趋势和预警数据
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedMachine}
            onChange={(e) => setSelectedMachine(e.target.value)}
            className="bg-industrial-card border border-industrial-border rounded-lg px-4 py-2 text-industrial-text text-sm focus:outline-none focus:border-industrial-accent"
          >
            <option value="all">全部设备</option>
            <option value="1">VMC-001</option>
            <option value="2">CL-002</option>
            <option value="3">VMC-003</option>
            <option value="4">CL-004</option>
            <option value="5">HM-005</option>
          </select>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-industrial-card border border-industrial-border rounded-lg px-4 py-2 text-industrial-text text-sm focus:outline-none focus:border-industrial-accent"
          >
            {timeRangeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          title="平均开机率"
          value="85.6%"
          subtitle="较上周提升 3.2%"
          color="success"
          trend={{ value: 3.2, isPositive: true }}
          icon={
            <svg className="w-6 h-6 text-industrial-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <StatusCard
          title="刀具损耗率"
          value="12.5%"
          subtitle="较上周下降 1.8%"
          color="warning"
          trend={{ value: 1.8, isPositive: false }}
          icon={
            <svg className="w-6 h-6 text-industrial-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <StatusCard
          title="本周预警数"
          value={mockAlerts.length}
          subtitle={`${mockAlerts.filter(a => a.severity === "CRITICAL").length} 个紧急`}
          color="danger"
          icon={
            <svg className="w-6 h-6 text-industrial-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
        <StatusCard
          title="库存预警备件"
          value={lowStockParts.length}
          subtitle={`${criticalParts.length} 个低于安全线`}
          color="primary"
          icon={
            <svg className="w-6 h-6 text-industrial-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 开机率趋势图 */}
        <UptimeChart data={mockUptimeData} />
        
        {/* 刀具使用寿命分布 */}
        <ToolUsageChart data={mockToolUsageData} />
      </div>

      {/* 饼图和趋势图 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 设备状态分布 */}
        <StatsPieChart
          title="设备状态分布"
          data={mockMachineStatusData}
        />
        
        {/* 刀具状态分布 */}
        <StatsPieChart
          title="刀具状态分布"
          data={mockToolStatusData}
        />
        
        {/* 周运行趋势 */}
        <WeeklyTrendChart data={mockWeeklyTrendData} />
      </div>

      {/* 预警列表和备件库存 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 预警列表 */}
        <AlertList alerts={mockAlerts as any} maxItems={10} />

        {/* 备件库存关联 */}
        <div className="industrial-card overflow-hidden">
          <div className="px-5 py-4 border-b border-industrial-border">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-medium text-lg flex items-center gap-2">
                备件出库关联
                {lowStockParts.length > 0 && (
                  <span className="px-2 py-0.5 bg-industrial-danger/30 text-industrial-danger rounded text-xs font-medium animate-pulse">
                    {lowStockParts.length} 个库存不足
                  </span>
                )}
              </h3>
              <span className="text-xs text-industrial-textMuted">
                共 {mockSpareParts.length} 种备件
              </span>
            </div>
          </div>

          <div className="divide-y divide-industrial-border max-h-96 overflow-y-auto">
            {mockSpareParts.map((part) => {
              const isLowStock = part.stock <= part.minStock;
              const isCritical = part.stock < part.minStock;
              
              return (
                <div key={part.id} className={cn(
                  "px-5 py-4 hover:bg-industrial-cardHover/50 transition-colors",
                  isCritical && "bg-industrial-danger/5"
                )}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-white font-medium">{part.name}</h4>
                        {isCritical && (
                          <span className="px-2 py-0.5 bg-industrial-danger/20 text-industrial-danger rounded text-xs font-medium">
                            紧急
                          </span>
                        )}
                        {isLowStock && !isCritical && (
                          <span className="px-2 py-0.5 bg-industrial-warning/20 text-industrial-warning rounded text-xs font-medium">
                            预警
                          </span>
                        )}
                      </div>
                      <p className="text-industrial-textMuted text-xs mt-0.5">
                        {part.code} · {part.category}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={cn(
                        "text-xl font-bold font-mono",
                        isCritical ? "text-industrial-danger" :
                        isLowStock ? "text-industrial-warning" :
                        "text-industrial-success"
                      )}>
                        {part.stock}
                        <span className="text-sm text-industrial-textMuted font-normal">/{part.minStock}</span>
                      </div>
                      <p className="text-industrial-textMuted text-xs">{part.unit}</p>
                    </div>
                  </div>

                  {/* 库存进度条 */}
                  <div className="mt-3">
                    <div className="progress-bar h-2">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          isCritical ? "bg-industrial-danger" :
                          isLowStock ? "bg-industrial-warning" :
                          "bg-industrial-success"
                        )}
                        style={{ width: `${Math.min(100, (part.stock / Math.max(1, part.minStock * 2)) * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1 text-xs text-industrial-textMuted">
                      <span>0</span>
                      <span>安全线: {part.minStock}</span>
                      <span>目标: {part.minStock * 2}</span>
                    </div>
                  </div>

                  {/* 关联预警 */}
                  {isLowStock && (
                    <div className="mt-3 p-2 bg-industrial-darker/50 rounded">
                      <div className="flex items-center gap-2 text-sm">
                        <svg className={cn("w-4 h-4", isCritical ? "text-industrial-danger" : "text-industrial-warning")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span className="text-industrial-textMuted">
                          关联预警: <span className={cn(isCritical ? "text-industrial-danger" : "text-industrial-warning")}>
                            {isCritical ? "库存严重不足，建议紧急采购" : "库存接近安全线，请准备补货"}
                          </span>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 损耗分析详情 */}
      <div className="industrial-card p-5">
        <h3 className="text-white font-medium text-lg mb-4">刀具损耗分析详情</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-industrial-textMuted text-sm">
                <th className="text-left py-3 px-4 font-medium">刀具名称</th>
                <th className="text-left py-3 px-4 font-medium">设备</th>
                <th className="text-left py-3 px-4 font-medium">类型</th>
                <th className="text-right py-3 px-4 font-medium">总寿命(h)</th>
                <th className="text-right py-3 px-4 font-medium">已使用(h)</th>
                <th className="text-right py-3 px-4 font-medium">剩余(h)</th>
                <th className="text-right py-3 px-4 font-medium">使用率</th>
                <th className="text-center py-3 px-4 font-medium">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-industrial-border">
              {mockToolUsageData.map((tool, index) => {
                const percentage = Math.round((tool.used / tool.total) * 100);
                const remaining = tool.total - tool.used;
                const isCritical = percentage >= 90;
                const isWarning = percentage >= 70 && percentage < 90;
                
                return (
                  <tr key={index} className="hover:bg-industrial-cardHover/30 transition-colors">
                    <td className="py-3 px-4">
                      <span className="text-white font-medium">{tool.name}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-industrial-textMuted">
                        {index < 3 ? "VMC-001" : index < 6 ? "CL-002" : "HM-005"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-industrial-textMuted">
                        {tool.name.includes("铣刀") ? "铣刀" : 
                         tool.name.includes("车刀") ? "车刀" :
                         tool.name.includes("钻头") ? "钻头" : "砂轮"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-industrial-text">
                      {tool.total.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-industrial-text">
                      {tool.used.toFixed(1)}
                    </td>
                    <td className={cn(
                      "py-3 px-4 text-right font-mono font-medium",
                      remaining < 20 ? "text-industrial-danger" :
                      remaining < 50 ? "text-industrial-warning" :
                      "text-industrial-success"
                    )}>
                      {remaining.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 progress-bar h-2">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              isCritical ? "bg-industrial-danger" :
                              isWarning ? "bg-industrial-warning" :
                              "bg-industrial-success"
                            )}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className={cn(
                          "font-mono text-sm font-medium",
                          isCritical ? "text-industrial-danger" :
                          isWarning ? "text-industrial-warning" :
                          "text-industrial-success"
                        )}>
                          {percentage}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={cn(
                        "px-2.5 py-1 rounded text-xs font-medium",
                        isCritical ? "bg-industrial-danger/20 text-industrial-danger" :
                        isWarning ? "bg-industrial-warning/20 text-industrial-warning" :
                        "bg-industrial-success/20 text-industrial-success"
                      )}>
                        {isCritical ? "临界" : isWarning ? "预警" : "正常"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
