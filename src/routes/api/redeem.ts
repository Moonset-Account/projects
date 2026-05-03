import { APIEvent, json } from "@solidjs/start/server";
import prisma from "~/lib/prisma";

export async function POST({ request }: APIEvent) {
  try {
    const body = await request.json();
    const { packageId, memberId, notes, skinCondition, productsUsed, nextReminder } = body;

    const treatmentPackage = await prisma.treatmentPackage.findUnique({
      where: { id: packageId },
    });

    if (!treatmentPackage) {
      return json({ error: "Treatment package not found" }, { status: 404 });
    }

    if (treatmentPackage.remainingSessions <= 0) {
      return json({ error: "No remaining sessions" }, { status: 400 });
    }

    const updatedPackage = await prisma.treatmentPackage.update({
      where: { id: packageId },
      data: {
        remainingSessions: {
          decrement: 1,
        },
      },
    });

    const careRecord = await prisma.careRecord.create({
      data: {
        memberId,
        treatmentPackageId: packageId,
        treatmentName: treatmentPackage.name,
        date: new Date(),
        notes,
        skinCondition,
        productsUsed: productsUsed?.join(",") || "",
        nextReminder: nextReminder ? new Date(nextReminder) : null,
      },
    });

    await prisma.member.update({
      where: { id: memberId },
      data: {
        lastVisitDate: new Date(),
        nextVisitDate: nextReminder ? new Date(nextReminder) : null,
      },
    });

    return json({ 
      success: true, 
      careRecord, 
      remainingSessions: updatedPackage.remainingSessions 
    });
  } catch (error) {
    console.error("Error redeeming session:", error);
    return json({ error: "Failed to redeem session" }, { status: 500 });
  }
}
