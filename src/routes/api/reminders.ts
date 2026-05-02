import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";
import { startOfDay, endOfDay, addDays } from "date-fns";

export async function GET(event: APIEvent) {
  const url = new URL(event.request.url);
  const date = url.searchParams.get("date");
  const range = url.searchParams.get("range");
  const status = url.searchParams.get("status");
  const customerId = url.searchParams.get("customerId");

  let where: Record<string, unknown> = {};

  if (customerId) {
    where.customerId = customerId;
  }

  if (status) {
    where.status = status;
  }

  if (date) {
    const targetDate = new Date(date);
    where.scheduledDate = {
      gte: startOfDay(targetDate),
      lte: endOfDay(targetDate),
    };
  } else if (range) {
    const today = new Date();
    if (range === "week") {
      where.scheduledDate = {
        gte: startOfDay(today),
        lte: endOfDay(addDays(today, 7)),
      };
    } else if (range === "month") {
      where.scheduledDate = {
        gte: startOfDay(today),
        lte: endOfDay(addDays(today, 30)),
      };
    }
  }

  const reminders = await prisma.reminder.findMany({
    where,
    include: {
      customer: {
        select: { id: true, name: true, phone: true },
      },
      serviceRecord: true,
    },
    orderBy: { scheduledDate: "asc" },
  });

  return json(reminders);
}

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const { customerId, serviceRecordId, type, scheduledDate, notes } = body;

  const reminder = await prisma.reminder.create({
    data: {
      customerId,
      serviceRecordId: serviceRecordId || null,
      type,
      scheduledDate: new Date(scheduledDate),
      status: "PENDING",
      notes,
    },
  });

  return json(reminder, { status: 201 });
}
