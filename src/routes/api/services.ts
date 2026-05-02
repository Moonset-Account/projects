import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";
import { addDays } from "date-fns";

export async function GET(event: APIEvent) {
  const url = new URL(event.request.url);
  const customerId = url.searchParams.get("customerId");

  const where = customerId ? { customerId } : {};

  const services = await prisma.serviceRecord.findMany({
    where,
    include: {
      customer: {
        select: { id: true, name: true, phone: true },
      },
    },
    orderBy: { serviceDate: "desc" },
  });

  const servicesWithParsed = services.map((s) => ({
    ...s,
    styleImages: parseJsonArray(s.styleImagesJson),
    gelPolishCodes: parseJsonArray(s.gelPolishCodesJson),
  }));

  return json(servicesWithParsed);
}

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const {
    customerId,
    styleName,
    styleImages,
    gelPolishCodes,
    notes,
    price,
    serviceDate,
    createReminder,
  } = body;

  const service = await prisma.serviceRecord.create({
    data: {
      customerId,
      styleName,
      styleImagesJson: JSON.stringify(styleImages || []),
      gelPolishCodesJson: JSON.stringify(gelPolishCodes || []),
      notes,
      price: parseFloat(price) || 0,
      serviceDate: new Date(serviceDate),
    },
  });

  if (createReminder) {
    const reminderDate = addDays(new Date(serviceDate), 30);
    await prisma.reminder.create({
      data: {
        customerId,
        serviceRecordId: service.id,
        type: "REPURCHASE",
        scheduledDate: reminderDate,
        status: "PENDING",
        notes: "30天复购提醒",
      },
    });
  }

  const serviceWithParsed = {
    ...service,
    styleImages: parseJsonArray(service.styleImagesJson),
    gelPolishCodes: parseJsonArray(service.gelPolishCodesJson),
  };

  return json(serviceWithParsed, { status: 201 });
}

function parseJsonArray(jsonStr: string): string[] {
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
