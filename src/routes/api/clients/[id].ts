import { prisma } from "~/server/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  try {
    const { id } = event.params;
    
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        measurements: {
          orderBy: { measuredAt: "desc" },
        },
        courses: {
          include: {
            usageRecords: {
              orderBy: { usedAt: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    
    if (!client) {
      return json({ error: "Client not found" }, { status: 404 });
    }
    
    return json(client, { status: 200 });
  } catch (error) {
    console.error("Error fetching client:", error);
    return json({ error: "Failed to fetch client" }, { status: 500 });
  }
}

export async function PUT(event: APIEvent) {
  try {
    const { id } = event.params;
    const body = await event.request.json();
    const { name, gender, birthDate, phone, email, notes } = body;
    
    const client = await prisma.client.update({
      where: { id },
      data: {
        name,
        gender,
        birthDate: birthDate ? new Date(birthDate) : undefined,
        phone,
        email,
        notes,
      },
    });
    
    return json(client, { status: 200 });
  } catch (error) {
    console.error("Error updating client:", error);
    return json({ error: "Failed to update client" }, { status: 500 });
  }
}

export async function DELETE(event: APIEvent) {
  try {
    const { id } = event.params;
    
    await prisma.client.delete({
      where: { id },
    });
    
    return json({ message: "Client deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting client:", error);
    return json({ error: "Failed to delete client" }, { status: 500 });
  }
}
