import { PrismaClient, MachineStatus, ToolStatus, OperationStatus } from "@prisma/client";

const prisma = new PrismaClient();

export async function getAllMachines() {
  return prisma.machine.findMany({
    include: {
      tools: true,
    },
    orderBy: { code: "asc" },
  });
}

export async function getMachineById(id: string) {
  return prisma.machine.findUnique({
    where: { id },
    include: {
      tools: true,
      operations: {
        where: { status: OperationStatus.RUNNING },
        include: { tool: true },
        orderBy: { startTime: "desc" },
        take: 10,
      },
    },
  });
}

export async function getToolsWithMachine() {
  return prisma.tool.findMany({
    include: {
      machine: true,
      operations: {
        where: { status: OperationStatus.RUNNING },
        orderBy: { startTime: "desc" },
        take: 1,
      },
    },
    orderBy: [
      { status: "asc" },
      { usedLifeHours: "desc" },
    ],
  });
}

export async function getRunningOperations() {
  return prisma.operation.findMany({
    where: { status: OperationStatus.RUNNING },
    include: {
      machine: true,
      tool: true,
    },
    orderBy: { startTime: "asc" },
  });
}

export async function getRecentOperations(take = 20) {
  return prisma.operation.findMany({
    include: {
      machine: true,
      tool: true,
    },
    orderBy: { startTime: "desc" },
    take,
  });
}

export async function getToolChangeRecords(take = 20) {
  return prisma.toolChangeRecord.findMany({
    include: {
      tool: {
        include: { machine: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function getActiveAlerts() {
  return prisma.alert.findMany({
    where: { isResolved: false },
    orderBy: [
      { severity: "desc" },
      { createdAt: "desc" },
    ],
  });
}

export async function getUptimeLogs(days = 14) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return prisma.uptimeLog.findMany({
    where: {
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: { machine: true },
    orderBy: { date: "asc" },
  });
}

export async function getSpareParts() {
  return prisma.sparePart.findMany({
    orderBy: { stock: "asc" },
  });
}

export async function getDashboardStats() {
  const [totalMachines, runningMachines, totalTools, criticalTools, activeAlerts] =
    await Promise.all([
      prisma.machine.count(),
      prisma.machine.count({ where: { status: MachineStatus.RUNNING } }),
      prisma.tool.count(),
      prisma.tool.count({
        where: {
          status: { in: [ToolStatus.WARNING, ToolStatus.CRITICAL] },
        },
      }),
      prisma.alert.count({ where: { isResolved: false } }),
    ]);

  return {
    totalMachines,
    runningMachines,
    uptimeRate: totalMachines > 0 ? (runningMachines / totalMachines) * 100 : 0,
    totalTools,
    criticalTools,
    activeAlerts,
  };
}

export { prisma };
