import { prisma } from "~/lib/db";
import { APIEvent, json } from "@solidjs/start/server";

export async function GET(event: APIEvent) {
  const id = event.params.id;
  const reminder = await prisma.reminder.findUnique({
    where: { id },
    include: {
      customer: {
        select: { id: true, name: true, phone: true },
      },
      serviceRecord: true,
    },
  });

  if (!reminder) {
    return json({ error: "Reminder not found" }, { status: 404 });
  }

  return json(reminder);
}

export async function PUT(event: APIEvent) {
  const id = event.params.id;
  const body = await event.request.json();
  const { type, scheduledDate, status, notes } = body;

  const reminder = await prisma.reminder.update({
    where: { id },
    data: {
      type,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined,
      status,
      notes,
    },
  });

  return json(reminder);
}

export async function DELETE(event: APIEvent) {
  const id = event.params.id;
  await prisma.reminder.delete({ where: { id } });
  return json({ success: true });
}
