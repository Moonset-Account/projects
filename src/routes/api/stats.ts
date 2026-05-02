import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfDay,
  endOfDay,
  subDays,
} from "date-fns";

export async function GET(event: APIEvent) {
  const url = new URL(event.request.url);
  const type = url.searchParams.get("type");

  if (type === "monthly-trend") {
    const months = 6;
    const trendData = [];

    for (let i = 0; i < months; i++) {
      const monthDate = subMonths(new Date(), i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      const totalCustomers = await prisma.customer.count();

      const services = await prisma.serviceRecord.findMany({
        where: {
          serviceDate: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        select: { customerId: true },
        distinct: ["customerId"],
      });

      const repeatCustomers = await prisma.serviceRecord.groupBy({
        by: ["customerId"],
        _count: { id: true },
        having: {
          id: { _count: { gte: 2 } },
        },
      });

      const returningCustomers = repeatCustomers.filter((c) =>
        services.some((s) => s.customerId === c.customerId)
      );

      trendData.unshift({
        month: monthDate.toLocaleDateString("zh-CN", { month: "short" }),
        totalServices: services.length,
        repeatCustomers: returningCustomers.length,
        totalCustomers,
        repurchaseRate:
          totalCustomers > 0
            ? Math.round((returningCustomers.length / totalCustomers) * 100)
            : 0,
      });
    }

    return json(trendData);
  }

  if (type === "silent-customers") {
    const silentDays = 60;
    const cutoffDate = subDays(new Date(), silentDays);

    const silentCustomers = await prisma.customer.findMany({
      include: {
        services: {
          orderBy: { serviceDate: "desc" },
          take: 1,
        },
        _count: {
          select: { services: true },
        },
      },
      where: {
        services: {
          some: {
            serviceDate: {
              lte: cutoffDate,
            },
          },
        },
      },
      orderBy: {
        services: {
          _count: "desc",
        },
      },
    });

    const customersWithLastService = silentCustomers.filter(
      (c) => c.services.length > 0
    );

    const result = customersWithLastService
      .map((customer) => ({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        avatar: customer.avatar,
        allergyNote: customer.allergyNote,
        totalServices: customer._count.services,
        lastServiceDate: customer.services[0].serviceDate,
        lastServiceName: customer.services[0].styleName,
        daysSinceLastService: Math.floor(
          (new Date().getTime() - customer.services[0].serviceDate.getTime()) /
            (1000 * 60 * 60 * 24)
        ),
      }))
      .sort((a, b) => b.daysSinceLastService - a.daysSinceLastService);

    return json(result);
  }

  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  const totalCustomers = await prisma.customer.count();
  const totalServices = await prisma.serviceRecord.count({
    where: {
      serviceDate: {
        gte: monthStart,
        lte: monthEnd,
      },
    },
  });

  const pendingReminders = await prisma.reminder.count({
    where: {
      status: "PENDING",
      scheduledDate: {
        gte: startOfDay(today),
        lte: endOfDay(subDays(today, -7)),
      },
    },
  });

  const revenueResult = await prisma.serviceRecord.aggregate({
    _sum: { price: true },
    where: {
      serviceDate: {
        gte: monthStart,
        lte: monthEnd,
      },
    },
  });

  const revenue = revenueResult._sum.price?.toNumber() || 0;

  return json({
    totalCustomers,
    totalServices,
    pendingReminders,
    revenue,
  });
}
