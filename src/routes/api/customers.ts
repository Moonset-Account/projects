import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET() {
  const customers = await prisma.customer.findMany({
    include: {
      services: {
        orderBy: { serviceDate: "desc" },
        take: 1,
      },
      _count: {
        select: { services: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const customersWithParsed = customers.map((c) => ({
    ...c,
    services: c.services.map((s) => ({
      ...s,
      styleImages: parseJsonArray(s.styleImagesJson),
      gelPolishCodes: parseJsonArray(s.gelPolishCodesJson),
    })),
  }));

  return json(customersWithParsed);
}

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const { name, phone, avatar, allergyNote } = body;

  const customer = await prisma.customer.create({
    data: {
      name,
      phone,
      avatar,
      allergyNote,
    },
  });

  return json(customer, { status: 201 });
}

function parseJsonArray(jsonStr: string): string[] {
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
