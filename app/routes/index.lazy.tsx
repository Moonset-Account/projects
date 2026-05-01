import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { MachineStatus, ToolStatus } from "@prisma/client";
import { StatusCard, MachineStatusCard } from "~/components/StatusCard";
import { ToolProgress } from "~/components/ToolProgress";
import { RealTimeTimer, TimerOverview } from "~/components/RealTimeTimer";
import { ChangeRecordList } from "~/components/ChangeRecordList";
import { AlertList } from "~/components/AlertList";
import { Loading, CardSkeleton, StatCardSkeleton } from "~/components/ui/Loading";
import { EmptyTools, EmptyOperations, EmptyChangeRecords, EmptyAlerts } from "~/components/ui/Empty";
import { cn, getMachineStatusLabel, getToolTypeLabel } from "~/lib/utils";

export const Route = createLazyFileRoute("/")({
  component: ToolMonitorPage,
});

// 模拟数据 - 实际项目中应从API获取
const mockMachines = [
  { id: "1", name: "立式加工中心 VMC-01", code: "VMC-001", model: "FANUC VMC-850", status: "running" as const, toolCount: 3, activeTool: "Φ10 立铣刀", uptime: "14.5h" },
  { id: "2", name: "数控车床 CL-02", code: "CL-002", model: "MAZAK QTN 200", status: "running" as const, toolCount: 3, activeTool: "外圆车刀", uptime: "12.3h" },
  { id: "3", name: "立式加工中心 VMC-03", code: "VMC-003", model: "HAAS VF-2", status: "standby" as const, toolCount: 2, uptime: "8.2h" },
  { id: "4", name: "数控车床 CL-04", code: "CL-004", model: "DMG MORI NLX", status: "maintenance" as const, toolCount: 1, uptime: "0h" },
  { id: "5", name: "高速铣床 HM-05", code: "HM-005", model: "ROEDERS RXP", status: "running" as const, toolCount: 2, activeTool: "Φ6 高速铣刀", uptime: "16.8h" },
];

const mockTools = [
  { id: "1", name: "Φ10 立铣刀", code: "TOOL-001", machineId: "1", type: "MILLING", totalLifeHours: 120, usedLifeHours: 98.5, status: "WARNING", machine: { name: "立式加工中心 VMC-01", code: "VMC-001" } },
  { id: "2", name: "Φ20 面铣刀", code: "TOOL-002", machineId: "1", type: "MILLING", totalLifeHours: 200, usedLifeHours: 45.2, status: "NORMAL", machine: { name: "立式加工中心 VMC-01", code: "VMC-001" } },
  { id: "3", name: "Φ8 钻头", code: "TOOL-003", machineId: "1", type: "DRILLING", totalLifeHours: 80, usedLifeHours: 76.8, status: "CRITICAL", machine: { name: "立式加工中心 VMC-01", code: "VMC-001" } },
  { id: "4", name: "外圆车刀", code: "TOOL-004", machineId: "2", type: "TURNING", totalLifeHours: 150, usedLifeHours: 120.3, status: "WARNING", machine: { name: "数控车床 CL-02", code: "CL-002" } },
  { id: "5", name: "内孔车刀", code: "TOOL-005", machineId: "2", type: "TURNING", totalLifeHours: 100, usedLifeHours: 25.6, status: "NORMAL", machine: { name: "数控车床 CL-02", code: "CL-002" } },
  { id: "6", name: "切断刀", code: "TOOL-006", machineId: "2", type: "TURNING", totalLifeHours: 60, usedLifeHours: 58.2, status: "CRITICAL", machine: { name: "数控车床 CL-02", code: "CL-002" } },
  { id: "7", name: "Φ12 立铣刀", code: "TOOL-007", machineId: "3", type: "MILLING", totalLifeHours: 120, usedLifeHours: 12.4, status: "NORMAL", machine: { name: "立式加工中心 VMC-03", code: "VMC-003" } },
  { id: "8", name: "Φ6 高速铣刀", code: "TOOL-010", machineId: "5", type: "MILLING", totalLifeHours: 60, usedLifeHours: 52.1, status: "WARNING", machine: { name: "高速铣床 HM-05", code: "HM-005" } },
  { id: "9", name: "金刚石砂轮", code: "TOOL-011", machineId: "5", type: "GRINDING", totalLifeHours: 300, usedLifeHours: 180.5, status: "NORMAL", machine: { name: "高速铣床 HM-05", code: "HM-005" } },
];

