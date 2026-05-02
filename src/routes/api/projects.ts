import prisma from '~/lib/db';
import { APIEvent, json } from '@solidjs/start/server';

export async function GET({ request }: APIEvent) {
  try {
    const projects = await prisma.project.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return json({ data: projects, success: true });
  } catch (error) {
    return json(
      { success: false, message: '获取项目列表失败', error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST({ request }: APIEvent) {
  try {
    const body = await request.json();
    const { name, color, hourlyRate, description } = body;

    if (!name || !color || !hourlyRate) {
      return json(
        { success: false, message: '缺少必要的字段' },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        name,
        color,
        hourlyRate: parseFloat(hourlyRate),
        description,
      },
    });

    return json({ data: project, success: true }, { status: 201 });
  } catch (error) {
    return json(
      { success: false, message: '创建项目失败', error: String(error) },
      { status: 500 }
    );
  }
}
