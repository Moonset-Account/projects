import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  const id = event.params.id;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      services: {
        orderBy: { serviceDate: "desc" },
        include: {
          customer: {
            select: { id: true, name: true, phone: true },
          },
        },
      },
      reminders: {
        orderBy: { scheduledDate: "desc" },
      },
      _count: {
        select: { services: true, reminders: true },
      },
    },
  });

  if (!customer) {
    return json({ error: "Customer not found" }, { status: 404 });
  }

  const customerWithParsed = {
    ...customer,
    services: customer.services.map((s) => ({
      ...s,
      styleImages: parseJsonArray(s.styleImagesJson),
      gelPolishCodes: parseJsonArray(s.gelPolishCodesJson),
    })),
  };

  return json(customerWithParsed);
}

export async function PUT(event: APIEvent) {
  const id = event.params.id;
  const body = await event.request.json();
  const { name, phone, avatar, allergyNote } = body;

  const customer = await prisma.customer.update({
    where: { id },
    data: {
      name,
      phone,
      avatar,
      allergyNote,
    },
  });

  return json(customer);
}

export async function DELETE(event: APIEvent) {
  const id = event.params.id;
  await prisma.customer.delete({ where: { id } });
  return json({ success: true });
}

function parseJsonArray(jsonStr: string): string[] {
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
