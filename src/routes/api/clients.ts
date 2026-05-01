import { prisma } from "~/server/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      include: {
        measurements: {
          orderBy: { measuredAt: "desc" },
          take: 1,
        },
        courses: {
          where: { isActive: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    
    return json(clients, { status: 200 });
  } catch (error) {
    console.error("Error fetching clients:", error);
    return json({ error: "Failed to fetch clients" }, { status: 500 });
  }
}

export async function POST(event: APIEvent) {
  try {
    const body = await event.request.json();
    const { name, gender, birthDate, phone, email, notes } = body;
    
    const client = await prisma.client.create({
      data: {
        name,
        gender,
        birthDate: new Date(birthDate),
        phone,
        email,
        notes,
      },
    });
    
    return json(client, { status: 201 });
  } catch (error) {
    console.error("Error creating client:", error);
    return json({ error: "Failed to create client" }, { status: 500 });
  }
}