const mockRunningOperations = [
  {
    id: "1",
    machineId: "1",
    toolId: "1",
    startTime: new Date(Date.now() - 7200000),
    endTime: null,
    durationMinutes: 120,
    workpieceId: "WP-2024-001",
    status: "RUNNING",
    notes: "加工铝合金盖板",
    machine: mockMachines[0],
    tool: mockTools[0],
  },
  {
    id: "2",
    machineId: "2",
    toolId: "4",
    startTime: new Date(Date.now() - 5400000),
    endTime: null,
    durationMinutes: 90,
    workpieceId: "WP-2024-002",
    status: "RUNNING",
    notes: "车削不锈钢轴",
    machine: mockMachines[1],
    tool: mockTools[3],
  },
  {
    id: "3",
    machineId: "5",
    toolId: "8",
    startTime: new Date(Date.now() - 10800000),
    endTime: null,
    durationMinutes: 180,
    workpieceId: "WP-2024-003",
    status: "RUNNING",
    notes: "高速铣削模具型腔",
    machine: mockMachines[4],
    tool: mockTools[7],
  },
];

const mockChangeRecords = [
  { id: "1", toolId: "1", oldToolCode: "OLD-TOOL-001-0", newToolCode: "NEW-TOOL-001-1", reason: "NORMAL_WEAR", operator: "张工", notes: "预防性更换", createdAt: new Date(Date.now() - 86400000), tool: { ...mockTools[0], machine: mockMachines[0] } },
  { id: "2", toolId: "4", oldToolCode: "OLD-TOOL-004-0", newToolCode: "NEW-TOOL-004-1", reason: "PREMATURE_FAILURE", operator: "李工", createdAt: new Date(Date.now() - 172800000), tool: { ...mockTools[3], machine: mockMachines[1] } },
  { id: "3", toolId: "3", oldToolCode: "OLD-TOOL-003-0", newToolCode: "NEW-TOOL-003-1", reason: "QUALITY_ISSUE", operator: "王工", notes: "工件表面质量差", createdAt: new Date(Date.now() - 259200000), tool: { ...mockTools[2], machine: mockMachines[0] } },
  { id: "4", toolId: "6", oldToolCode: "OLD-TOOL-006-0", newToolCode: "NEW-TOOL-006-1", reason: "SCHEDULED_MAINTENANCE", operator: "刘工", createdAt: new Date(Date.now() - 345600000), tool: { ...mockTools[5], machine: mockMachines[1] } },
];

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

function ToolMonitorPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMachine, setSelectedMachine] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const criticalTools = mockTools.filter(t => t.status === "CRITICAL" || t.status === "WARNING");
  const runningCount = mockMachines.filter(m => m.status === "running").length;

  const filteredTools = selectedMachine
    ? mockTools.filter(t => t.machineId === selectedMachine)
    : mockTools;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CardSkeleton rows={5} />
          </div>
          <div>
            <CardSkeleton rows={4} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">刀具切割时长累计监测</h1>
          <p className="text-industrial-textMuted text-sm mt-1">
            实时监控所有设备的刀具使用情况和加工状态
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedMachine || ""}
            onChange={(e) => setSelectedMachine(e.target.value || null)}
            className="bg-industrial-card border border-industrial-border rounded-lg px-4 py-2 text-industrial-text text-sm focus:outline-none focus:border-industrial-accent"
          >
            <option value="">全部设备</option>
            {mockMachines.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          title="设备总数"
          value={mockMachines.length}
          subtitle={`${runningCount} 台运行中`}
          color="primary"
          icon={
            <svg className="w-6 h-6 text-industrial-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatusCard
          title="运行中设备"
          value={runningCount}
          subtitle={`运行率 ${((runningCount / mockMachines.length) * 100).toFixed(0)}%`}
          color="success"
          icon={
            <svg className="w-6 h-6 text-industrial-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatusCard
          title="需要关注刀具"
          value={criticalTools.length}
          subtitle={`${mockTools.filter(t => t.status === "CRITICAL").length} 把临界`}
          color="warning"
          icon={
            <svg className="w-6 h-6 text-industrial-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
        <StatusCard
          title="待处理预警"
          value={mockAlerts.length}
          subtitle={`${mockAlerts.filter(a => a.severity === "CRITICAL").length} 个紧急`}
          color="danger"
          icon={
            <svg className="w-6 h-6 text-industrial-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          }
        />
      </div>

      {/* 主要内容区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧 - 设备列表和刀具状态 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 设备状态卡片 */}
          <div className="industrial-card p-5">
            <h3 className="text-white font-medium text-lg mb-4">设备状态概览</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockMachines.map(machine => (
                <MachineStatusCard
                  key={machine.id}
                  name={machine.name}
                  code={machine.code}
                  status={machine.status}
                  toolCount={machine.toolCount}
                  activeTool={machine.activeTool}
                  uptime={machine.uptime}
                />
              ))}
            </div>
          </div>

          {/* 刀具寿命进度 */}
          <div className="industrial-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium text-lg">刀具寿命进度</h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-industrial-success"></span>
                  <span className="text-industrial-textMuted">正常</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-industrial-warning"></span>
                  <span className="text-industrial-textMuted">预警</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-industrial-danger"></span>
                  <span className="text-industrial-textMuted">临界</span>
                </span>
              </div>
            </div>

            {filteredTools.length === 0 ? (
              <EmptyTools />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTools.map(tool => {
                  const isRunning = mockRunningOperations.some(op => op.toolId === tool.id);
                  return (
                    <ToolProgress
                      key={tool.id}
                      tool={tool as any}
                      isRunning={isRunning}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 右侧 - 实时计时和预警 */}
        <div className="space-y-6">
          {/* 实时加工状态概览 */}
          <TimerOverview
            runningCount={mockRunningOperations.length}
            totalMachines={mockMachines.length}
          />

          {/* 实时计时卡 */}
          <div className="space-y-4">
            <h3 className="text-white font-medium text-lg">实时加工计时</h3>
            {mockRunningOperations.length === 0 ? (
              <EmptyOperations />
            ) : (
              mockRunningOperations.map(operation => (
                <RealTimeTimer
                  key={operation.id}
                  operation={operation as any}
                />
              ))
            )}
          </div>

          {/* 预警列表 */}
          <AlertList
            alerts={mockAlerts as any}
            maxItems={6}
          />
        </div>
      </div>

      {/* 更换记录 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChangeRecordList
          records={mockChangeRecords as any}
          maxItems={8}
        />

        {/* 快速统计 */}
        <div className="industrial-card p-5">
          <h3 className="text-white font-medium text-lg mb-4">本周更换统计</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-industrial-darker/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-industrial-success/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-industrial-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">正常磨损更换</p>
                  <p className="text-industrial-textMuted text-xs">预期寿命内更换</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-industrial-success">5</p>
            </div>

            <div className="flex items-center justify-between p-3 bg-industrial-darker/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-industrial-danger/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-industrial-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">过早失效</p>
                  <p className="text-industrial-textMuted text-xs">未达预期寿命</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-industrial-danger">2</p>
            </div>

            <div className="flex items-center justify-between p-3 bg-industrial-darker/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-industrial-accent/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-industrial-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">计划维护更换</p>
                  <p className="text-industrial-textMuted text-xs">预防性更换</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-industrial-accent">1</p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-industrial-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-industrial-textMuted">本周更换总数</span>
              <span className="text-white font-bold text-lg">8 次</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-industrial-textMuted">过早失效占比</span>
              <span className="text-industrial-danger font-medium">25%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
