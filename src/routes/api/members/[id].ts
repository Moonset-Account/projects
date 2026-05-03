import { APIEvent, json } from "@solidjs/start/server";
import prisma from "~/lib/prisma";

export async function GET({ params }: APIEvent) {
  const { id } = params;

  try {
    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        consultant: true,
        treatmentPackages: {
          orderBy: { purchaseDate: "desc" },
        },
        careRecords: {
          orderBy: { date: "desc" },
          include: {
            treatmentPackage: true,
          },
        },
        followUps: {
          orderBy: { scheduledAt: "desc" },
        },
        purchases: {
          orderBy: { date: "desc" },
        },
      },
    });

    if (!member) {
      return json({ error: "Member not found" }, { status: 404 });
    }

    return json({ member });
  } catch (error) {
    console.error("Error fetching member:", error);
    return json({ error: "Failed to fetch member" }, { status: 500 });
  }
}

export async function PUT({ request, params }: APIEvent) {
  const { id } = params;

  try {
    const body = await request.json();
    
    const member = await prisma.member.update({
      where: { id },
      data: {
        ...body,
      },
    });

    return json({ member });
  } catch (error) {
    console.error("Error updating member:", error);
    return json({ error: "Failed to update member" }, { status: 500 });
  }
}
