import { prisma } from "~/server/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function POST(event: APIEvent) {
  try {
    const body = await event.request.json();
    const { courseId, notes, usedAt } = body;
    
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });
    
    if (!course) {
      return json({ error: "Course not found" }, { status: 404 });
    }
    
    if (course.usedSessions >= course.totalSessions) {
      return json({ error: "No remaining sessions" }, { status: 400 });
    }
    
    const usage = await prisma.$transaction(async (tx) => {
      const newUsage = await tx.courseUsage.create({
        data: {
          courseId,
          notes,
          usedAt: usedAt ? new Date(usedAt) : new Date(),
        },
      });
      
      await tx.course.update({
        where: { id: courseId },
        data: {
          usedSessions: { increment: 1 },
        },
      });
      
      return newUsage;
    });
    
    return json(usage, { status: 201 });
  } catch (error) {
    console.error("Error creating course usage:", error);
    return json({ error: "Failed to record course usage" }, { status: 500 });
  }
}

export async function DELETE(event: APIEvent) {
  try {
    const url = new URL(event.request.url);
    const id = url.searchParams.get("id");
    
    if (!id) {
      return json({ error: "Usage ID is required" }, { status: 400 });
    }
    
    const usage = await prisma.courseUsage.findUnique({
      where: { id },
    });
    
    if (!usage) {
      return json({ error: "Usage record not found" }, { status: 404 });
    }
    
    await prisma.$transaction(async (tx) => {
      await tx.courseUsage.delete({
        where: { id },
      });
      
      await tx.course.update({
        where: { id: usage.courseId },
        data: {
          usedSessions: { decrement: 1 },
        },
      });
    });
    
    return json({ message: "Usage record deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting course usage:", error);
    return json({ error: "Failed to delete usage record" }, { status: 500 });
  }
}
