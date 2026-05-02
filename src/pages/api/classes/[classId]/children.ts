import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: '未授权' });
  }

  const { classId } = req.query;

  if (!classId || typeof classId !== 'string') {
    return res.status(400).json({ message: '无效的班级ID' });
  }

  if (session.user.role === Role.PARENT) {
    const parentChildren = await prisma.child.findMany({
      where: { parentId: session.user.id, classId },
    });
    
    if (parentChildren.length === 0) {
      return res.status(403).json({ message: '无权访问此班级' });
    }
  }

  if (req.method === 'GET') {
    try {
      const children = await prisma.child.findMany({
        where: { classId },
        include: {
          parent: { select: { id: true, name: true } },
          attendances: {
            where: {
              date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0)),
                lt: new Date(new Date().setHours(23, 59, 59, 999)),
              },
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      return res.status(200).json(children);
    } catch (error) {
      console.error('获取孩子列表失败:', error);
      return res.status(500).json({ message: '获取孩子列表失败' });
    }
  }

  return res.status(405).json({ message: '方法不允许' });
}
