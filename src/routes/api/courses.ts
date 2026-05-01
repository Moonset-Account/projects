import { prisma } from "~/server/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  try {
    const url = new URL(event.request.url);
    const clientId = url.searchParams.get("clientId");
    
    if (!clientId) {
      return json({ error: "Client ID is required" }, { status: 400 });
    }
    
    const courses = await prisma.course.findMany({
      where: { clientId },
      include: {
        usageRecords: {
          orderBy: { usedAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    
    return json(courses, { status: 200 });
  } catch (error) {
    console.error("Error fetching courses:", error);
    return json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

export async function POST(event: APIEvent) {
  try {
    const body = await event.request.json();
    const { clientId, name, totalSessions, price, startDate, endDate, notes } = body;
    
    const course = await prisma.course.create({
      data: {
        clientId,
        name,
        totalSessions,
        usedSessions: 0,
        price,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        isActive: true,
        notes,
      },
    });
    
    return json(course, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return json({ error: "Failed to create course" }, { status: 500 });
  }
}

export async function PUT(event: APIEvent) {
  try {
    const body = await event.request.json();
    const { id, name, totalSessions, usedSessions, price, startDate, endDate, isActive, notes } = body;
    
    const course = await prisma.course.update({
      where: { id },
      data: {
        name,
        totalSessions,
        usedSessions,
        price,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        isActive,
        notes,
      },
    });
    
    return json(course, { status: 200 });
  } catch (error) {
    console.error("Error updating course:", error);
    return json({ error: "Failed to update course" }, { status: 500 });
  }
}
