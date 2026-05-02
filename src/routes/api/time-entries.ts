import prisma from '~/lib/db';
import { APIEvent, json } from '@solidjs/start/server';
import { startOfDay, endOfDay, startOfWeek, endOfWeek } from '~/lib/utils';

export async function GET({ request }: APIEvent) {
  try {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const projectId = url.searchParams.get('projectId');

    const where: any = {};

    if (startDate && endDate) {
      where.startTime = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (projectId) {
      where.projectId = projectId;
    }

    const timeEntries = await prisma.timeEntry.findMany({
      where,
      include: {
        project: true,
      },
      orderBy: {
        startTime: 'desc',
      },
    });

    return json({ data: timeEntries, success: true });
  } catch (error) {
    return json(
      { success: false, message: '获取工时记录失败', error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST({ request }: APIEvent) {
  try {
    const body = await request.json();
    const { projectId, startTime, endTime, duration, notes } = body;

    if (!projectId || !startTime) {
      return json(
        { success: false, message: '缺少必要的字段' },
        { status: 400 }
      );
    }

    const timeEntry = await prisma.timeEntry.create({
      data: {
        projectId,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : null,
        duration: duration ? parseInt(duration) : null,
        notes,
      },
      include: {
        project: true,
      },
    });

    return json({ data: timeEntry, success: true }, { status: 201 });
  } catch (error) {
    return json(
      { success: false, message: '创建工时记录失败', error: String(error) },
      { status: 500 }
    );
  }
}

export async function PUT({ request }: APIEvent) {
  try {
    const body = await request.json();
    const { id, endTime, duration, notes } = body;

    if (!id) {
      return json(
        { success: false, message: '缺少必要的字段' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (endTime) updateData.endTime = new Date(endTime);
    if (duration !== undefined) updateData.duration = parseInt(duration);
    if (notes !== undefined) updateData.notes = notes;

    const timeEntry = await prisma.timeEntry.update({
      where: { id },
      data: updateData,
      include: {
        project: true,
      },
    });

    return json({ data: timeEntry, success: true });
  } catch (error) {
    return json(
      { success: false, message: '更新工时记录失败', error: String(error) },
      { status: 500 }
    );
  }
}
