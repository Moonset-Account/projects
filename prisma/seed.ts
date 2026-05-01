import { PrismaClient, MachineStatus, ToolType, ToolStatus, OperationStatus, ChangeReason, AlertType, AlertSeverity } from "@prisma/client";
import { addDays, subDays, subHours, subMinutes } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 开始种子数据生成...");

  // 清空现有数据
  await prisma.alert.deleteMany();
  await prisma.toolChangeRecord.deleteMany();
  await prisma.operation.deleteMany();
  await prisma.uptimeLog.deleteMany();
  await prisma.tool.deleteMany();
  await prisma.machine.deleteMany();
  await prisma.sparePart.deleteMany();

  console.log("🗑️  已清空现有数据");

  // 创建机床
  const machines = await prisma.machine.createManyAndReturn({
    data: [
      { name: "立式加工中心 VMC-01", code: "VMC-001", model: "FANUC VMC-850", status: MachineStatus.RUNNING },
      { name: "数控车床 CL-02", code: "CL-002", model: "MAZAK QTN 200", status: MachineStatus.RUNNING },
      { name: "立式加工中心 VMC-03", code: "VMC-003", model: "HAAS VF-2", status: MachineStatus.STANDBY },
      { name: "数控车床 CL-04", code: "CL-004", model: "DMG MORI NLX", status: MachineStatus.MAINTENANCE },
      { name: "高速铣床 HM-05", code: "HM-005", model: "ROEDERS RXP", status: MachineStatus.RUNNING },
    ],
  });

  console.log("✅ 已创建 5 台机床");

  // 创建刀具
  const tools = await prisma.tool.createManyAndReturn({
    data: [
      // VMC-001 的刀具
      { name: "Φ10 立铣刀", code: "TOOL-001", machineId: machines[0].id, type: ToolType.MILLING, totalLifeHours: 120, usedLifeHours: 98.5, status: ToolStatus.WARNING },
      { name: "Φ20 面铣刀", code: "TOOL-002", machineId: machines[0].id, type: ToolType.MILLING, totalLifeHours: 200, usedLifeHours: 45.2, status: ToolStatus.NORMAL },
      { name: "Φ8 钻头", code: "TOOL-003", machineId: machines[0].id, type: ToolType.DRILLING, totalLifeHours: 80, usedLifeHours: 76.8, status: ToolStatus.CRITICAL },
      
      // CL-002 的刀具
      { name: "外圆车刀", code: "TOOL-004", machineId: machines[1].id, type: ToolType.TURNING, totalLifeHours: 150, usedLifeHours: 120.3, status: ToolStatus.WARNING },
      { name: "内孔车刀", code: "TOOL-005", machineId: machines[1].id, type: ToolType.TURNING, totalLifeHours: 100, usedLifeHours: 25.6, status: ToolStatus.NORMAL },
      { name: "切断刀", code: "TOOL-006", machineId: machines[1].id, type: ToolType.TURNING, totalLifeHours: 60, usedLifeHours: 58.2, status: ToolStatus.CRITICAL },
      
      // VMC-003 的刀具
      { name: "Φ12 立铣刀", code: "TOOL-007", machineId: machines[2].id, type: ToolType.MILLING, totalLifeHours: 120, usedLifeHours: 12.4, status: ToolStatus.NORMAL },
      { name: "Φ16 球头刀", code: "TOOL-008", machineId: machines[2].id, type: ToolType.MILLING, totalLifeHours: 90, usedLifeHours: 5.8, status: ToolStatus.NORMAL },
      
      // CL-004 的刀具
      { name: "螺纹车刀", code: "TOOL-009", machineId: machines[3].id, type: ToolType.TURNING, totalLifeHours: 80, usedLifeHours: 0, status: ToolStatus.NORMAL },
      
      // HM-005 的刀具
      { name: "Φ6 高速铣刀", code: "TOOL-010", machineId: machines[4].id, type: ToolType.MILLING, totalLifeHours: 60, usedLifeHours: 52.1, status: ToolStatus.WARNING },
      { name: "金刚石砂轮", code: "TOOL-011", machineId: machines[4].id, type: ToolType.GRINDING, totalLifeHours: 300, usedLifeHours: 180.5, status: ToolStatus.NORMAL },
    ],
  });

  console.log("✅ 已创建 11 把刀具");

  // 创建备件
  await prisma.sparePart.createMany({
    data: [
      { name: "Φ10 立铣刀", code: "SPARE-001", category: "铣刀", stock: 8, minStock: 5, unit: "把" },
      { name: "Φ20 面铣刀", code: "SPARE-002", category: "铣刀", stock: 3, minStock: 3, unit: "把" },
      { name: "Φ8 钻头", code: "SPARE-003", category: "钻头", stock: 2, minStock: 5, unit: "把" },
      { name: "外圆车刀", code: "SPARE-004", category: "车刀", stock: 12, minStock: 5, unit: "把" },
      { name: "切断刀", code: "SPARE-005", category: "车刀", stock: 1, minStock: 5, unit: "把" },
      { name: "Φ6 高速铣刀", code: "SPARE-006", category: "铣刀", stock: 4, minStock: 5, unit: "把" },
    ],
  });

  console.log("✅ 已创建 6 种备件");

  // 创建开机率日志（过去14天）
  const uptimeLogs = [];
  for (let i = 0; i < 14; i++) {
    const date = subDays(new Date(), i);
    for (const machine of machines) {
      // 随机生成开机率，工作日较高，周末较低
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const baseUptime = isWeekend ? 4 : 16;
      const uptimeHours = Math.max(0, baseUptime + (Math.random() - 0.5) * 4);
      
      uptimeLogs.push({
        machineId: machine.id,
        date,
        uptimeHours,
        totalHours: 24,
      });
    }
  }

  await prisma.uptimeLog.createMany({ data: uptimeLogs });
  console.log("✅ 已创建 14 天开机率日志");

  // 创建加工记录
  const operations = [];
  const now = new Date();
  
  // 当前运行中的加工
  operations.push({
    machineId: machines[0].id,
    toolId: tools[0].id,
    startTime: subHours(now, 2),
    endTime: null,
    durationMinutes: 120,
    workpieceId: "WP-2024-001",
    status: OperationStatus.RUNNING,
    notes: "加工铝合金盖板",
  });
  
  operations.push({
    machineId: machines[1].id,
    toolId: tools[3].id,
    startTime: subHours(now, 1.5),
    endTime: null,
    durationMinutes: 90,
    workpieceId: "WP-2024-002",
    status: OperationStatus.RUNNING,
    notes: "车削不锈钢轴",
  });
  
  operations.push({
    machineId: machines[4].id,
    toolId: tools[9].id,
    startTime: subHours(now, 3),
    endTime: null,
    durationMinutes: 180,
    workpieceId: "WP-2024-003",
    status: OperationStatus.RUNNING,
    notes: "高速铣削模具型腔",
  });

  // 已完成的加工记录
  for (let i = 0; i < 20; i++) {
    const hoursAgo = 4 + i * 2;
    const durationMinutes = 30 + Math.random() * 120;
    const machineIndex = Math.floor(Math.random() * machines.length);
    const toolIndex = Math.floor(Math.random() * tools.filter(t => t.machineId === machines[machineIndex].id).length);
    const machineTools = tools.filter(t => t.machineId === machines[machineIndex].id);
    
    if (machineTools.length > 0) {
      operations.push({
        machineId: machines[machineIndex].id,
        toolId: machineTools[Math.min(toolIndex, machineTools.length - 1)].id,
        startTime: subHours(now, hoursAgo),
        endTime: subMinutes(subHours(now, hoursAgo), -durationMinutes),
        durationMinutes,
        workpieceId: `WP-2024-${String(100 + i).padStart(3, "0")}`,
        status: OperationStatus.COMPLETED,
        notes: i % 3 === 0 ? "精密加工完成" : undefined,
      });
    }
  }

  await prisma.operation.createMany({ data: operations });
  console.log("✅ 已创建 23 条加工记录");

  // 创建更换记录
  const changeRecords = [];
  
  for (let i = 0; i < 8; i++) {
    const daysAgo = i + 1;
    const tool = tools[Math.floor(Math.random() * tools.length)];
    const reasons = [ChangeReason.NORMAL_WEAR, ChangeReason.SCHEDULED_MAINTENANCE, ChangeReason.PREMATURE_FAILURE, ChangeReason.QUALITY_ISSUE];
    const operators = ["张工", "李工", "王工", "刘工"];
    
    changeRecords.push({
      toolId: tool.id,
      oldToolCode: `OLD-${tool.code}-${i}`,
      newToolCode: `NEW-${tool.code}-${i + 1}`,
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      operator: operators[Math.floor(Math.random() * operators.length)],
      notes: i % 2 === 0 ? "预防性更换" : undefined,
      createdAt: subDays(now, daysAgo),
    });
  }

  await prisma.toolChangeRecord.createMany({ data: changeRecords });
  console.log("✅ 已创建 8 条更换记录");

  // 创建预警
  const alerts = [];
  
  // 刀具寿命预警
  alerts.push({
    machineId: machines[0].id,
    toolId: tools[0].id,
    type: AlertType.TOOL_LIFE_WARNING,
    severity: AlertSeverity.MEDIUM,
    message: "Φ10 立铣刀寿命剩余 18%，建议近期更换",
    isResolved: false,
  });
  
  alerts.push({
    machineId: machines[0].id,
    toolId: tools[2].id,
    type: AlertType.TOOL_LIFE_CRITICAL,
    severity: AlertSeverity.CRITICAL,
    message: "Φ8 钻头寿命剩余 4%，请立即更换！",
    isResolved: false,
  });
  
  alerts.push({
    machineId: machines[1].id,
    toolId: tools[3].id,
    type: AlertType.TOOL_LIFE_WARNING,
    severity: AlertSeverity.MEDIUM,
    message: "外圆车刀寿命剩余 20%，请准备更换",
    isResolved: false,
  });
  
  alerts.push({
    machineId: machines[1].id,
    toolId: tools[5].id,
    type: AlertType.TOOL_LIFE_CRITICAL,
    severity: AlertSeverity.HIGH,
    message: "切断刀寿命剩余 3%，存在崩刀风险",
    isResolved: false,
  });
  
  alerts.push({
    machineId: machines[4].id,
    toolId: tools[9].id,
    type: AlertType.TOOL_LIFE_WARNING,
    severity: AlertSeverity.MEDIUM,
    message: "Φ6 高速铣刀寿命剩余 13%",
    isResolved: false,
  });
  
  // 备件库存预警
  alerts.push({
    machineId: machines[0].id,
    toolId: null,
    type: AlertType.SPARE_PART_LOW,
    severity: AlertSeverity.HIGH,
    message: "Φ8 钻头库存不足（剩余2把），需紧急采购",
    isResolved: false,
  });
  
  alerts.push({
    machineId: machines[1].id,
    toolId: null,
    type: AlertType.SPARE_PART_LOW,
    severity: AlertSeverity.CRITICAL,
    message: "切断刀库存不足（剩余1把），存在停产风险",
    isResolved: false,
  });
  
  // 已处理预警
  alerts.push({
    machineId: machines[3].id,
    toolId: null,
    type: AlertType.MACHINE_DOWNTIME,
    severity: AlertSeverity.HIGH,
    message: "CL-004 数控机床进入维护状态",
    isResolved: false,
  });

  await prisma.alert.createMany({ data: alerts });
  console.log("✅ 已创建 8 条预警");

  console.log("\n🎉 种子数据生成完成！");
  console.log("\n📊 生成的统计：");
  console.log(`  - 机床: ${machines.length} 台`);
  console.log(`  - 刀具: ${tools.length} 把`);
  console.log(`  - 加工记录: ${operations.length} 条`);
  console.log(`  - 更换记录: ${changeRecords.length} 条`);
  console.log(`  - 预警: ${alerts.length} 条`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
