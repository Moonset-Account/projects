import { APIEvent, json } from "@solidjs/start/server";
import prisma from "~/lib/prisma";

export async function GET({ request }: APIEvent) {
  const url = new URL(request.url);
  const startDate = url.searchParams.get("startDate");
  const endDate = url.searchParams.get("endDate");

  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const start = startDate ? new Date(startDate) : firstDayOfMonth;
  const end = endDate ? new Date(endDate) : lastDayOfMonth;

  try {
    const [totalMembers, activeMembers, newMembers, totalRevenue, careRecords, followUps] = await Promise.all([
      prisma.member.count(),
      prisma.member.count({
        where: {
          lastVisitDate: {
            gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      prisma.member.count({
        where: {
          joinDate: {
            gte: start,
            lte: end,
          },
        },
      }),
      prisma.purchase.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          date: {
            gte: start,
            lte: end,
          },
        },
      }),
      prisma.careRecord.findMany({
        where: {
          date: {
            gte: start,
            lte: end,
          },
        },
        include: {
          member: true,
        },
      }),
      prisma.followUp.findMany({
        include: {
          member: true,
        },
        orderBy: {
          scheduledAt: "asc",
        },
      }),
    ]);

    const consultants = await prisma.consultant.findMany({
      include: {
        members: {
          include: {
            purchases: true,
            careRecords: true,
          },
        },
      },
    });

    const consultantStats = consultants.map((c) => ({
      id: c.id,
      name: c.name,
      totalMembers: c.members.length,
      totalRevenue: c.members.reduce(
        (sum, m) => sum + m.purchases.reduce((s, p) => s + p.amount, 0),
        0
      ),
      careCount: c.members.reduce((sum, m) => sum + m.careRecords.length, 0),
    }));

    const skinTags = ["干性", "油性", "混合性", "敏感性", "痘痘肌", "缺水", "暗沉", "色斑", "细纹", "松弛"];
    const memberSkinStats = skinTags.map((tag) => ({
      tag,
      count: prisma.member.count({
        where: { skinTags: { contains: tag } },
      }),
    }));

    const funnelData = {
      totalMembers,
      activeMembers,
      hasPackage: await prisma.treatmentPackage.count({
        where: {
          remainingSessions: {
            gt: 0,
          },
        },
      }),
      pendingFollowUps: await prisma.followUp.count({
        where: { status: "pending" },
      }),
      completedFollowUps: await prisma.followUp.count({
        where: { status: "completed" },
      }),
      atRisk: await prisma.member.count({
        where: {
          lastVisitDate: {
            lte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    };

    return json({
      stats: {
        totalMembers,
        activeMembers,
        newMembers,
        totalRevenue: totalRevenue._sum.amount || 0,
        careRecordsCount: careRecords.length,
      },
      consultantStats,
      funnelData,
      followUps,
      careRecords,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
