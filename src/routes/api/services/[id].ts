import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  const id = event.params.id;
  const service = await prisma.serviceRecord.findUnique({
    where: { id },
    include: {
      customer: {
        select: { id: true, name: true, phone: true, allergyNote: true },
      },
    },
  });

  if (!service) {
    return json({ error: "Service not found" }, { status: 404 });
  }

  return json(service);
}

export async function PUT(event: APIEvent) {
  const id = event.params.id;
  const body = await event.request.json();
  const { styleName, styleImages, gelPolishCodes, notes, price, serviceDate } = body;

  const service = await prisma.serviceRecord.update({
    where: { id },
    data: {
      styleName,
      styleImages: styleImages || [],
      gelPolishCodes: gelPolishCodes || [],
      notes,
      price: parseFloat(price) || 0,
      serviceDate: serviceDate ? new Date(serviceDate) : undefined,
    },
  });

  return json(service);
}

export async function DELETE(event: APIEvent) {
  const id = event.params.id;
  await prisma.serviceRecord.delete({ where: { id } });
  return json({ success: true });
}
